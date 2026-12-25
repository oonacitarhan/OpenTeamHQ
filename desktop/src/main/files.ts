import fs from 'node:fs'
import path from 'node:path'
import { createHash, randomUUID } from 'node:crypto'
import { parse } from 'csv-parse/sync'
import { stringify } from 'csv-stringify/sync'
import { optionalColumns, tables, type Row, type Table } from '../shared/model'

export function digest(value: string) {
  return createHash('sha256').update(value).digest('hex')
}
export class Conflict extends Error {
  constructor(file: string) {
    super(
      file +
        ' changed outside this window. Your changes have not overwritten it. Keep a copy of your edits and reload the folder.',
    )
  }
}

export function rootOf(root: string) {
  if (!root || !path.isAbsolute(root)) throw Error('Select a local folder.')
  const stat = fs.lstatSync(root)
  if (stat.isSymbolicLink() || !stat.isDirectory())
    throw Error('Choose the actual workspace folder, not a shortcut or linked directory.')
  return fs.realpathSync.native(root)
}
export function resolveInside(root: string, relative: string, createParents = false) {
  const parts = relative.split('/')
  if (parts.some((x) => !x || /[\\:\x00]/.test(x) || x === '.' || x === '..' || /[. ]$/.test(x)))
    throw Error('Invalid workspace path.')
  let target = root
  for (const [i, part] of parts.entries()) {
    target = path.join(target, part)
    const stat = fs.lstatSync(target, { throwIfNoEntry: false })
    if (stat?.isSymbolicLink())
      throw Error('OpenTeamHQ does not follow linked files or folders. Check ' + relative + '.')
    if (i < parts.length - 1) {
      if (stat && !stat.isDirectory()) throw Error('A file blocks the folder ' + part + '.')
      if (!stat && createParents) fs.mkdirSync(target, { mode: 0o700 })
    }
  }
  return target
}
export function read(root: string, file: string, max = 4 * 1024 * 1024) {
  const target = resolveInside(root, file)
  const stat = fs.lstatSync(target, { throwIfNoEntry: false })
  if (!stat) return null
  if (!stat.isFile() || stat.size > max) throw Error(file + ' is too large or is not a regular file.')
  const source = fs.readFileSync(target)
  try {
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(source)
  } catch {
    throw Error(file + ' must use UTF-8. Save a UTF-8 copy and try again.')
  }
}
export function revision(value: string | null) {
  return value === null ? '' : digest(value)
}
export function put(root: string, file: string, value: string, expected: string) {
  if (rootOf(root) !== root) throw Error('The workspace moved. Open the folder again.')
  if (Buffer.byteLength(value) > 4 * 1024 * 1024)
    throw Error('This item is over 4 MB. Start a new document or reduce its length.')
  const target = resolveInside(root, file, true)
  const lock = target + '.othq-lock'
  let fd
  try {
    fd = fs.openSync(lock, 'wx', 0o600)
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'EEXIST')
      throw Error('Another writer has locked ' + file + '. Retry after the save finishes.')
    throw e
  }
  const staging = target + '.' + randomUUID() + '.tmp'
  try {
    if (revision(read(root, file)) !== expected) throw new Conflict(file)
    fs.writeFileSync(staging, value, { encoding: 'utf8', flag: 'wx', mode: 0o600, flush: true })
    if (revision(read(root, file)) !== expected) throw new Conflict(file)
    fs.renameSync(staging, target)
    if (read(root, file) !== value) throw new Conflict(file)
    return digest(value)
  } finally {
    fs.closeSync(fd)
    fs.unlinkSync(lock)
    if (fs.existsSync(staging)) fs.unlinkSync(staging)
  }
}
export function remove(root: string, file: string) {
  if (rootOf(root) !== root) throw Error('The workspace moved. Open the folder again.')
  fs.rmSync(resolveInside(root, file), { force: true })
}
export function filenames(root: string, dir: string) {
  const target = resolveInside(root, dir)
  if (!fs.existsSync(target)) return []
  return fs
    .readdirSync(target, { withFileTypes: true })
    .filter((v) => v.isFile())
    .map((v) => v.name)
}

