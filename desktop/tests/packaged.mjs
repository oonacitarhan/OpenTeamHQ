import { spawnSync } from 'node:child_process'
import { getCurrentFuseWire, FuseV1Options, FuseState } from '@electron/fuses'
import path from 'node:path'
import os from 'node:os'
import fs from 'node:fs'
import assert from 'node:assert/strict'

const windows = process.platform === 'win32'
const mac = process.platform === 'darwin'
const output = path.resolve('node_modules/.cache/desktop-release')
const root = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.join(
      output,
      windows
        ? 'win-unpacked'
        : mac
          ? process.arch === 'arm64'
            ? 'mac-arm64'
            : 'mac'
          : 'linux-unpacked',
    )
const exe = path.join(
  root,
  windows ? 'OpenTeamHQ.exe' : mac ? 'OpenTeamHQ.app/Contents/MacOS/OpenTeamHQ' : 'openteamhq-desktop',
)
const resources = path.join(root, mac ? 'OpenTeamHQ.app/Contents/Resources' : 'resources')
const packaged = path.join(resources, 'codex', windows ? 'codex.exe' : 'codex')
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'))
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'othq-binary-check-'))
try {
  const wire = await getCurrentFuseWire(exe)
  for (const field of [
    'RunAsNode',
    'EnableNodeOptionsEnvironmentVariable',
    'EnableNodeCliInspectArguments',
    'GrantFileProtocolExtraPrivileges',
  ]) {
    assert.equal(wire[FuseV1Options[field]], FuseState.DISABLE, field)
  }
  assert.equal(wire[FuseV1Options.OnlyLoadAppFromAsar], FuseState.ENABLE)
  if (mac || windows)
    assert.equal(wire[FuseV1Options.EnableEmbeddedAsarIntegrityValidation], FuseState.ENABLE)
  console.log('PASS packaged isolation settings')
  const opts = {
    cwd: temp,
    env: {
      ...process.env,
      TEMP: temp,
      TMP: temp,
      TMPDIR: temp,
      CODEX_HOME: path.join(temp, 'blank-account'),
    },
    windowsHide: true,
    encoding: 'utf8',
    timeout: 35000,
  }
  const cli = spawnSync(packaged, ['--version'], opts)
  assert.equal(cli.status, 0, cli.stderr || cli.error?.message)
  assert.ok(cli.stdout.includes(pkg.devDependencies['@openai/codex']))
  console.log('PASS bundled ' + cli.stdout.trim())
  const app = spawnSync(
    exe,
    ['--test-startup', '--user-data-dir=' + path.join(temp, 'test-profile')],
    opts,
  )
  assert.equal(app.status, 0, app.stderr || app.error?.message)
  const open = spawnSync(exe, ['--test-startup', '--no-sandbox'], opts)
  assert.equal(open.status, 72, 'The app must refuse to run without its sandbox')
  console.log('PASS packaged app launched and opened the sample review in a disposable profile')
} finally {
  if (path.dirname(temp) === os.tmpdir() && path.basename(temp).startsWith('othq-binary-check-'))
    fs.rmSync(temp, { force: true, recursive: true, maxRetries: 6 })
}
