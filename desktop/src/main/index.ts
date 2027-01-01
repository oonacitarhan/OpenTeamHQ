import {
  app,
  BrowserWindow,
  clipboard,
  dialog,
  ipcMain,
  Menu,
  protocol,
  session,
  shell,
  type IpcMainInvokeEvent,
} from 'electron'
import { onHold } from '../shared/review'
import { parseExchange, feedbackFile } from '../shared/exchange'
import fs from 'node:fs'
import path from 'node:path'
import { z } from 'zod'
import {
  direct,
  draftSchema,
  notes,
  newTeamSchema,
  tables,
  type Workspace,
  type Session,
} from '../shared/model'
import { promptFor, providerSchema, requestSchema } from '../shared/assistant'
import { formats, type Bridge } from '../shared/bridge'
import { Project, initialize, newFolder, sampleTeam, sampleTeamTr } from './workspace'
import { exportFile, printable } from './export'
import { Providers, cliEnvironment } from './providers'
import { providerRunner } from './runner'
import { put, read, revision, rootOf } from './files'
import { createChoices, type ReportResult } from '../../../registry/choices.mjs'
import { validNumber } from '../../../registry/client.mjs'

protocol.registerSchemesAsPrivileged([
  {
    scheme: 'othq',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: false,
      stream: true,
    },
  },
])
app.setName('OpenTeamHQ')
app.setAppUserModelId('org.imc4191.openteamhq')
// The distribution check uses a fresh disposable profile and a fixed assertion.
// It has no debugging port, script argument, real account or team data.
const selfTest = app.commandLine.hasSwitch('test-startup')
if (selfTest) {
  app.setPath('userData', fs.mkdtempSync(path.join(app.getPath('temp'), 'othq-packaged-')))
  setTimeout(() => app.exit(72), 25000).unref()
}
const runProvider = providerRunner(path.join(__dirname, 'provider-worker.cjs'))
const homeURL = 'othq://desk/index.html'
const base = path.join(__dirname, 'ui')
const templates = path.join(__dirname, 'templates.json')
let window: BrowserWindow
let current: Project | undefined
let ai: Providers
let dirty = false
let interfaceLanguage: 'en' | 'tr' = 'en'
const local = (en: string, tr: string) => (interfaceLanguage === 'tr' ? tr : en)
const urls = {
  adopters: 'https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/blob/main/ADOPTERS.md',
  remove:
    'https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/issues/new?template=remove-team-data.yml',
  project: 'https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ',
  agy: 'https://antigravity.google/docs/getting-started/?tab=cli',
  google: 'https://ai.google.dev/gemini-api/docs/api-key',
  openai: 'https://learn.chatgpt.com/docs/auth',
  ollama: 'https://ollama.com/download',
  claude: 'https://code.claude.com/docs/en/authentication',
} as const
const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.json': 'application/json',
  '.bcmap': 'application/octet-stream',
  '.pfb': 'application/octet-stream',
  '.ttf': 'font/ttf',
}
function handler(req: Request) {
  const url = new URL(req.url)
  if (url.host !== 'desk' || req.method !== 'GET') return new Response(null, { status: 403 })
  const route = url.pathname
  const item = printable.get(route)
  const mime = item ? 'text/html; charset=utf-8' : types[path.extname(route)]
  const allowed = /^\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_.-]+$/.test(route) && !route.includes('..')
  if (!mime || (!item && (!allowed || !fs.existsSync(path.join(base, route)))))
    return new Response(null, { status: 404 })
  const headers = {
    'Content-Type': mime,
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store',
    'Content-Security-Policy':
      "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; worker-src 'self'; connect-src 'self'; img-src 'self' data:; font-src 'self'; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  }
  return new Response(item ?? new Uint8Array(fs.readFileSync(path.join(base, route))), { headers })
}
// One practice folder for each language, so switching never overwrites work in the other.
function samplePath(language = interfaceLanguage) {
  return path.join(app.getPath('userData'), language === 'tr' ? 'Practice-tr' : 'Practice')
}
const isSample = (folder: string) => folder === samplePath('en') || folder === samplePath('tr')
function useProject(project: Project): Workspace {
  const data = project.load()
  const root = rootOf(app.getPath('userData'))
  const before = read(root, 'workspace.json')
  if (before !== JSON.stringify({ folder: data.folder }))
    put(root, 'workspace.json', JSON.stringify({ folder: data.folder }), revision(before))
  if (current?.key !== project.key) watchRecords(project)
  current = project
  return data
}
let watcher: fs.FSWatcher | null = null
/** Someone else's edit, a folder sync or a git pull. The window reloads and compares the records. */
function watchRecords(project: Project) {
  watcher?.close()
  watcher = null
  let timer: NodeJS.Timeout | undefined
  try {
    watcher = fs.watch(path.join(project.root, 'knowledge'), { recursive: true }, () => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        if (current === project && !window.isDestroyed())
          window.webContents.send('workspace:changed', project.key)
      }, 700)
    })
    // Some network folders cannot be watched. The reload button still works there.
    watcher.on('error', () => watcher?.close())
  } catch {
    watcher = null
  }
}
function demo() {
  const name = samplePath()
  if (!fs.existsSync(name))
    initialize(name, interfaceLanguage === 'tr' ? sampleTeamTr : sampleTeam, templates, true)
  return useProject(new Project(name, true))
}
function startSession(): Session {
  const version = app.getVersion()
  try {
    const last = read(rootOf(app.getPath('userData')), 'workspace.json', 8192)
    const folder = last ? JSON.parse(last).folder : null
    if (!current && !folder && !selfTest) return { workspace: null, lastError: '', version }
    const workspace = current
      ? current.load()
      : folder
        ? useProject(new Project(folder, isSample(folder)))
        : demo()
    return { workspace, lastError: '', version }
  } catch (error) {
    return { workspace: null, lastError: message(error), version }
  }
}
function project(key: string) {
  if (!current) throw Error('Open a workspace first.')
  current.check(key)
  return current
}
async function chooseFolder(title: string) {
  const choice = await dialog.showOpenDialog(window, {
    properties: ['openDirectory', 'createDirectory'],
    title,
  })
  return choice.canceled ? null : choice.filePaths[0]
}
function message(e: unknown) {
  if (e instanceof z.ZodError)
    return (
      'Check the input for ' +
      (e.issues[0]?.path.join(' ') || 'this field') +
      '. ' +
      e.issues[0]?.message
    )
  if (e instanceof Error) {
    const code = (e as NodeJS.ErrnoException).code
    if (code === 'ENOENT')
      return 'A file or folder is missing. Open the original folder or choose a new workspace.'
    if (code === 'EACCES' || code === 'EPERM')
      return 'OpenTeamHQ cannot access this file. Choose a writable folder or check if another app has it open.'
    if (code === 'ENOSPC') return 'There is not enough disk space to save this change.'
    if (code === 'EBUSY') return 'This file is busy. Try again when the other app has finished saving.'
    if (e.name === 'AbortError') return 'Request canceled.'
    if (e.name === 'TimeoutError') return 'Connection timed out. Check your internet connection.'
    return e.message.slice(0, 550)
  }
  return 'Could not complete the action. Try again.'
}
const trusted = (e: IpcMainInvokeEvent) =>
  e.sender === window.webContents &&
  e.senderFrame === window.webContents.mainFrame &&
  e.senderFrame.url === homeURL
