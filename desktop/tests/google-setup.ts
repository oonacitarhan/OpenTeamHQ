import { strict as assert } from 'node:assert'
import { mkdtempSync, rmSync, createReadStream } from 'node:fs'
import { Readable } from 'node:stream'
import path from 'node:path'
import os from 'node:os'
import { getGoogleTool, connectorPath } from '../src/main/google-tool'
import { runTool, cliEnvironment, agyArgs } from '../src/main/providers'

// Optional distribution test. Pass the signed Windows CLI as a local fixture.
// No installation in the account and no login, prompt, or live network request.
const source = path.resolve(process.argv[2])
const dir = mkdtempSync(path.join(os.tmpdir(), 'othq-download-'))
try {
  const signal = new AbortController().signal
  let percent = 0
  await getGoogleTool(
    dir,
    signal,
    (v) => {
      percent = v
    },
    async (_url, options) => {
      assert.equal(options?.redirect, 'error')
      return new Response(Readable.toWeb(createReadStream(source)) as ReadableStream)
    },
  )
  const program = await connectorPath(dir, signal)
  assert.ok(program)
  assert.equal(percent, 100)
  for (const args of [['--version'], ['--help'], ['login', '--help']]) {
    const env = {
      ...cliEnvironment(),
      TEMP: dir,
      TMP: dir,
      APPDATA: dir,
      LOCALAPPDATA: dir,
      HOME: dir,
      USERPROFILE: dir,
    }
    const result = await runTool({ program, args, cwd: dir, env, signal, timeout: 10000 })
    const output = result.out + result.err
    assert.equal(result.code, 0)
    if (args[0] === '--version') assert.match(output, /1\.6\.1/)
    if (args[0] === '--help')
      for (const flag of [...agyArgs, '--model'].filter((a) => a.startsWith('--')))
        assert.ok(output.includes(flag), flag)
    if (args[0] === 'login') assert.match(output, /--status/)
  }
  console.log('PASS app-local Google connector setup, pinned hash and all CLI options')
} finally {
  if (path.dirname(dir) === os.tmpdir() && path.basename(dir).startsWith('othq-download-'))
    rmSync(dir, { recursive: true, force: true, maxRetries: 4 })
}
