import fs from 'node:fs'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { parse as yaml } from 'yaml'
import {
  normalizeConfig,
  renderAgentsMd,
  stringifyTeamHqYaml,
  renderAdaptersMd,
} from '../../../scripts/compiler.mjs'
import {
  day,
  draftSchema,
  notes,
  tables,
  stamp,
  snapshot,
  linkedVersions,
  notApplicableSchema,
  optionalColumns,
  type NotApplicable,
  noContact,
  type Draft,
  type Row,
  type Table,
  type Team,
  type Note,
  type Workspace,
} from '../shared/model'
import { assertValidRow, emptyRow, fundingRow, normal } from '../shared/records'
import { findPhone } from '../shared/phone'
import { onHold, review, blockers } from '../shared/review'
import { forTeam, teamCopy, type TeamCopy } from '../shared/exchange'
import {
  Conflict,
  csvMerged,
  csvTable,
  csvText,
  digest,
  filenames,
  isTemplate,
  put,
  read,
  remove,
  revision,
  rootOf,
} from './files'
import { examples } from './sample'

const draftDir = 'raw/private/openteamhq/drafts'
const gapDir = 'knowledge/impact/not-applicable'
const teamDir = 'knowledge/comms/shared-drafts'
const backupDir = 'raw/private/openteamhq/backups'
const sourceDir = 'knowledge/comms/drafts'
const tableNames = Object.keys(tables) as Table[]
const noteNames = Object.keys(notes) as Note[]
const relative = (file: string) => 'knowledge/' + file
const draftFile = (id: string) => draftDir + '/' + id + '.json'
const gapFile = (key: string) => gapDir + '/' + digest(key).slice(0, 40) + '.json'
const teamFile = (id: string) => teamDir + '/' + id + '.json'
const optional = new Set(tableNames.flatMap(optionalColumns))
// A new, empty optional column must not make every earlier check look out of date.
const rowVersion = (row: Row) =>
  digest(
    JSON.stringify(
      Object.entries(row)
        .filter(([c, value]) => value || !optional.has(c))
        .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)),
    ),
  )
const contentVersion = (d: Draft) => digest(JSON.stringify(snapshot(d)))
function checkReview(d: Draft, w: Workspace) {
  if (d.historyChecked && d.sponsorId && d.contactVersion !== w.rowVersions.sponsors[d.sponsorId])
    d.historyChecked = false
  if (
    d.state === 'reviewed' &&
    (!d.reviewedBy.trim() ||
      !d.checkedAt ||
      d.checkedSources !== linkedVersions(d, w) ||
      d.checkedContent !== contentVersion(d) ||
      blockers(d, w).length ||
      review(d, w).open.some((c) => c.severity === 'blocker'))
  ) {
    d.state = 'review'
    d.reviewedBy = ''
    d.checkedAt = ''
    d.checkedContent = ''
    d.checkedSources = ''
    d.outdated = true
  }
  return d
}

