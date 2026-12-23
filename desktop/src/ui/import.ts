import { t as uiText } from './i18n'
import type { AttachmentData } from '../shared/bridge'
import type { Content } from '../shared/model'
import { unzipSync } from 'fflate'
function plain(html: string) {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  doc.querySelectorAll('script,style,head,link,img,iframe,object').forEach((e) => e.remove())
  doc.querySelectorAll('br,p,li,div').forEach((n) => n.after(doc.createTextNode('\n')))
  return doc.body.textContent?.trim() ?? ''
}
function docx(data: Uint8Array) {
  let seen = false
  const entries = unzipSync(data, {
    filter: (entry) => {
      if (entry.name !== 'word/document.xml') return false
      if (seen || entry.originalSize > 8 * 1024 * 1024)
        throw Error(uiText('Choose a smaller Word document.'))
      seen = true
      return true
    },
  })
  if (!entries['word/document.xml']) throw Error(uiText('This is not a supported Word document.'))
  const xml = new TextDecoder().decode(entries['word/document.xml'])
  if (/<!DOCTYPE|<!ENTITY/i.test(xml))
    throw Error(uiText('The document contains unsupported XML instructions.'))
  const doc = new DOMParser().parseFromString(xml, 'application/xml')
  const parts = Array.from(doc.getElementsByTagNameNS('*', 'p'))
  return parts
    .map((p) =>
      Array.from(p.getElementsByTagNameNS('*', 't'))
        .map((t) => t.textContent)
        .join(''),
    )
    .join('\n\n')
}
async function pdf(data: Uint8Array) {
  const js = await import('pdfjs-dist')
  js.GlobalWorkerOptions.workerSrc = 'othq://desk/pdf.worker.mjs'
  const task = js.getDocument({
    data,
    disableFontFace: true,
    useWasm: false,
    isOffscreenCanvasSupported: false,
    standardFontDataUrl: 'othq://desk/standard_fonts/',
    cMapUrl: 'othq://desk/cmaps/',
    cMapPacked: true,
  })
  try {
    const doc = await task.promise
    if (doc.numPages > 60) throw Error(uiText('Choose a PDF with at most 60 pages.'))
    const pages: string[] = []
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i)
      const text = await page.getTextContent()
      const lines: string[] = []
      let line = ''
      for (const item of text.items) {
        if (!('str' in item)) continue
        line += item.str
        if (item.hasEOL) {
          lines.push(line.trimEnd())
          line = ''
        }
      }
      lines.push(line)
      pages.push(lines.join('\n').trim())
      if (pages.join('').length > 50000) break
      page.cleanup()
    }
    return pages.join('\n\n').trim()
  } finally {
    await task.destroy()
  }
}
export async function importCopy({ name, data }: AttachmentData): Promise<Partial<Content>> {
  if (data.length > 16 * 1024 * 1024) throw Error(uiText('Choose a document up to 16 MB.'))
  const ext = name.split('.').pop()?.toLowerCase()
  const title = name.replace(/\.\w+$/, '').slice(0, 150)
  let body = '',
    fields: Partial<Content> = {}
  if (ext === 'docx') body = docx(data)
  else if (ext === 'pdf') body = await pdf(data)
  else if (ext === 'eml') {
    const { default: PostalMime } = await import('postal-mime')
    const mail = await PostalMime.parse(data)
    body = mail.text || plain(mail.html || '')
    fields = {
      subject: mail.subject?.replace(/[\r\n]/g, ' ').slice(0, 500) || '',
      attachments: mail.attachments
        .map((a) => a.filename)
        .filter((a): a is string => !!a)
        .slice(0, 30),
    }
  } else if (ext === 'md' || ext === 'txt') body = new TextDecoder('utf-8', { fatal: true }).decode(data)
  else throw Error(uiText('Choose TXT, Markdown, EML, DOCX or PDF.'))
  if (!body.trim())
    throw Error(uiText('No readable text found. For scanned pages, paste the text instead.'))
  if (body.length > 50000) throw Error(uiText('Choose a shorter excerpt, up to 50,000 characters.'))
  return { title, body: body.replace(/\r\n?/g, '\n').replace(/\0/g, ''), ...fields }
}
