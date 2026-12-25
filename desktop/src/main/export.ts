import fs from 'node:fs'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { strToU8, zipSync, type Zippable } from 'fflate'
import { BrowserWindow, dialog } from 'electron'
import { buildEmlDraft } from '../../../adapters/email/make-eml-draft.mjs'
import { notes, tables, type Draft, type Workspace } from '../shared/model'
import { handoverGuide } from '../shared/handover'
import { handoff, evidenceReport } from '../shared/handoff'
import { blockers, onHold, review } from '../shared/review'
import type { Format } from '../shared/bridge'
import { read } from './files'
import { backupName } from './workspace'
import { calendar } from './calendar'
import { forReview, type FeedbackFile } from '../shared/exchange'

export const printable = new Map<string, string>()
const suffix = {
  markdown: 'md',
  text: 'txt',
  email: 'eml',
  pdf: 'pdf',
  evidence: 'md',
  backup: 'zip',
  review: 'othq',
  feedback: 'othq',
  calendar: 'ics',
  handover: 'md',
}
const escapeHTML = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
function rowsToHTML(text: string) {
  return text
    .split('\n')
    .map((line) => {
      const tag = line.startsWith('## ') ? 'h2' : line.startsWith('# ') ? 'h1' : 'div'
      return '<' + tag + '>' + escapeHTML(line.replace(/^#{1,2} /, '')) + '</' + tag + '>'
    })
    .join('')
}
async function pdf(content: string) {
  const route = '/print/' + randomUUID()
  const page = new BrowserWindow({
    show: false,
    webPreferences: {
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: true,
      devTools: false,
    },
  })
  page.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  try {
    printable.set(
      route,
      '<!doctype html><html lang="en"><meta charset="utf-8"><link href="/print.css" rel="stylesheet"><body><header>OpenTeamHQ &nbsp; / &nbsp; PR review</header>' +
        rowsToHTML(content) +
        '</body></html>',
    )
    await page.loadURL('othq://desk' + route)
    await page.webContents.executeJavaScript('document.fonts.ready.then(()=>true)')
    return await page.webContents.printToPDF({
      printBackground: true,
      pageSize: 'A4',
      preferCSSPageSize: true,
    })
  } finally {
    printable.delete(route)
    page.destroy()
  }
}
function archive(w: Workspace) {
  const fileMap: Zippable = {}
  let total = 0
  const files = [
    'team-hq.yaml',
    'AGENTS.md',
    '.gitignore',
    'knowledge/INDEX.md',
    'raw/private/.gitignore',
    ...Object.values(tables).map((t) => 'knowledge/' + t.file),
    ...Object.values(notes).map((n) => 'knowledge/' + n.file),
    ...w.drafts.map((d) => 'raw/private/openteamhq/drafts/' + d.id + '.json'),
  ]
  for (const f of files) {
    const text = read(w.folder, f)
    if (text !== null) {
      const bytes = strToU8(text)
      total += bytes.length
      if (total > 64000000)
        throw Error('This snapshot is over 64 MB. Back up the private folder on disk instead.')
      fileMap[f] = bytes
    }
  }
  return zipSync(fileMap, { level: 3 })
}
function exportContent(w: Workspace, format: Format, d: Draft | null, language: 'en' | 'tr') {
  if (format === 'backup') return archive(w)
  if (format === 'calendar') return calendar(w)
  if (format === 'evidence') return evidenceReport(w)
  if (format === 'handover') return handoverGuide(w, language)
  if (!d) throw Error('Open a draft to export it.')
  if (onHold(d, w)) throw Error('Contact is on hold. Export is locked.')
  if (format === 'review') return JSON.stringify(forReview(d), null, 2)
  if (format === 'pdf') return pdf(handoff(d, w))
  if (format === 'markdown') return handoff(d, w)
  if (format === 'text') return d.body
  if (format !== 'email' || d.kind !== 'sponsor') throw Error('Choose a sponsor email.')
  if (
    blockers(d, w).length ||
    review(d, w).open.some((c) => c.severity === 'blocker') ||
    d.state !== 'reviewed'
  )
    throw Error('Complete the handoff checks and record a human review before creating an email draft.')
  return buildEmlDraft({
    to: d.to.replaceAll(';', ','),
    cc: d.cc.replaceAll(';', ','),
    from: d.from,
    subject: d.subject,
    body: d.body,
  })
}
export async function exportFile(
  win: BrowserWindow,
  readFresh: () => Workspace,
  format: Format,
  draft: Draft | null,
  feedback?: FeedbackFile,
  language: 'en' | 'tr' = 'en',
) {
  const w = readFresh()
  const ext = suffix[format]
  const base = feedback
    ? 'Feedback - ' + feedback.title
    : format === 'review'
      ? 'Review - ' + draft?.title
      : ['calendar', 'backup', 'evidence', 'handover'].includes(format)
        ? backupName(w.team)
        : draft?.title || 'Draft'
  const name =
    base
      .replace(/[^\p{L}\p{N} ._-]/gu, '')
      .replace(/[. ]+$/, '')
      .slice(0, 100) || 'PR'
  const save = await dialog.showSaveDialog(win, {
    title:
      language === 'tr'
        ? format === 'backup'
          ? 'Özel PR yedeğini kaydet'
          : 'Yerel kopyayı kaydet'
        : format === 'backup'
          ? 'Save private PR snapshot'
          : 'Save a local copy',
    defaultPath: name + '.' + ext,
    filters: [{ name: ext.toUpperCase(), extensions: [ext] }],
  })
  if (save.canceled || !save.filePath) return null
  const target = save.filePath
  if (path.extname(target).toLowerCase() !== '.' + ext)
    throw Error('Use the .' + ext + ' file extension.')
  if (fs.lstatSync(target, { throwIfNoEntry: false })?.isSymbolicLink())
    throw Error('Choose a regular file for this export.')
  const relative = path.relative(
    w.folder,
    path.join(fs.realpathSync.native(path.dirname(target)), path.basename(target)),
  )
  if (
    /^(?:knowledge|\.git|\.agents)(?:[\\/]|$)/i.test(relative) ||
    /^(?:AGENTS|README)\.md$/i.test(relative)
  )
    throw Error('Export outside the workspace records. Choose Documents or a separate export folder.')
  const fresh = readFresh()
  const saved = fresh.drafts.find((x) => x.id === draft?.id)
  if (draft && (!saved || draft.revision !== saved.revision))
    throw Error('The draft changed. Reload it before exporting.')
  const related = feedback && fresh.drafts.find((d) => d.id === feedback.id)
  if (related && onHold(related, fresh)) throw Error('Contact is on hold. File reviews are locked.')
  const bytes = feedback
    ? JSON.stringify(feedback, null, 2)
    : await exportContent(fresh, format, saved ?? null, language)
  fs.writeFileSync(target, bytes, { mode: 0o600, flush: true })
  return path.basename(target)
}
