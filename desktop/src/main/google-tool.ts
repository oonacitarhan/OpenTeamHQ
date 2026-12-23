import fs from 'node:fs'
import { createHash, randomUUID } from 'node:crypto'
import { Readable, Transform } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { rootOf, resolveInside } from './files'

// Pinned from the Google Antigravity installer manifest for windows_amd64.
// New releases are a deliberate source update. Never execute a downloaded script.
const pin = {
  path: 'provider-tools/antigravity-1.6.1/agy.exe',
  url: 'https://storage.googleapis.com/antigravity-public/antigravity-cli/1.6.1-5833254750781440/windows-x64/cli_windows_x64.exe',
  bytes: 325098784,
  sha512:
    '1bc7d46da13a31c3520b108b31409274403a8dcb54266cd72e83e7415d5803d2542364e1880f0ddb51aa8de537a6e989bc4f0265a854c127e3ef2d5cfa31c410',
}
export const googleSetupAvailable = process.platform === 'win32' && process.arch === 'x64'
const mismatch =
  'This Google connector does not match the verified release. Use the Google setup guide or browser handoff.'
let verifiedFile = '',
  verifiedStamp = ''
export async function connectorPath(dir: string, signal: AbortSignal) {
  if (!googleSetupAvailable) return ''
  const file = resolveInside(rootOf(dir), pin.path)
  const info = fs.lstatSync(file, { throwIfNoEntry: false })
  if (!info) return ''
  if (!info.isFile() || info.size !== pin.bytes) throw Error(mismatch)
  const stamp = [info.ino, info.mtimeMs, info.ctimeMs].join('_')
  if (verifiedFile === file && verifiedStamp === stamp) return file
  const hash = createHash('sha512')
  for await (const chunk of fs.createReadStream(file, { signal })) hash.update(chunk)
  if (hash.digest('hex') !== pin.sha512) throw Error(mismatch)
  verifiedFile = file
  verifiedStamp = stamp
  return file
}
export async function getGoogleTool(
  dir: string,
  signal: AbortSignal,
  progress: (percent: number) => void,
  download: typeof fetch = fetch,
) {
  if (!googleSetupAvailable)
    throw Error('Install Antigravity CLI from the Google setup guide on this platform.')
  if (await connectorPath(dir, signal)) return
  const target = resolveInside(rootOf(dir), pin.path, true)
  const staging = target + '.' + randomUUID() + '.part'
  const data = await download(pin.url, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(240000)]),
    redirect: 'error',
    credentials: 'omit',
  })
  if (!data.ok || !data.body)
    throw Error(
      'Could not download the pinned release from Google. Check your connection or use the setup guide.',
    )
  let size = 0,
    previous = -1
  const digest = createHash('sha512')
  try {
    const check = new Transform({
      transform(chunk, _encoding, done) {
        size += chunk.length
        if (size > pin.bytes) {
          done(Error(mismatch))
          return
        }
        digest.update(chunk)
        const percent = Math.floor((size * 100) / pin.bytes)
        if (percent !== previous) {
          previous = percent
          progress(percent)
        }
        done(null, chunk)
      },
    })
    await pipeline(
      Readable.from(data.body as unknown as AsyncIterable<Uint8Array>),
      check,
      fs.createWriteStream(staging, { flags: 'wx', mode: 0o700 }),
      { signal },
    )
    if (size !== pin.bytes || digest.digest('hex') !== pin.sha512) throw Error(mismatch)
    signal.throwIfAborted()
    // An existing executable is never replaced, even by another running copy.
    fs.linkSync(staging, target)
  } finally {
    if (fs.existsSync(staging)) fs.unlinkSync(staging)
  }
}
