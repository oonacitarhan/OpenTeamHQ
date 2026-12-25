import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
// Electron downloads its matching runtime on first use. A direct dist after npm ci must work too.
import 'electron'
import { build, Platform, Arch } from 'electron-builder'
import { outputFormatPath } from './paths.mjs'
import { windowsSetup } from './windows-setup.mjs'

process.chdir(fileURLToPath(new URL('..', import.meta.url)))
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'))
const binary = outputFormatPath()
const unpacked = process.argv.includes('--dir')
const win = process.platform === 'win32'
const mac = process.platform === 'darwin'
const platform = win ? Platform.WINDOWS : mac ? Platform.MAC : Platform.LINUX
const targets = unpacked ? ['dir'] : win ? ['nsis', 'zip'] : mac ? ['zip'] : ['tar.gz', 'AppImage']
const native = process.arch === 'arm64' ? Arch.arm64 : Arch.x64
const output = path.resolve('node_modules/.cache/desktop-release')
const files = await build({
  targets: platform.createTarget(targets, native),
  publish: 'never',
  config: {
    appId: 'org.imc4191.openteamhq',
    productName: pkg.productName,
    copyright: 'Copyright © 2026 Inanc Mechatronics Club, Team 4191',
    directories: { output, buildResources: 'assets' },
    npmRebuild: false,
    asar: true,
    compression: 'normal',
    detectUpdateChannel: false,
    files: [
      'build/ui/**/*',
      'build/main.cjs',
      'build/preload.cjs',
      'build/provider-worker.cjs',
      'build/templates.json',
      'package.json',
      '!node_modules/**',
    ],
    extraResources: [
      { from: binary, to: 'codex/' + path.basename(binary) },
      { from: 'assets/CODEX-LICENSE.txt', to: 'licenses/CODEX-LICENSE.txt' },
      { from: 'assets/CODEX-NOTICE.txt', to: 'licenses/CODEX-NOTICE.txt' },
      { from: 'assets/brand/IBM-Plex-OFL.txt', to: 'licenses/IBM-Plex-OFL.txt' },
      { from: 'build/third-party.txt', to: 'licenses/third-party.txt' },
      { from: '../LICENSE', to: 'licenses/OpenTeamHQ.txt' },
      { from: '../PRIVACY.md', to: 'licenses/PRIVACY.md' },
      { from: '../USER_AGREEMENT.md', to: 'licenses/USER_AGREEMENT.md' },
      { from: '../PRIVACY.tr.md', to: 'licenses/PRIVACY.tr.md' },
      { from: '../USER_AGREEMENT.tr.md', to: 'licenses/USER_AGREEMENT.tr.md' },
    ],
    electronDist: process.env.ELECTRON_OVERRIDE_DIST_PATH || path.resolve('node_modules/electron/dist'),
    electronFuses: {
      runAsNode: false,
      enableCookieEncryption: true,
      enableNodeOptionsEnvironmentVariable: false,
      enableNodeCliInspectArguments: false,
      onlyLoadAppFromAsar: true,
      enableEmbeddedAsarIntegrityValidation: win || mac,
      grantFileProtocolExtraPrivileges: false,
    },
    publish: null,
    artifactName: 'OpenTeamHQ-${version}-${os}-${arch}.${ext}',
    win: { icon: 'build/icon.ico', signExecutable: false, requestedExecutionLevel: 'asInvoker' },
    nsis: {
      oneClick: false,
      perMachine: false,
      allowElevation: false,
      allowToChangeInstallationDirectory: true,
      createDesktopShortcut: true,
      createStartMenuShortcut: true,
      runAfterFinish: false,
      packElevateHelper: false,
      deleteAppDataOnUninstall: false,
      artifactName: 'OpenTeamHQ-Payload-${version}-${arch}.${ext}',
    },
    mac: {
      // Ad-hoc: Apple Silicon refuses to start an app without a valid signature. This is not notarized.
      identity: '-',
      hardenedRuntime: false,
      // Keep OpenAI's own signature on the bundled CLI.
      signIgnore: ['/Resources/codex/codex$'],
      category: 'public.app-category.productivity',
      icon: 'build/icon.png',
    },
    // Without this, electron-builder writes --no-sandbox into the AppImage shortcut.
    linux: { category: 'Office', icon: 'build/icon.png', executableArgs: [] },
  },
})
if (win && !unpacked) {
  const id = pkg.version + '-' + process.arch
  const inner = path.join(output, 'OpenTeamHQ-Payload-' + id + '.exe')
  const installer = path.join(output, 'OpenTeamHQ-Setup-' + id + '.exe')
  await windowsSetup(inner, installer)
  console.log([installer, ...files.filter((file) => file.endsWith('.zip'))])
} else console.log(files)
