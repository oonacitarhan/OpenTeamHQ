import fs from 'node:fs'
import path from 'node:path'

export function licenseBundle(results) {
  // kit.css carries Tailwind's own rules, which esbuild never sees.
  const packages = new Set(['tailwindcss'])
  for (const r of results) {
    for (const mod of Object.keys(r.metafile.inputs)) {
      const match = mod.match(/^node_modules\/((?:@[^/]+\/)?[^/]+)\//)
      if (match) packages.add(match[1])
    }
  }
  const notices = ['shadcn/ui\n' + fs.readFileSync('src/ui/kit/LICENSE', 'utf8')]
  for (const name of [...packages].sort()) {
    const root = path.join('node_modules', name)
    const manifest = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
    const license = fs.readdirSync(root).find((f) => /^(?:LICENSE|LICENCE)(?:[-.].*)?$/i.test(f))
    const text = license
      ? fs.readFileSync(path.join(root, license), 'utf8')
      : 'License: ' + manifest.license + ' (https://www.npmjs.com/package/' + name + ')'
    if (!license) console.warn('License identifier only for', name)
    notices.push(name + ' ' + manifest.version + '\n' + text)
  }
  fs.writeFileSync('build/third-party.txt', notices.join('\n\n---\n\n'))
}
