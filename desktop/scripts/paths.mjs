import fs from 'node:fs'
import path from 'node:path'
export function outputFormatPath(platform = process.platform, arch = process.arch) {
  const vendor = path.resolve('node_modules/@openai/codex-' + platform + '-' + arch + '/vendor')
  const target = fs.readdirSync(vendor).find((s) => !s.startsWith('.'))
  const file = path.join(vendor, target, 'bin', platform === 'win32' ? 'codex.exe' : 'codex')
  if (!fs.existsSync(file))
    throw Error('Missing Codex for ' + platform + ' ' + arch + '. Run npm ci on the build host.')
  return file
}
