import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { outputFormat } from '../shared/assistant'
import { connectorPath, getGoogleTool, googleSetupAvailable } from './google-tool'
import { agyModel, apiModel, type Direct } from '../shared/model'

export const defaultModel = apiModel
const cliName = process.platform === 'win32' ? 'agy.exe' : 'agy'
export function agyBinary() {
  const candidates = [
    ...(process.env.LOCALAPPDATA ? [path.join(process.env.LOCALAPPDATA, 'agy', 'bin')] : []),
    path.join(os.homedir(), '.local', 'bin'),
    path.join(os.homedir(), '.antigravity', 'bin'),
    '/usr/local/bin',
    '/opt/homebrew/bin',
    ...(process.env.PATH ?? '').split(path.delimiter),
  ]
  for (const location of candidates) {
    if (!path.isAbsolute(location)) continue
    const file = path.join(location, cliName)
    try {
      if (fs.statSync(file).isFile()) return fs.realpathSync(file)
    } catch {
      /* unavailable */
    }
  }
  return ''
}
export const restrictedArgs = [
  'exec',
  '--ephemeral',
  '--ignore-user-config',
  '--skip-git-repo-check',
  '--sandbox',
  'read-only',
  '--json',
  ...[
    'shell_tool',
    'unified_exec',
    'apps',
    'plugins',
    'hooks',
    'multi_agent',
    'multi_agent_v2',
    'image_generation',
    'computer_use',
    'memories',
  ].flatMap((f) => ['--disable', f]),
  '-c',
  'web_search="disabled"',
  '-c',
  'project_doc_max_bytes=0',
  '-c',
  'approval_policy="never"',
  '-c',
  'analytics.enabled=false',
  '-c',
  'check_for_update_on_startup=false',
  '-c',
  'history.persistence="none"',
  '-c',
  'model_reasoning_effort="low"',
]
export const agyArgs = [
  '--no-server',
  '--input-format',
  'stream-json',
  '--output-format',
  'stream-json',
  '--json-schema',
  JSON.stringify(outputFormat),
  '--disable-slash-commands',
  '--settings',
  JSON.stringify({ agentMode: '', toolPermission: 'strict', disableSlashCommands: true }),
  '--print-timeout',
  '2m',
]
export type State = 'available' | 'signed-out' | 'connected' | 'missing' | 'wrong-account' | 'unknown'
export type Connections = Record<Direct, State> & { googleSetupAvailable: boolean }
interface CliRun {
  program: string
  args: string[]
  cwd: string
  env: NodeJS.ProcessEnv
  signal: AbortSignal
  input?: string
  canceled?: Int32Array
  timeout?: number
}
export type Result = { code: number; out: string; err: string }
export async function runTool({
  program,
  args,
  cwd,
  env,
  signal,
  input = '',
  canceled,
  timeout = 130000,
}: CliRun) {
  const interrupted = () => signal.aborted || (canceled && Atomics.load(canceled, 0) !== 0)
  if (interrupted()) throw Error('Request canceled.')
  if (!path.isAbsolute(program) || !fs.existsSync(program))
    throw Error('Could not find the selected provider on this computer.')
  return new Promise<Result>((resolve, reject) => {
    const child = spawn(program, args, { cwd, env, windowsHide: true, shell: false, stdio: 'pipe' })
    let out = '',
      err = '',
      stopped = ''
    const stop = (message: string) => {
      if (stopped) return
      stopped = message
      child.kill()
    }
    const cancel = () => stop('Request canceled.')
    const timer = setTimeout(
      () => stop('The connection timed out. Check your sign-in and network, then retry.'),
      timeout,
    )
    signal.addEventListener('abort', cancel, { once: true })
    child.stdin.on('error', () => {})
    child.on('error', () =>
      stop('Could not start the provider. Check that the app can run on this computer.'),
    )
    child.stdout.setEncoding('utf8')
    child.stderr.setEncoding('utf8')
    child.stdout.on('data', (chunk: string) => {
      if (stopped) return
      out += chunk
      if (out.length > 2000000) stop('The provider returned too much data.')
    })
    child.stderr.on('data', (chunk: string) => {
      err = (err + chunk).slice(-8000)
    })
    child.on('close', (code) => {
      clearTimeout(timer)
      signal.removeEventListener('abort', cancel)
      if (stopped) reject(Error(stopped))
      else resolve({ code: code ?? 1, out, err })
    })
    // A cancellation can arrive while the operating system is starting the process.
    if (interrupted()) cancel()
    else child.stdin.end(input, 'utf8')
  })
}
function providerFailure(output: string) {
  if (/quota|rate.limit|usage.limit|too many requests|429/i.test(output))
    return 'Your provider reports a usage limit. Check your plan or try again later.'
  if (/login|log in|sign.in|authentication|not authenticated|unauthorized|401|api key/i.test(output))
    return 'The provider requires a fresh sign-in. Check AI connections.'
  if (/network|timeout|timed out|offline|dns|connect|tls/i.test(output))
    return 'Could not reach the provider. Check your connection or use local checks.'
  return 'The provider could not complete the request. Check its setup and available models in AI connections.'
}
export function resultText(result: Result, agy = false) {
  let text = '',
    failure = '',
    completed = false
  for (const line of result.out.split('\n')) {
    if (!line.trim()) continue
    let event
    try {
      event = JSON.parse(line)
    } catch {
      continue
    }
    if (agy) {
      if (event.event === 'result') {
        if (event.result?.status === 'ERROR') failure = String(event.result?.error || 'error')
        else {
          text = String(event.result?.response || '')
          completed = true
        }
      }
    } else {
      if (event.type === 'item.completed' && event.item?.type === 'agent_message')
        text = String(event.item.text ?? '')
      if (event.type === 'turn.completed') completed = true
      if (event.type === 'turn.failed') failure = String(event.error?.message || 'error')
    }
  }
  if (result.code !== 0 || failure || !completed || !text.trim())
    throw Error(providerFailure(failure + ' ' + result.err))
  return text.trim()
}
export function cliEnvironment() {
  const env: NodeJS.ProcessEnv = {}
  for (const key of [
    'HOME',
    'USERPROFILE',
    'HOMEDRIVE',
    'HOMEPATH',
    'LOCALAPPDATA',
    'APPDATA',
    'SYSTEMROOT',
    'WINDIR',
    'TEMP',
    'TMP',
    'TMPDIR',
    'PATH',
    'PATHEXT',
    'LANG',
    'LC_ALL',
    'USER',
    'USERNAME',
    'COMSPEC',
    'PROGRAMFILES',
    'PROGRAMFILES(X86)',
    'PROGRAMDATA',
    'XDG_CONFIG_HOME',
    'XDG_DATA_HOME',
    'XDG_RUNTIME_DIR',
    'DISPLAY',
    'WAYLAND_DISPLAY',
    'DBUS_SESSION_BUS_ADDRESS',
    'HTTPS_PROXY',
    'HTTP_PROXY',
    'NO_PROXY',
    'SSL_CERT_FILE',
  ]) {
    if (process.env[key]) env[key] = process.env[key]
  }
  env.NO_COLOR = '1'
  return env
}
export async function gemini(
  text: string,
  key: string,
  signal: AbortSignal,
  model = defaultModel,
  send: typeof fetch = fetch,
) {
  if (!key) throw Error('Add a Gemini key in AI connections.')
  if (!/^gemini-[a-zA-Z0-9.-]{1,60}$/.test(model)) throw Error('Enter a Gemini model ID.')
  const response = await send(
    'https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent',
    {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.any([signal, AbortSignal.timeout(120000)]),
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text }] }],
        generationConfig: { responseMimeType: 'application/json', responseJsonSchema: outputFormat },
      }),
    },
  )
  if (!response.ok)
    throw Error(
      response.status === 429
        ? 'Gemini usage limit reached. Check your project quota.'
        : response.status === 403 || response.status === 401 || response.status === 400
          ? 'Gemini declined this request. Check your project, API key and model in AI connections.'
          : response.status === 404
            ? 'This Gemini model is unavailable. Choose another model in AI connections.'
            : 'Gemini returned HTTP ' + response.status + '. Try again later.',
    )
  const data = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string; thought?: boolean }> } }>
  }
  const value = data.candidates?.[0]?.content?.parts
    ?.filter((p) => !p.thought)
    .map((p) => p.text)
    .join('')
    .trim()
  if (!value) throw Error('Gemini returned no text. Check the request before trying again.')
  return value
}

