import { licenseBundle } from './licenses.mjs'
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import sharp from 'sharp'
import ico from 'png-to-ico'
import { outputFormatPath } from './paths.mjs'
process.chdir(fileURLToPath(new URL('..', import.meta.url)))
const output = 'build/ui'
fs.mkdirSync(output, { recursive: true })
const production = {
  metafile: true,
  bundle: true,
  minify: true,
  legalComments: 'eof',
  charset: 'utf8',
  define: { 'process.env.NODE_ENV': '"production"' },
}
const node = {
  ...production,
  external: ['electron'],
  platform: 'node',
  target: 'node24',
  format: 'cjs',
  define: { ...production.define, 'import.meta.url': '""' },
}
const templates = {}
for (const file of [
  'LICENSE',
  'docs/MENTOR_CHECKLIST.md',
  '.agents/rules/communications.md',
  '.agents/rules/memory-protocol.md',
  '.agents/rules/guardrails.md',
])
  templates[file] = fs.readFileSync('../' + file, 'utf8')
for (const pack of ['core', 'pr-sponsors', 'impact-outreach']) {
  const base = '../packs/' + pack + '/skills'
  for (const skill of fs.readdirSync(base)) {
    if (!/^[a-z0-9-]+$/.test(skill)) throw Error('Unexpected skill path.')
    templates['.agents/skills/' + skill + '/SKILL.md'] = fs.readFileSync(
      base + '/' + skill + '/SKILL.md',
      'utf8',
    )
  }
}
fs.writeFileSync('build/templates.json', JSON.stringify(templates))
fs.writeFileSync('build/dev-binary.txt', outputFormatPath())
for (const file of ['index.html', 'print.css'])
  fs.copyFileSync('src/ui/' + file, path.join(output, file))
fs.cpSync('assets/brand', output, { recursive: true })
for (const name of ['icon.svg', 'icon-small.svg', 'icon-tiny.svg']) {
  fs.copyFileSync('assets/' + name, output + '/' + name)
}
// The smaller drawings keep the eyes and chat bubble legible at taskbar sizes.
const iconPng = (size) => {
  const name = size < 24 ? 'icon-tiny' : size <= 32 ? 'icon-small' : 'icon'
  return sharp('assets/' + name + '.svg', { density: 144 })
    .resize(size)
    .png()
}
await iconPng(1024).toFile('build/icon.png')
await iconPng(256).toFile(output + '/icon.png')
const frames = await Promise.all(
  [16, 20, 24, 32, 40, 48, 64, 96, 128, 256].map((size) => iconPng(size).toBuffer()),
)
fs.writeFileSync('build/icon.ico', await ico(frames))
fs.copyFileSync('node_modules/pdfjs-dist/build/pdf.worker.min.mjs', output + '/pdf.worker.mjs')
for (const dir of ['cmaps', 'standard_fonts'])
  fs.cpSync('node_modules/pdfjs-dist/' + dir, output + '/' + dir, { recursive: true })
const index = JSON.parse(fs.readFileSync('../community/teams-index.json', 'utf8'))

const bundles = await Promise.all([
  build({ ...node, entryPoints: ['src/main/index.ts'], outfile: 'build/main.cjs' }),
  build({ ...node, entryPoints: ['src/main/provider-worker.ts'], outfile: 'build/provider-worker.cjs' }),
  build({ ...node, entryPoints: ['src/preload.ts'], outfile: 'build/preload.cjs' }),
  build({
    ...production,
    platform: 'browser',
    loader: { '.md': 'text' },
    external: ['*.woff', '*.svg'],
    target: 'chrome140',
    entryPoints: { desk: 'src/ui/index.tsx' },
    format: 'esm',
    splitting: true,
    chunkNames: 'chunks/[name]-[hash]',
    outdir: output,
  }),
])
execFileSync(process.execPath, [
  'node_modules/@tailwindcss/cli/dist/index.mjs',
  ...['-i', 'src/ui/kit.css', '-o', output + '/kit.css', '--minify'],
])
licenseBundle(bundles)
console.log('OpenTeamHQ desktop built. Local directory dated ' + index.updated_at + '.')