function blankNotes(t: Team): Record<Note, string> {
  if (t.language === 'tr')
    return {
      brief:
        '# İnceleme notları\n\nÖğrencilerin kendi anlatımını koruyun. Tarihleri belirtin, tek ve açık bir talep yazın. Her sayının kaynağını gösterin. Paylaşmadan önce sorumluyu, izinleri ve verilen sözleri kontrol edin.\n',
      profile:
        '# ' +
        t.name +
        '\n\nFRC Takımı ' +
        t.number +
        '\n' +
        t.location +
        '\n\n## Doğrulanmış sezon bilgileri\n\n## Takımın hikâyesi\n\n## Kurumsal kimlik ve bağlantılar\n',
      tiers:
        '# Onaylanmış sponsor hakları\n\nHer sponsorluk seviyesi için onaylanan hakları ve koşulları buraya yazın. Taahhütleri bir mentorla kontrol edin.\n',
      matrix:
        '# Impact kanıtları\n\nKaynakları ve sayıları buraya kaydedin. Öğrenci adlarını yazmayın.\n\n| No | Sezon | Etkinlik | Sayı | Kaynak |\n| --- | --- | --- | --- | --- |\n',
      loops: '# Açık işler\n\n## Mentor incelemesi bekleyen işler\n\n## Devam eden görevler\n',
      roles: '# Takım görevleri\n\n## PR\n\n## Mentorlar\n',
    }
  return {
    brief:
      '# Review brief\n\nWrite in the students’ voice. Use dates, one clear request and evidence for every number. Check ownership, permission and promises before sharing.\n',
    profile:
      '# ' +
      t.name +
      '\n\nFRC Team ' +
      t.number +
      '\n' +
      t.location +
      '\n\n## Verified season facts\n\n## Team story\n\n## Brand and links\n',
    tiers:
      '# Approved sponsor benefits\n\nRecord confirmed benefits and conditions for each tier here. Check each commitment with a mentor.\n',
    matrix:
      '# Impact evidence\n\nKeep proof references and counts here. Avoid student names.\n\n| ID | Season | Activity | Count | Source |\n| --- | --- | --- | --- | --- |\n',
    loops: '# Open loops\n\n## Pending mentor reviews\n\n## Active tasks\n',
    roles: '# Team roles\n\n## PR\n\n## Mentors\n',
  }
}
export function initialize(root: string, team: Team, templates: string, demo = false) {
  // Only ever initialize a brand-new child directory.
  fs.mkdirSync(root, { mode: 0o700 })
  const folder = rootOf(root)
  const write = (file: string, data: string) => put(folder, file, data, '')
  const config = normalizeConfig({
    team: {
      ...team,
      ops_language: team.language,
      team_language: team.language,
      shared_workstation_attribution: !demo,
    },
    ai: { harnesses: ['codex', 'web-chat', 'antigravity'] },
    packs: {
      core: true,
      'pr-sponsors': true,
      'impact-outreach': true,
      'cad-mechanical': false,
      'inventory-procurement': false,
      'strategy-scouting': false,
      'software-controls': false,
    },
    addons: { 'equipment-catalog': false, 'sponsor-a-part': false },
    impact_reminders: false,
  })
  const sample = demo ? examples(team.language) : null
  const defaults = sample?.notes ?? blankNotes(team)
  write('.gitignore', 'knowledge/private/\nraw/private/\n*.eml\n.env*\n*.' + 'othq-lock\n*.tmp\n')
  write('AGENTS.md', renderAgentsMd(config))
  write('.agents/adapters.md', renderAdaptersMd(config))
  const assets = JSON.parse(fs.readFileSync(templates, 'utf8')) as Record<string, string>
  for (const [file, data] of Object.entries(assets)) write(file, data)
  for (const name of noteNames) write(relative(notes[name].file), defaults[name])
  for (const t of tableNames) write(relative(tables[t].file), csvText(t, sample?.data[t] ?? []))
  write(
    'knowledge/INDEX.md',
    '# ' +
      team.name +
      '\n\n' +
      [...noteNames.map((n) => notes[n].file), ...tableNames.map((n) => tables[n].file)]
        .map((f) => '- [' + f + '](' + f + ')')
        .join('\n') +
      '\n',
  )
  write(
    'README.md',
    '# ' +
      team.name +
      (team.language === 'tr'
        ? '\n\nBu klasörü OpenTeamHQ Desktop ile açın. Erişimi takımla sınırlayın. PR kayıtları knowledge/ klasöründe, inceleme geçmişi ve yazışma taslakları raw/private/ klasöründedir. Git’in yok saydığı dosyaları klasör eşitleme hizmetleri de kopyalayabilir.\n'
        : '\n\nOpen this folder with OpenTeamHQ Desktop. Keep it private. The PR records are in knowledge/. Review history and contact drafts stay in raw/private/. A folder sync service can copy those files even when Git ignores them.\n'),
  )
  if (sample)
    for (const d of sample.drafts) {
      if (d.historyChecked && d.sponsorId)
        d.contactVersion = rowVersion(sample.data.sponsors.find((s) => s.sponsor_id === d.sponsorId)!)
      write(draftFile(d.id), serialize(d))
    }
  write(
    'team-hq.yaml',
    stringifyTeamHqYaml(config).replace(
      '# Edit this file or run `npm run setup`, then run `npm run build`.',
      '# Created with OpenTeamHQ Desktop.',
    ),
  )
  return folder
}
function serialize(d: Draft) {
  return JSON.stringify({ ...d, revision: '' }, null, 2) + '\n'
}