export function csvTable(t: Table, input: string | null, allowClashes = false) {
  const spec = tables[t]
  const required = spec.columns.split(',')
  if (input === null || !input.trim()) return { columns: required, rows: [] as Row[] }
  let cells: string[][]
  try {
    cells = parse(input, {
      bom: true,
      skip_empty_lines: true,
      max_record_size: 256000,
      relax_column_count: false,
    })
  } catch {
    throw Error('Check the quotes and column counts in ' + spec.file + '. No data was changed.')
  }
  const cols = cells.shift() || []
  if (
    new Set(cols).size !== cols.length ||
    cols.some((x) => !x || ['__proto__', 'prototype', 'constructor'].includes(x)) ||
    required.some((x) => !cols.includes(x))
  )
    throw Error(
      spec.file +
        ' is missing required columns or has duplicate column names. Compare the header with the OpenTeamHQ template.',
    )
  const ids = new Set<string>()
  const rows = cells.map((c) => {
    const row = Object.fromEntries(cols.map((name, i) => [name, c[i]]))
    const key = row[spec.key]
    if (!allowClashes && (!key?.trim() || ids.has(key)))
      throw Error('Missing or duplicate ' + spec.key + ' in ' + spec.file + '.')
    ids.add(key)
    return row
  })
  return { columns: cols, rows }
}
// Both sides of a git merge, without its markers. Null when the markers do not pair up.
function withoutMarkers(input: string) {
  let side: 'ours' | 'base' | 'theirs' | null = null
  const kept: string[] = []
  for (const line of input.split('\n')) {
    if (/^<{7}(?:\s|$)/.test(line)) {
      if (side) return null
      side = 'ours'
    } else if (side === 'ours' && /^\|{7}(?:\s|$)/.test(line)) side = 'base'
    else if (side && side !== 'theirs' && /^={7}\r?$/.test(line)) side = 'theirs'
    else if (/^>{7}(?:\s|$)/.test(line)) {
      if (side !== 'theirs') return null
      side = null
    } else if (side !== 'base') kept.push(line)
  }
  return side ? null : kept.join('\n')
}
/** Reads a table that csvTable refuses, or returns null when the rows cannot be told apart. */
export function csvMerged(t: Table, input: string) {
  const text = withoutMarkers(input)
  if (text === null) return null
  let parsed: ReturnType<typeof csvTable>
  try {
    parsed = csvTable(t, text, true)
  } catch {
    return null
  }
  // The same row on both sides of a merge is one row.
  const rows = Array.from(new Map(parsed.rows.map((r) => [JSON.stringify(r), r])).values())
  const key = tables[t].key
  const groups = new Map<string, number[]>()
  rows.forEach((r, i) => {
    const id = r[key].trim()
    // Rows without an ID are separate problems, not copies of each other.
    const name = id || '#' + i
    groups.set(name, [...(groups.get(name) ?? []), i])
  })
  const clashes = Array.from(groups.values()).filter((g) => g.length > 1 || !rows[g[0]][key].trim())
  return { columns: parsed.columns, rows, clashes, text }
}
export function csvText(t: Table, rows: Row[], previous: string | null = null, allowClashes = false) {
  const cols = [...csvTable(t, previous, allowClashes).columns]
  for (const c of optionalColumns(t)) if (!cols.includes(c) && rows.some((r) => r[c])) cols.push(c)
  return stringify(rows, {
    columns: cols,
    header: true,
    bom: previous?.startsWith('\uFEFF') ?? false,
    record_delimiter: previous?.includes('\r\n') ? '\r\n' : '\n',
  })
}
export function isTemplate(t: Table, row: Row) {
  return (
    (t === 'sponsors' &&
      row.sponsor_id === 'SP-001' &&
      row.organization === 'Example Local Machining Co' &&
      row.notes.startsWith('Strict stage values:')) ||
    (t === 'events' &&
      row.event_id === 'OUT-001' &&
      row.title === 'Example Local STEM Demo' &&
      row.verification_notes.startsWith('first_category must use')) ||
    (t === 'grants' &&
      row.grant_id === 'GR-001' &&
      row.grant_name === 'Example STEM Robotics Grant' &&
      row.source_url === 'https://example.org/grants') ||
    (t === 'ledger' &&
      row.entry_id === 'IL-001' &&
      row.verification_ref === 'EXAMPLE-ROW-DELETE-OR-REPLACE')
  )
}