export class Providers {
  private task?: AbortController
  private key = ''
  private model = defaultModel
  private home: string
  private sandbox: string
  constructor(
    private binary: string,
    private dir: string,
    private run = runTool,
  ) {
    this.home = path.join(dir, 'review-account')
    this.sandbox = path.join(dir, 'empty-review-folder')
  }
  private async runOnce<T>(work: (signal: AbortSignal) => Promise<T>) {
    if (this.task)
      throw Error('A provider is already working. Cancel it before starting another request.')
    this.task = new AbortController()
    try {
      return await work(this.task.signal)
    } finally {
      this.task = undefined
    }
  }
  cancel() {
    this.task?.abort()
  }
  storeKey(value: string, model: string) {
    if (value && !/^[-.a-zA-Z0-9_]{16,300}$/.test(value.trim()))
      throw Error('Check the Gemini API key format.')
    if (!/^gemini-[a-zA-Z0-9.-]{1,60}$/.test(model)) throw Error('Check the Gemini model ID.')
    this.key = value.trim()
    this.model = model
  }
  async installGoogle(progress: (percent: number) => void) {
    return this.runOnce((signal) => getGoogleTool(this.dir, signal, progress))
  }
  private async googleBinary(signal: AbortSignal) {
    return agyBinary() || (await connectorPath(this.dir, signal))
  }
  private async tool(
    kind: Exclude<Direct, 'gemini'>,
    args: string[],
    signal: AbortSignal,
    input = '',
    timeout = 130000,
  ) {
    const env = cliEnvironment()
    const google = kind === 'antigravity'
    if (kind === 'chatgpt') {
      fs.mkdirSync(this.home, { recursive: true, mode: 0o700 })
      env.CODEX_HOME = this.home
    } else if (kind === 'codex' && process.env.CODEX_HOME && path.isAbsolute(process.env.CODEX_HOME))
      env.CODEX_HOME = process.env.CODEX_HOME
    const program = google ? await this.googleBinary(signal) : this.binary
    fs.mkdirSync(this.sandbox, { recursive: true, mode: 0o700 })
    return this.run({ program, args, cwd: this.sandbox, env, signal, input, timeout })
  }
  async status(name: Direct, signal: AbortSignal = new AbortController().signal): Promise<State> {
    if (name === 'gemini') return this.key ? 'connected' : 'signed-out'

    if (name !== 'antigravity' && !fs.existsSync(this.binary)) return 'missing'
    const agy = name === 'antigravity'
    try {
      if (agy && !(await this.googleBinary(signal))) return 'missing'
      const r = await this.tool(
        name,
        agy ? ['login', '--status'] : ['login', 'status'],
        signal,
        '',
        12000,
      )
      if (r.code === 1) return 'signed-out'
      if (r.code !== 0) return 'unknown'
      if (agy) return 'connected'
      return /logged in (?:using|with) chatgpt/i.test(r.err + ' ' + r.out)
        ? 'connected'
        : 'wrong-account'
    } catch {
      return 'unknown'
    }
  }
  async inspect(): Promise<Connections> {
    const [chatgpt, codex, antigravity, gemini] = await Promise.all(
      (['chatgpt', 'codex', 'antigravity', 'gemini'] as const).map((p) => this.status(p)),
    )
    return { chatgpt, codex, antigravity, gemini, googleSetupAvailable }
  }
  async login(name: 'chatgpt' | 'antigravity', logout: boolean) {
    return this.runOnce(async (signal) => {
      if (name === 'antigravity' && logout)
        throw Error('Manage your shared Antigravity session in Antigravity.')
      const r = await this.tool(name, [logout ? 'logout' : 'login'], signal, '', 180000)
      if (r.code !== 0) throw Error('Sign-in did not complete. Check the browser and try again.')
      return this.status(name, signal)
    })
  }
  async ask(name: Direct, prompt: string, model: string = agyModel) {
    return this.runOnce(async (signal) => {
      if (name === 'gemini') return gemini(prompt, this.key, signal, this.model)
      const status = await this.status(name, signal)
      if (signal.aborted) throw Error('Request canceled.')
      if (status !== 'connected')
        throw Error(
          status === 'wrong-account'
            ? 'Use a ChatGPT sign-in. OpenTeamHQ does not use Codex API key billing.'
            : 'Check your sign-in in AI connections first.',
        )
      if (name === 'antigravity') {
        const input = JSON.stringify({ event: 'user', message: { content: prompt } }) + '\n'
        if (!/^gemini-[a-z0-9][a-z0-9.-]{1,70}$/i.test(model))
          throw Error('Enter a Gemini model slug listed by agy models.')
        return resultText(await this.tool(name, [...agyArgs, '--model', model], signal, input), true)
      }
      const schema = path.join(path.dirname(this.sandbox), 'response-schema.json')
      fs.writeFileSync(schema, JSON.stringify(outputFormat), { mode: 0o600 })
      return resultText(
        await this.tool(name, [...restrictedArgs, '--output-schema', schema, '-'], signal, prompt),
      )
    })
  }
}