export class Project {
  readonly key = randomUUID()
  readonly root: string
  constructor(
    folder: string,
    readonly demo = false,
  ) {
    this.root = rootOf(folder)
  }
  check(key: string) {
    if (key !== this.key || rootOf(this.root) !== this.root)
      throw Error('The workspace changed. Reopen your folder before continuing.')
  }
  load(skipDrafts = false): Workspace {
    this.check(this.key)
    const raw = read(this.root, 'team-hq.yaml', 128000)
    if (!raw) throw Error('Choose the folder containing team-hq.yaml, or create a new team folder.')
    let manifest
    try {
      manifest = yaml(raw, { maxAliasCount: 0, version: '1.2', uniqueKeys: true })
    } catch {
      throw Error('Could not read team-hq.yaml. Check its indentation and team settings.')
    }
    const t = manifest?.team
    if (!t || !/^\d{1,6}$/.test(String(t.number)) || typeof t.name !== 'string')
      throw Error('A team number and name are required in team-hq.yaml.')
    const team = {
      number: String(t.number),
      name: t.name,
      location: String(t.location || ''),
      language: String(t.team_language || 'en'),
    }
    const warnings: string[] = []
    const broken: Workspace['broken'] = {}
    const data = {} as Workspace['data']
    const rowVersions = {} as Workspace['rowVersions']
    const texts = {} as Workspace['notes']
    const revisions = {} as Workspace['revisions']
    for (const n of tableNames) {
      const value = read(this.root, relative(tables[n].file))
      let rows: Row[]
      try {
        rows = csvTable(n, value).rows
      } catch (e) {
        // One damaged table must not lock the whole folder.
        const merged = csvMerged(n, value!)
        const clashing = new Set(merged?.clashes.flat())
        rows = merged?.rows.filter((_, i) => !clashing.has(i)) ?? []
        broken[n] = {
          message: (e as Error).message,
          clashes:
            merged && merged.clashes.map((g) => g.map((index) => ({ index, row: merged.rows[index] }))),
        }
      }
      data[n] = rows.filter((r) => !isTemplate(n, r))
      rowVersions[n] = Object.fromEntries(data[n].map((row) => [row[tables[n].key], rowVersion(row)]))
      if (rows.length !== data[n].length)
        warnings.push(tables[n].label + ' hides a repository example row. It remains in the CSV.')
      revisions[n] = revision(value)
    }
    for (const n of noteNames) {
      const value = read(this.root, relative(notes[n].file))
      texts[n] = value?.replace(/^\uFEFF/, '') ?? ''
      revisions[n] = revision(value)
    }
    const drafts: Draft[] = []
    for (const file of skipDrafts ? [] : filenames(this.root, draftDir)) {
      if (!/^[a-z0-9][a-z0-9_-]{0,79}\.json$/i.test(file)) continue
      try {
        const content = read(this.root, draftDir + '/' + file)!
        const d = draftSchema.parse(JSON.parse(content))
        if (d.id + '.json' !== file) throw Error('Filename does not match draft ID.')
        drafts.push({ ...d, revision: revision(content) })
      } catch {
        warnings.push('Could not load ' + file + '. The original file has been left untouched.')
      }
    }
    const notApplicable: NotApplicable[] = []
    for (const file of skipDrafts ? [] : filenames(this.root, gapDir)) {
      if (!/^[a-f0-9]{40}\.json$/.test(file)) continue
      try {
        const x = notApplicableSchema.parse(JSON.parse(read(this.root, gapDir + '/' + file)!))
        if (gapFile(x.key) !== gapDir + '/' + file) throw Error('Filename does not match.')
        if (x.reason) notApplicable.push(x)
      } catch {
        warnings.push('Could not load ' + file + '. The original file has been left untouched.')
      }
    }
    const teamCopies: TeamCopy[] = []
    const sharedIds: string[] = []
    for (const file of skipDrafts ? [] : filenames(this.root, teamDir)) {
      if (!file.endsWith('.json')) continue
      sharedIds.push(file.slice(0, -5))
      try {
        const copy = teamCopy.parse(JSON.parse(read(this.root, teamDir + '/' + file)!))
        if (copy.id + '.json' !== file) throw Error('Filename does not match draft ID.')
        teamCopies.push(copy)
      } catch {
        warnings.push('Could not load ' + file + '. The original file has been left untouched.')
      }
    }
    teamCopies.sort((a, b) => b.sharedAt.localeCompare(a.sharedAt))
    drafts.sort((a, b) => b.updated.localeCompare(a.updated))
    const imports = skipDrafts
      ? []
      : filenames(this.root, sourceDir).filter((f) => /\.(?:md|txt)$/i.test(f))
    const workspace = {
      key: this.key,
      folder: this.root,
      demo: this.demo,
      team,
      shared: t.shared_workstation_attribution !== false,
      data,
      notes: texts,
      revisions,
      rowVersions,
      notApplicable,
      drafts,
      teamCopies,
      sharedIds,
      warnings,
      broken,
      imports,
    }
    for (const d of drafts) checkReview(d, workspace)
    return workspace
  }
  importText(file: string) {
    if (!this.load().imports.includes(file)) throw Error('Select an existing draft from this folder.')
    return read(this.root, sourceDir + '/' + file, 50000) ?? ''
  }
  saveDraft(draft: Draft) {
    const d = draftSchema.parse(draft)
    const file = draftFile(d.id)
    const before = read(this.root, file)
    if (revision(before) !== d.revision) throw new Conflict(file)
    // Autosave checks live records without rereading every other draft and history.
    const workspace = this.load(true)
    if (onHold(d, workspace)) {
      if (!before || JSON.parse(before).body !== d.body)
        throw Error('The sponsor has a contact hold. No new wording was saved.')
    }
    if (before) {
      const old = draftSchema.parse(JSON.parse(before))
      if (onHold(old, workspace) && old.sponsorId !== d.sponsorId)
        throw Error('You cannot relink a draft with a contact hold.')
    }
    if (d.kind === 'sponsor' && !d.sponsorId)
      throw Error('Link a sponsor before saving an outreach draft.')
    if (
      d.sponsorId &&
      d.historyChecked &&
      d.contactVersion !== workspace.rowVersions.sponsors[d.sponsorId]
    )
      throw Error('The conversation record changed. Reload it and check the latest exchange again.')
    if (d.state === 'reviewed') {
      if (!d.checkedContent) d.checkedContent = contentVersion(d)
      if (checkReview(d, workspace).outdated)
        throw Error(
          'The draft or its sources have changed. Review the current copy before recording a check.',
        )
    } else {
      d.checkedContent = ''
      d.checkedSources = ''
    }
    this.privateRules()
    d.updated = stamp()
    d.revision = put(this.root, file, serialize(d), d.revision)
    return { revision: d.revision, updated: d.updated }
  }
  shareDraft(id: string, share: boolean, expected: string) {
    const w = this.load()
    const d = w.drafts.find((x) => x.id === id)
    const file = teamFile(id)
    // Withdrawing a copy always works, also during a contact hold.
    if (share) {
      if (!d || d.revision !== expected)
        throw Error('The draft changed. Reload the folder and check it before sharing.')
      if (onHold(d, w)) throw Error('Contact is on hold.')
      put(this.root, file, JSON.stringify(forTeam(d), null, 2) + '\n', revision(read(this.root, file)))
    } else remove(this.root, file)
    return this.load()
  }
  private privateRules() {
    const rules = 'raw/private/.gitignore'
    if (read(this.root, rules) === null) put(this.root, rules, '*\n', '')
  }
  saveRow(table: Table, row: Row, existingId: string, expected: string) {
    const spec = tables[table]
    const file = relative(spec.file)
    const source = read(this.root, file)
    if (revision(source) !== expected) throw new Conflict(file)
    const { rows } = csvTable(table, source)
    const index = existingId ? rows.findIndex((r) => r[spec.key] === existingId) : -1
    const existing = rows[index]
    if (existingId && (!existing || isTemplate(table, existing)))
      throw Error('This record has moved. Reload the workspace.')
    const fresh = emptyRow(table, rows)
    const update: Row = { ...existing }
    for (const c of spec.columns.split(',')) update[c] = row[c] ?? ''
    for (const c of optionalColumns(table)) if (row[c] !== undefined) update[c] = row[c]
    if (table === 'sponsors' && update.stage === 'declined' && update.decline_type === 'never')
      update.do_not_contact = 'true'
    update[spec.key] = existingId || fresh[spec.key]
    if (
      table === 'events' &&
      !existingId &&
      rows.some((r) => isTemplate(table, r) && r.evidence_id === update.evidence_id)
    )
      update.evidence_id = fresh.evidence_id
    if (table === 'ledger' && update.currency !== 'USD' && update.fx_date && !update.fx_rate_to_usd)
      throw Error('Add a rate for this date or leave both fields blank.')
    if (table === 'handover' && existing?.person && update.person && update.person !== existing.person) {
      update.handed_over_from = existing.person
      update.handover_date = day()
      // The leaving season belonged to the previous person.
      if (update.leaving_season === existing.leaving_season) update.leaving_season = ''
      if (normal(update.backup) === normal(update.person)) update.backup = ''
    }
    const saved = table === 'ledger' ? fundingRow(update) : update
    assertValidRow(table, saved, rows, existing)
    if (existing) rows[index] = saved
    else rows.push(saved)
    const next = csvText(table, rows, source)
    put(this.root, file, next, expected)
    return this.load()
  }
  /** Shared with the team, one file for each gap. A blank reason puts the gap back. */
  setAside(value: NotApplicable) {
    const x = notApplicableSchema.parse(value)
    if (findPhone(x.reason) || /\S+@\S+\.\S+/.test(x.reason))
      throw Error('Remove phone numbers and email addresses from the reason.')
    const file = gapFile(x.key)
    put(this.root, file, JSON.stringify(x, null, 2) + '\n', revision(read(this.root, file)))
    return this.load()
  }
  /** Rebuilds a table after a merge. `keep` lists the clashing rows to keep; extra ones get a new ID. */
  repairTable(table: Table, keep: number[], expected: string) {
    const spec = tables[table]
    const file = relative(spec.file)
    const source = read(this.root, file)
    if (source === null || revision(source) !== expected) throw new Conflict(file)
    const merged = csvMerged(table, source)
    if (!merged) throw Error('Open this file in a text editor or restore an earlier version.')
    const { rows, clashes } = merged
    const kept = new Set(keep)
    if (clashes.some((g) => !g.some((i) => kept.has(i))))
      throw Error('Keep at least one version of every record.')
    // A repair must not lift a contact hold: the held row stays and keeps the ID drafts point to.
    const held = (i: number) => table === 'sponsors' && noContact(rows[i])
    if (clashes.flat().some((i) => held(i) && !kept.has(i)))
      throw Error('Keep every sponsor that must not be contacted.')
    // Two versions of one organization: the open one would get a new ID and escape the hold.
    const name = (i: number) => normal(rows[i].organization)
    if (
      clashes.some((g) =>
        g.some((i) => kept.has(i) && !held(i) && g.some((j) => held(j) && name(i) === name(j))),
      )
    )
      throw Error('These rows are the same sponsor. Keep only the version that must not be contacted.')
    const clashing = new Set(clashes.flat())
    const next = rows.filter((_, i) => !clashing.has(i))
    for (const group of clashes)
      for (const [n, i] of group
        .filter((i) => kept.has(i))
        .sort((a, b) => +held(b) - +held(a))
        .entries()) {
        const row = { ...rows[i] }
        if (n || !row[spec.key].trim()) {
          const fresh = emptyRow(table, [...rows, ...next])
          row[spec.key] = fresh[spec.key]
          if (table === 'events' && next.some((r) => r.evidence_id === row.evidence_id))
            row.evidence_id = fresh.evidence_id
        }
        next.push(row)
      }
    next.sort((a, b) => a[spec.key].localeCompare(b[spec.key], 'en', { numeric: true }))
    this.privateRules()
    put(this.root, backupDir + '/' + stamp().replace(/[:.]/g, '-') + '-' + table + '.csv', source, '')
    put(this.root, file, csvText(table, next, merged.text, true), expected)
    return this.load()
  }
  saveNote(n: Note, value: string, expected: string) {
    const file = relative(notes[n].file)
    const before = read(this.root, file)
    if (revision(before) !== expected) throw new Conflict(file)
    const text =
      (before?.startsWith('\uFEFF') ? '\uFEFF' : '') +
      value.replace(/\r?\n/g, before?.includes('\r\n') ? '\r\n' : '\n')
    put(this.root, file, text, expected)
    return this.load()
  }
}
export const sampleTeam: Team = {
  number: '0000',
  name: 'Northstar Robotics',
  location: 'Sample workspace',
  language: 'en',
}
export const sampleTeamTr: Team = {
  number: '0000',
  name: 'Kuzey Işığı Robotik',
  location: 'Örnek çalışma alanı',
  language: 'tr',
}
export function newFolder(parent: string, t: Team, templates: string) {
  const folder = path.join(rootOf(parent), 'OpenTeamHQ-' + t.number)
  if (fs.existsSync(folder))
    throw Error('OpenTeamHQ-' + t.number + ' already exists here. Open it or choose another location.')
  return initialize(folder, t, templates)
}
export function backupName(t: Team) {
  return 'Team-' + t.number + '-PR-' + day()
}