function bind<K extends Exclude<keyof Bridge, 'dirty' | 'onDownload' | 'onChange'>>(
  name: K,
  fn: (...args: Parameters<Bridge[K]>) => ReturnType<Bridge[K]> | Awaited<ReturnType<Bridge[K]>>,
) {
  ipcMain.handle('workspace:' + name, async (e, ...args) => {
    try {
      if (!trusted(e)) throw Error('Open this action in the workspace window.')
      return { ok: true, value: await fn(...(args as Parameters<Bridge[K]>)) }
    } catch (error) {
      return { ok: false, message: message(error) }
    }
  })
}
function register() {
  bind('interfaceLanguage', (language) => {
    const root = rootOf(app.getPath('userData'))
    const name = 'ui-language-v1.txt'
    const prior = read(root, name, 16)
    if (language !== undefined) {
      const selected = z.enum(['en', 'tr']).parse(language)
      if (selected !== prior) put(root, name, selected, revision(prior))
      interfaceLanguage = selected
    } else {
      interfaceLanguage =
        prior === 'tr' || prior === 'en'
          ? prior
          : !selfTest && app.getLocale().startsWith('tr')
            ? 'tr'
            : 'en'
    }
    return interfaceLanguage
  })
  const choices = createChoices(app.getPath('userData'))
  // Perform the one-time installer handoff without blocking the editor on the network.
  let receipt: Promise<ReportResult | null> = selfTest
    ? Promise.resolve(null)
    : choices.consumeInstaller()
  bind('reports', () => choices.read())
  bind('setupResult', () => {
    const task = receipt
    receipt = Promise.resolve(null)
    return task
  })
  bind('registerTeam', async (key, number, share) => {
    const workspace = project(key).load()
    const inWorkspace = !workspace.demo && number === workspace.team.number
    if (selfTest || !validNumber(number) || (!inWorkspace && number !== choices.read().last))
      throw Error('Check the current team number.')
    return { number, status: await choices.decide(number, z.boolean().parse(share), true) }
  })
  ipcMain.on('workspace:dirty', (event, val) => {
    if (trusted(event)) dirty = val === true
  })
  bind('session', startSession)
  bind('demo', demo)
  bind('reload', (key) => project(key).load())
  bind('open', async () => {
    const root = await chooseFolder(
      local('Open the folder containing team-hq.yaml', 'team-hq.yaml dosyasının bulunduğu klasörü açın'),
    )
    return root ? useProject(new Project(root, isSample(root))) : null
  })
  bind('create', async (team, preference) => {
    const data = newTeamSchema.parse(team)
    if (!validNumber(data.number)) throw Error('Check the FRC team number.')
    const decision = z.enum(['default', 'yes', 'no', 'skip']).parse(preference)
    const parent = await chooseFolder(
      local(
        'Choose where to create OpenTeamHQ-' + data.number,
        'OpenTeamHQ-' + data.number + ' klasörünün oluşturulacağı konumu seçin',
      ),
    )
    if (!parent) return null
    const workspace = useProject(new Project(newFolder(parent, data, templates)))
    if (!selfTest && decision !== 'skip') {
      receipt = choices
        .decide(data.number, decision !== 'no', decision === 'yes')
        .then((status) => ({ number: data.number, status }))
    }
    return workspace
  })
  bind('reveal', async (key) => {
    const r = await shell.openPath(project(key).root)
    if (r) throw Error('Could not open this folder.')
  })
  bind('saveDraft', (key, d) => project(key).saveDraft(draftSchema.parse(d)))
  bind('setAside', (key, value) => project(key).setAside(value))
  bind('saveNote', (key, n, text, v) =>
    project(key).saveNote(
      z.enum(Object.keys(notes) as (keyof typeof notes)[]).parse(n),
      z.string().max(500000).parse(text),
      v,
    ),
  )
  bind('saveRow', (key, t, r, id, v) =>
    project(key).saveRow(
      z.enum(Object.keys(tables) as (keyof typeof tables)[]).parse(t),
      z.record(z.string().max(150), z.string().max(20000)).parse(r),
      z.string().max(300).parse(id),
      v,
    ),
  )
  bind('repairTable', (key, t, keep, v) =>
    project(key).repairTable(
      z.enum(Object.keys(tables) as (keyof typeof tables)[]).parse(t),
      z.array(z.number().int().nonnegative()).max(10000).parse(keep),
      v,
    ),
  )
  bind('importSource', (key, name) => project(key).importText(z.string().max(300).parse(name)))
  bind('importFile', async () => {
    const pick = await dialog.showOpenDialog(window, {
      title: local('Import a local copy', 'Yerel kopyayı içe aktar'),
      properties: ['openFile'],
      filters: [
        {
          name: local('Draft documents', 'Taslak belgeleri'),
          extensions: ['md', 'txt', 'eml', 'docx', 'pdf'],
        },
      ],
    })
    if (pick.canceled) return null
    const filename = pick.filePaths[0]
    const stat = fs.lstatSync(filename)
    if (!stat.isFile() || stat.size > 16 * 1024 * 1024 || !/\.(md|txt|docx|eml|pdf)$/i.test(filename))
      throw Error('Choose an MD, TXT, EML, DOCX or PDF file up to 16 MB.')
    return { name: path.basename(filename), data: new Uint8Array(fs.readFileSync(filename)) }
  })
  bind('attachments', async () => {
    const pick = await dialog.showOpenDialog(window, {
      title: local('Add attachment names only', 'Yalnızca eklerin adlarını ekle'),
      properties: ['openFile', 'multiSelections'],
    })
    return pick.canceled ? [] : pick.filePaths.map((f) => path.basename(f)).slice(0, 30)
  })
  bind('openReview', async (key) => {
    const pick = await dialog.showOpenDialog(window, {
      title: local('Open review or feedback', 'İnceleme veya geri bildirim dosyasını aç'),
      properties: ['openFile'],
      filters: [{ name: local('OpenTeamHQ review', 'OpenTeamHQ incelemesi'), extensions: ['othq'] }],
    })
    if (pick.canceled) return null
    const file = pick.filePaths[0]
    const stat = fs.lstatSync(file)
    if (!stat.isFile() || stat.size > 2000000 || path.extname(file).toLowerCase() !== '.othq')
      throw Error('Choose an OpenTeamHQ review file up to 2 MB.')
    const parsed = parseExchange(fs.readFileSync(file, 'utf8'))
    const w = project(key).load()
    const target = w.drafts.find((d) => d.id === parsed.id)
    if (target && onHold(target, w)) throw Error('Contact is on hold. File reviews are locked.')
    return parsed
  })
  bind('exportFile', (key, format, d, feedback) =>
    exportFile(
      window,
      () => project(key).load(),
      z.enum(formats).parse(format),
      d ? draftSchema.parse(d) : null,
      format === 'feedback' ? feedbackFile.parse(feedback) : undefined,
      interfaceLanguage,
    ),
  )
  bind('shareDraft', (key, id, share, version) =>
    project(key).shareDraft(draftSchema.shape.id.parse(id), z.boolean().parse(share), version),
  )
  bind('copyBody', (key, id, version) => {
    const w = project(key).load()
    const saved = w.drafts.find((d) => d.id === id)
    if (!saved || version !== saved.revision)
      throw Error('The draft changed. Reload the folder and check it before copying.')
    if (onHold(saved, w)) throw Error('Contact is on hold. Copying is locked.')
    clipboard.writeText(saved.body)
  })
  bind('connections', () => ai.inspect())
  bind('installGoogle', () =>
    ai.installGoogle((percent) => {
      if (!window.isDestroyed()) window.webContents.send('workspace:download', percent)
    }),
  )
  bind('login', (p, logout) =>
    ai.login(z.enum(['chatgpt', 'antigravity']).parse(p), z.boolean().parse(logout)),
  )
  bind('gemini', (key, model) =>
    ai.storeKey(z.string().max(300).parse(key), z.string().max(100).parse(model)),
  )
  bind('run', async (request) => {
    const w = project(request.key).load()
    const d = w.drafts.find((x) => x.id === request.draft.id)
    if (!d || d.revision !== request.draft.revision)
      throw Error('The draft has changed. Save it and preview the request again.')
    const provider = providerSchema.parse(request.provider)
    const prompt = promptFor(d, w, requestSchema.parse(request.options))
    if (request.preview !== prompt)
      throw Error('The context changed. Reload the folder and check the preview again.')
    if (provider === 'webChat' || provider === 'webGem' || provider === 'webCopilot') {
      clipboard.writeText(prompt)
      await shell.openExternal(
        {
          webChat: 'https://chatgpt.com/',
          webGem: 'https://gemini.google.com/app',
          webCopilot: 'https://copilot.microsoft.com/',
        }[provider],
      )
      return ''
    }
    return ai.ask(
      z.enum(direct).parse(provider),
      prompt,
      z.string().max(100).optional().parse(request.model),
    )
  })
  bind('cancel', () => ai.cancel())
  bind('link', async (key) =>
    shell.openExternal(urls[z.enum(Object.keys(urls) as (keyof typeof urls)[]).parse(key)]),
  )
}
function createWindow() {
  dirty = false
  window = new BrowserWindow({
    title: 'OpenTeamHQ',
    width: 1440,
    height: 940,
    minWidth: 920,
    minHeight: 630,
    show: false,
    backgroundColor: '#F6F6F7',
    icon: path.join(base, 'icon.png'),
    autoHideMenuBar: true,
    webPreferences: {
      backgroundThrottling: app.isPackaged || process.env.OTHQ_DEV_CAPTURE !== '1',
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      preload: path.join(__dirname, 'preload.cjs'),
      devTools: !app.isPackaged,
      webviewTag: false,
      webSecurity: true,
      spellcheck: false,
    },
  })
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  window.webContents.on('will-navigate', (e) => e.preventDefault())
  window.webContents.on('will-attach-webview', (e) => e.preventDefault())
  window.webContents.on('context-menu', (_, p) => {
    if (p.isEditable)
      Menu.buildFromTemplate([
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' },
      ]).popup({ window })
    else if (p.selectionText) Menu.buildFromTemplate([{ role: 'copy' }]).popup({ window })
  })
  if (selfTest) {
    window.webContents.once('did-finish-load', async () => {
      try {
        const passed = await window.webContents.executeJavaScript(`new Promise(resolve=>{
 const check=()=>{
 if(document.querySelector('.boot h1'))return resolve(false)
 if(!document.querySelector('.paper'))return setTimeout(check,50)
 resolve(document.querySelectorAll('[data-finding]').length===3
 &&document.querySelector('.pin')?.textContent==='142 students'
 &&typeof window.require==='undefined'
 &&typeof window.hq?.saveDraft==='function')
 };check()
 })`)
        const version = await runProvider({
          program: path.join(
            process.resourcesPath,
            'codex',
            process.platform === 'win32' ? 'codex.exe' : 'codex',
          ),
          args: ['--version'],
          cwd: app.getPath('userData'),
          env: cliEnvironment(),
          signal: new AbortController().signal,
        })
        app.exit(
          passed &&
            version.code === 0 &&
            version.out.includes('codex') &&
            current?.demo &&
            fs.existsSync(path.join(samplePath(), 'team-hq.yaml'))
            ? 0
            : 70,
        )
      } catch {
        app.exit(71)
      }
    })
  } else if (app.isPackaged || process.env.OTHQ_DEV_CAPTURE !== '1')
    window.once('ready-to-show', () => window.show())
  window.on('close', (e) => {
    if (
      dirty &&
      dialog.showMessageBoxSync(window, {
        title: local('Changes are still pending', 'Kaydedilmemiş değişiklikler'),
        type: 'warning',
        message: local(
          'There are changes that have not been saved.',
          'Henüz kaydetmediğiniz değişiklikler var.',
        ),
        buttons: [
          local('Keep editing', 'Düzenlemeye devam et'),
          local('Close without saving', 'Kaydetmeden kapat'),
        ],
        cancelId: 0,
        defaultId: 0,
      }) === 0
    )
      e.preventDefault()
  })
  window.on('closed', () => ai.cancel())
  void window.loadURL(homeURL)
}
if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (window && !window.isDestroyed()) {
      window.restore()
      window.focus()
    }
  })
  app.whenReady().then(() => {
    // The AppImage launcher adds this flag by itself where user namespaces are blocked.
    if (app.isPackaged && app.commandLine.hasSwitch('no-sandbox')) {
      const tr = app.getLocale().startsWith('tr')
      const text = tr
        ? 'Bu sistem Electron korumalı alanını engelliyor. OpenTeamHQ korumalı alan olmadan açılmaz. Kurulum rehberindeki Linux adımlarına bakın.'
        : 'This system blocks the Electron sandbox. OpenTeamHQ does not run without it. See the Linux steps in the setup guide.'
      if (selfTest) console.error(text)
      else dialog.showErrorBox('OpenTeamHQ', text)
      app.exit(72)
      return
    }
    Menu.setApplicationMenu(
      process.platform === 'darwin'
        ? Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'editMenu' }, { role: 'windowMenu' }])
        : null,
    )
    session.defaultSession.setPermissionRequestHandler((_wc, _p, done) => done(false))
    session.defaultSession.setPermissionCheckHandler(() => false)
    session.defaultSession.on('will-download', (e) => e.preventDefault())
    protocol.handle('othq', handler)
    const binary = path.join(
      app.isPackaged ? process.resourcesPath : __dirname,
      'codex',
      process.platform === 'win32' ? 'codex.exe' : 'codex',
    )
    ai = new Providers(
      app.isPackaged ? binary : fs.readFileSync(path.join(__dirname, 'dev-binary.txt'), 'utf8'),
      app.getPath('userData'),
      runProvider,
    )
    register()
    createWindow()
    app.on('activate', () => {
      if (!BrowserWindow.getAllWindows().length) createWindow()
    })
  })
  app.on('window-all-closed', () => app.quit())
}
