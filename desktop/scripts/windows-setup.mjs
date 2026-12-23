import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import words from '../installer/words.mjs'

const home = fileURLToPath(new URL('..', import.meta.url))
const framework = path.join(process.env.WINDIR || 'C:/Windows', 'Microsoft.NET/Framework64/v4.0.30319')
const exe = path.join(framework, 'csc.exe')
const dotnet = [
  'System.Web.Extensions',
  'System.Windows.Forms',
  'System.Xaml',
  'WPF/PresentationFramework',
  'WPF/PresentationCore',
  'WPF/WindowsBase',
]
const compiler = (args) => {
  try {
    const windowsArgs = args.map((arg) => arg[0] + arg.slice(1).replaceAll('/', '\\'))
    execFileSync(
      exe,
      ['/nologo', '/target:winexe', '/platform:x64', '/optimize+', '/codepage:65001', ...windowsArgs],
      { cwd: home, windowsHide: true, stdio: 'pipe' },
    )
  } catch (e) {
    throw Error(
      e.stdout?.toString() ||
        e.stderr?.toString() ||
        'Build requires the Windows .NET Framework compiler.',
    )
  }
}
export async function windowsSetup(payload, destination, check = false) {
  process.chdir(home)
  const { version } = JSON.parse(fs.readFileSync('package.json', 'utf8'))
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw Error('Expected a numeric release version.')
  const name = path.basename(destination, '.exe')
  const folder = path.resolve(check ? 'build/setup-test' : 'build/setup')
  fs.mkdirSync(folder, { recursive: true })
  if (check) compiler(['/out:' + payload, 'installer/Fixture.cs'])
  const sha = createHash('sha256')
  for await (const chunk of fs.createReadStream(payload)) sha.update(chunk)
  const signature = sha.digest('hex')
  const metadata = path.join(folder, 'Version.cs')
  fs.writeFileSync(
    metadata,
    `using System.Reflection;
[assembly: AssemblyTitle("OpenTeamHQ Setup")]
[assembly: AssemblyCompany("Inanc Mechatronics Club")]
[assembly: AssemblyProduct("OpenTeamHQ")]
[assembly: AssemblyCopyright("Copyright © 2026 Inanc Mechatronics Club, FRC Team 4191")]
[assembly: AssemblyVersion("${version}.0")]
[assembly: AssemblyFileVersion("${version}.0")]
public static class Release {
 public const string Version="${version}";
 public const string Sha256="${signature}";
}`,
  )
  const fonts = path.join(folder, name + '.g.resources')
  execFileSync(
    'powershell.exe',
    [
      '-NoProfile',
      '-NonInteractive',
      '-File',
      path.resolve('installer/Fonts.ps1'),
      '-OutputFile',
      fonts,
    ],
    { windowsHide: true, stdio: 'inherit' },
  )
  const wordsFile = path.join(folder, 'words.json')
  fs.writeFileSync(wordsFile, JSON.stringify(words))
  const teams = JSON.parse(fs.readFileSync('../community/teams-index.json', 'utf8')).teams
  const names = path.join(folder, 'directory.json')
  fs.writeFileSync(
    names,
    JSON.stringify(
      Object.fromEntries(Object.entries(teams).map(([n, row]) => [n, String(row[0]).slice(0, 100)])),
    ),
  )
  const badge = path.join(folder, 'imc.png')
  await sharp('assets/brand/imc.svg', { density: 144 }).resize({ width: 320 }).png().toFile(badge)
  const files = {
    'Setup.xaml': 'installer/Setup.xaml',
    'Logo.png': 'build/ui/icon.png',
    'Badge.png': badge,
    'Words.json': wordsFile,
    'Directory.json': names,
    MIT: '../LICENSE',
    'Privacy.en': '../PRIVACY.md',
    'Terms.en': '../USER_AGREEMENT.md',
    'Privacy.tr': '../PRIVACY.tr.md',
    'Terms.tr': '../USER_AGREEMENT.tr.md',
    'Application.exe': payload,
    [name + '.g.resources']: fonts,
  }
  compiler([
    '/out:' + destination,
    '/win32manifest:installer/manifest.xml',
    '/win32icon:build/icon.ico',
    ...dotnet.map((dll) => '/reference:' + path.join(framework, dll + '.dll')),
    ...Object.entries(files).map(([id, file]) => '/resource:' + file + ',' + id),
    ...(check ? ['/define:CHECK_SETUP', 'installer/Tests.cs'] : []),
    metadata,
    'installer/Setup.cs',
  ])
  if (!check) console.log('Bilingual Windows installer ready', destination)
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.chdir(home)
  const check = path.resolve('build/setup-test/SetupCheck.exe')
  await windowsSetup(path.resolve('build/setup-test/Sample.exe'), check, true)
  const screens = path.resolve('.cache/tests')
  fs.mkdirSync(screens, { recursive: true })
  execFileSync(check, [screens], { windowsHide: true, stdio: 'inherit', timeout: 50000 })
  console.log(
    'PASS Windows setup: English and Turkish, notices, disclosure, validation, saved choices, isolated payload and silent mode',
  )
}
