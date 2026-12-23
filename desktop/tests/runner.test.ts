import { test, type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { buildSync } from 'esbuild'
import { mkdtempSync, rmSync, existsSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { setTimeout as pause } from 'node:timers/promises'
import { providerRunner } from '../src/main/runner'
import { cliEnvironment } from '../src/main/providers'

function fixture(t: TestContext, delay = 0) {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'othq-worker-'))
  t.after(() => {
    if (path.dirname(dir) === os.tmpdir() && path.basename(dir).startsWith('othq-worker-'))
      rmSync(dir, { recursive: true, force: true, maxRetries: 5 })
  })
  const file = path.join(dir, 'provider-worker.cjs')
  buildSync({
    platform: 'node',
    format: 'cjs',
    bundle: true,
    entryPoints: ['src/main/provider-worker.ts'],
    outfile: file,
    banner: { js: 'Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,' + delay + ')' },
  })
  return {
    dir,
    run: providerRunner(file),
    cli: { program: process.execPath, cwd: dir, env: cliEnvironment() },
  }
}

test('provider startup keeps the main event loop free and round-trips UTF-8 input', async (t) => {
  const { cli, run } = fixture(t, 300)
  let completed = false
  const input = 'Atölyeye 124 kişi katıldı.\n'
  const result = run({
    ...cli,
    signal: new AbortController().signal,
    args: ['-e', 'process.stdin.pipe(process.stdout)'],
    input,
  }).finally(() => {
    completed = true
  })
  await pause(35)
  assert.equal(completed, false)
  assert.deepEqual(await result, { code: 0, out: input, err: '' })
})

test('canceling a cold start or timing out prevents a late prompt from reaching the CLI', async (t) => {
  const { cli, dir, run } = fixture(t, 280)
  const controller = new AbortController()
  const args = ['-e', "process.stdin.once('data',()=>require('fs').writeFileSync('received','bad'))"]
  const input = 'a fictional draft'
  const request = run({ ...cli, args, signal: controller.signal, input })
  await pause(30)
  controller.abort()
  await assert.rejects(request, /canceled/)
  await assert.rejects(
    run({ ...cli, args, signal: new AbortController().signal, input, timeout: 40 }),
    /timed out/,
  )
  await pause(620)
  assert.equal(existsSync(path.join(dir, 'received')), false)
})
