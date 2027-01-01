import { test, type TestContext } from 'node:test'
import { strict as assert } from 'node:assert'
import * as fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {
  agyArgs,
  claudeArgs,
  cliEnvironment,
  defaultModel,
  gemini,
  ollama,
  Providers,
  resultText,
  runTool,
} from '../src/main/providers'
import { outputFormat, parseResponse, promptFor, redact, requestDefaults } from '../src/shared/assistant'
import { examples } from '../src/main/sample'
import { sampleTeam } from '../src/main/workspace'
import type { Workspace } from '../src/shared/model'
import { connectorPath, getGoogleTool, googleSetupAvailable } from '../src/main/google-tool'

const auth = { code: 0, out: '', err: 'Logged in using ChatGPT' }
const answer = JSON.stringify({ summary: 'Check the count.', comments: [], proposedBody: '' })
const codexOutput = {
  code: 0,
  err: '',
  out: [
    { type: 'thread.started', thread_id: 'example' },
    { type: 'item.completed', item: { type: 'agent_message', text: answer } },
    { type: 'turn.completed', usage: { input_tokens: 10, output_tokens: 9 } },
  ]
    .map((v) => JSON.stringify(v))
    .join('\n'),
}
function tmp(t: TestContext) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'othq-provider-'))
  t.after(() => {
    if (path.dirname(root) === os.tmpdir() && path.basename(root).startsWith('othq-provider-'))
      fs.rmSync(root, { recursive: true, force: true, maxRetries: 4 })
  })
  return root
}
test('ChatGPT uses its own Codex home, an empty working directory, stdin and the local schema', async (t) => {
  const root = tmp(t)
  const calls: Parameters<typeof runTool>[0][] = []
  const p = new Providers(process.execPath, root, async (options) => {
    calls.push(options)
    return options.args[0] === 'login' ? auth : codexOutput
  })
  const request = 'Fictional workshop claim'
  assert.equal(await p.ask('chatgpt', request), answer)
  assert.equal(calls.length, 2)
  const run = calls[1]
  assert.equal(run.env.CODEX_HOME, path.join(root, 'review-account'))
  assert.equal(run.env.OPENAI_API_KEY, undefined)
  assert.equal(run.env.CODEX_API_KEY, undefined)
  assert.equal(run.env.GEMINI_API_KEY, undefined)
  assert.equal(run.env.NODE_OPTIONS, undefined)
  assert.ok(!run.args.join(' ').includes(request))
  assert.equal(run.input, request)
  assert.equal(run.args.at(-1), '-')
  assert.deepEqual(fs.readdirSync(run.cwd), [])
  assert.deepEqual(JSON.parse(fs.readFileSync(run.args.at(-2)!, 'utf8')), outputFormat)
  for (const flag of [
    '--ephemeral',
    '--ignore-user-config',
    'read-only',
    'shell_tool',
    'plugins',
    'hooks',
    'web_search="disabled"',
  ])
    assert.ok(run.args.includes(flag))
})
test('an API-billed Codex login never starts inference', async (t) => {
  let calls = 0
  const p = new Providers(process.execPath, tmp(t), async () => {
    calls++
    return { ...auth, err: 'Logged in using an API key' }
  })
  await assert.rejects(p.ask('codex', 'Test only'), /ChatGPT sign-in/)
  assert.equal(calls, 1)
})
test('parallel requests are rejected and cancellation releases the session', async (t) => {
  const p = new Providers(process.execPath, tmp(t), async ({ signal }) => {
    await new Promise<void>((resolve) =>
      signal.addEventListener('abort', () => resolve(), { once: true }),
    )
    return auth
  })
  const run = p.ask('chatgpt', 'Only mocked data')
  await assert.rejects(p.ask('codex', 'Test'), /already working/)
  p.cancel()
  await assert.rejects(run, /canceled/)
  await assert.rejects(p.ask('gemini', 'Test'), /Add a Gemini key/)
})
test('CLI runner times out cleanly and accepts arbitrary UTF-8 only over stdin', async (t) => {
  const base = {
    program: process.execPath,
    env: cliEnvironment(),
    cwd: tmp(t),
    signal: new AbortController().signal,
  }
  const input = 'Öğrenci grubu $NAME && "123"'
  const echo = await runTool({ ...base, args: ['-e', 'process.stdin.pipe(process.stdout)'], input })
  assert.equal(echo.out, input)
  await assert.rejects(
    runTool({ ...base, args: ['-e', 'setTimeout(()=>{}, 30000)'], timeout: 90 }),
    /timed out/,
  )
})
test('Codex and Antigravity streams use the complete result only', () => {
  assert.equal(resultText(codexOutput), answer)
  assert.throws(() =>
    resultText({ ...codexOutput, out: codexOutput.out.split('\n').slice(0, 2).join('\n') }),
  )
  const google = {
    code: 0,
    err: '',
    out: JSON.stringify({ event: 'result', result: { response: answer, status: 'SUCCESS' } }),
  }
  assert.equal(resultText(google, true), answer)
  assert.throws(
    () =>
      resultText(
        {
          ...google,
          out: JSON.stringify({
            event: 'result',
            result: { status: 'ERROR', error: '429 quota exhausted' },
          }),
        },
        true,
      ),
    /limit/,
  )
  assert.throws(
    () => resultText({ code: 1, out: '', err: '401 log in with a private detail' }),
    (error) => !String(error).includes('private detail'),
  )
  assert.ok(agyArgs.includes('--disable-slash-commands'))
  assert.equal(JSON.parse(agyArgs[agyArgs.indexOf('--settings') + 1]).toolPermission, 'strict')
})
test('Gemini REST uses only the Google endpoint, key header, JSON shape and non-thinking text', async () => {
  let count = 0
  const key = 'fictional-test-value'
  const send: typeof fetch = async (url, init) => {
    count++
    assert.equal(
      url,
      'https://generativelanguage.googleapis.com/v1beta/models/' + defaultModel + ':generateContent',
    )
    assert.equal(init?.method, 'POST')
    assert.equal(init?.redirect, 'error')
    assert.equal(new Headers(init?.headers).get('x-goog-api-key'), key)
    const request = JSON.parse(String(init?.body))
    assert.equal(request.contents[0].parts[0].text, 'Synthetic only.')
    assert.deepEqual(request.generationConfig.responseJsonSchema, outputFormat)
    assert.equal(request.generationConfig.responseMimeType, 'application/json')
    assert.ok(!String(init?.body).includes(key))
    return Response.json({
      candidates: [{ content: { parts: [{ thought: true, text: 'internal' }, { text: answer }] } }],
    })
  }
  const controller = new AbortController()
  assert.equal(await gemini('Synthetic only.', key, controller.signal, defaultModel, send), answer)
  await assert.rejects(gemini('Test', key, controller.signal, '../../elsewhere', send), /model/)
  assert.equal(count, 1)
  await assert.rejects(
    gemini(
      'Test',
      key,
      controller.signal,
      defaultModel,
      async () => new Response(null, { status: 429 }),
    ),
    /quota/,
  )
})
test(
  'Google setup discards incomplete downloads and cannot launch an unverified file',
  { skip: !googleSetupAvailable },
  async (t) => {
    const root = tmp(t),
      signal = new AbortController().signal
    const bad: typeof fetch = async (_url, init) => {
      assert.equal(init?.redirect, 'error')
      assert.equal(init?.credentials, 'omit')
      return new Response('incomplete')
    }
    await assert.rejects(
      getGoogleTool(root, signal, () => {}, bad),
      /verified release/,
    )
    assert.equal(await connectorPath(root, signal), '')
    const files = fs.readdirSync(root, { recursive: true }) as string[]
    assert.ok(files.every((file) => !file.endsWith('.part') && !file.endsWith('.exe')))
  },
)
test('Gemini key is memory only, with no automatic validation request', async (t) => {
  const dir = tmp(t)
  const p = new Providers(process.execPath, dir)
  assert.throws(() => p.storeKey('incomplete', defaultModel))
  p.storeKey('fictional-test-value', defaultModel)
  assert.equal(await p.status('gemini'), 'connected')
  assert.deepEqual(fs.readdirSync(dir), [])
  p.storeKey('', defaultModel)
  assert.equal(await p.status('gemini'), 'signed-out')
})
test('prompt contains only selected evidence and strips examples of sensitive text', () => {
  const w = { ...examples(), team: sampleTeam, broken: {} } as unknown as Workspace
  const d = w.drafts[0]
  d.body += '\nReply to role@team.example or +90 500 123 45 67'
  d.attachments = ['private-page.pdf']
  const basic = promptFor(d, w, requestDefaults())
  assert.doesNotMatch(basic, /\.example|LIB-14|private-page|500 123|North Loop/)
  assert.match(basic, /email removed/)
  assert.match(basic, /phone removed/)
  const proof = promptFor(d, w, { ...requestDefaults(), evidence: true })
  assert.match(proof, /LIB-14/)
  assert.doesNotMatch(proof, /MD-3|apprenticeship program/)
  assert.doesNotMatch(redact('use https://example.org/page?token=private&x=1'), /token=private/)
  w.data.sponsors[0].do_not_contact = 'true'
  assert.throws(() => promptFor(d, w, requestDefaults()), /hold/)
})
test('unmatched or repeated quotes cannot modify the draft, and Impact content stays student-written', () => {
  const w = { ...examples(), team: sampleTeam, broken: {} } as unknown as Workspace
  const d = w.drafts[2]
  const c = {
    quote: '16 hours',
    title: 'Count',
    detail: 'Check the source.',
    severity: 'tip',
    suggestion: '30 hours',
  }
  const raw = JSON.stringify({
    summary: 'Use verified counts.',
    proposedBody: 'A full essay.',
    comments: [c, c, { ...c, quote: 'never in the draft' }, { ...c, quote: 'e' }],
  })
  const data = parseResponse('```json\n' + raw + '\n```', d, 'review', 'webGem')
  assert.equal(data.comments.length, 1)
  assert.equal(data.skipped, 3)
  assert.equal(data.comments[0].suggestion, '')
  assert.equal(data.proposedBody, '')
  assert.throws(
    () => promptFor(d, w, { ...requestDefaults(), mode: 'draft', instructions: 'Write it.' }),
    /students/,
  )
  assert.throws(() => parseResponse('<html>', d, 'review', 'codex'), /valid JSON/)
  assert.throws(() => parseResponse('{"comments":[]}', d, 'review', 'codex'), /format/)
})
test('Ollama stays on this computer, hides cloud models and requires an installed model', async (t) => {
  const urls: string[] = []
  const send: typeof fetch = async (url, init) => {
    urls.push(String(url))
    assert.equal(init?.redirect, 'error')
    if (String(url).endsWith('/tags'))
      return Response.json({
        models: [
          { name: 'llama3.2:latest' },
          { name: 'gpt-oss:120b-cloud' },
          { name: 'renamed:latest', remote_host: 'https://ollama.com:443' },
          { name: 'nomic-embed-text:latest' },
        ],
      })
    const request = JSON.parse(String(init?.body))
    assert.deepEqual(request.format, outputFormat)
    assert.equal(request.stream, false)
    assert.equal(request.options.num_ctx, 16384)
    return Response.json({ message: { content: answer }, done_reason: 'stop' })
  }
  const p = new Providers(process.execPath, tmp(t), async () => auth, send)
  assert.deepEqual((await p.inspect()).ollamaModels, ['llama3.2:latest'])
  assert.equal(await p.ask('ollama', 'Synthetic only.', 'llama3.2:latest'), answer)
  await assert.rejects(p.ask('ollama', 'Test', 'gpt-oss:120b-cloud'), /installed/)
  assert.ok(urls.every((url) => url.startsWith('http://127.0.0.1:11434/api/')))
  const signal = new AbortController().signal
  await assert.rejects(
    ollama('Test', 'llama3.2', signal, async () => {
      throw Error('refused')
    }),
    /Start Ollama/,
  )
})
test('Claude Code uses the existing sign-in with no tools and takes the prompt on stdin', async (t) => {
  const calls: Parameters<typeof runTool>[0][] = []
  let signedIn = true
  const p = new Providers(
    process.execPath,
    tmp(t),
    async (options) => {
      calls.push(options)
      if (options.args[0] === 'auth') return { code: signedIn ? 0 : 1, out: '', err: '' }
      const out = JSON.stringify({ is_error: false, structured_output: JSON.parse(answer) })
      return { code: 0, out, err: '' }
    },
    fetch,
    () => process.execPath,
  )
  assert.equal(await p.ask('claude', 'Synthetic only.'), answer)
  const run = calls[1]
  assert.deepEqual(run.args, claudeArgs)
  assert.equal(run.args[run.args.indexOf('--tools') + 1], '')
  assert.equal(run.input, 'Synthetic only.')
  assert.equal(run.env.ANTHROPIC_API_KEY, undefined)
  signedIn = false
  await assert.rejects(p.ask('claude', 'Test'), /sign-in/)
})
