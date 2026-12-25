import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { spawnSync } from 'node:child_process'
import {
  mkdtempSync,
  readdirSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  symlinkSync,
  rmSync,
} from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { examples } from '../src/main/sample'
import { initialize, Project, sampleTeam, sampleTeamTr } from '../src/main/workspace'
import { csvTable, csvText } from '../src/main/files'
import {
  day,
  newDraft,
  tables,
  linkedVersions,
  stamp,
  type Table,
  type Workspace,
  isHeld,
  noContact,
  type Row,
} from '../src/shared/model'
import { findGaps } from '../src/shared/gaps'
import { calendar } from '../src/main/calendar'
import { handoverGuide, handoverMap } from '../src/shared/handover'
import { upcoming } from '../src/shared/handoff'
import { applyEdit, onHold, review, contactError } from '../src/shared/review'
import { uncheckedNumbers } from '../src/shared/claims'
import { applyEdit, localReview, review, contactError } from '../src/shared/review'
import { assertValidRow, emptyRow, fundingTotals } from '../src/shared/records'

const temps = new Set<string>()
const temp = () => {
  const folder = mkdtempSync(path.join(os.tmpdir(), 'othq-test-'))
  temps.add(folder)
  return folder
}
test.after(() => {
  for (const dir of temps) {
    if (path.dirname(dir) === os.tmpdir() && path.basename(dir).startsWith('othq-test-'))
      rmSync(dir, { recursive: true, force: true, maxRetries: 5 })
  }
})
function project(demo = true) {
  const dir = temp()
  const assets = path.join(dir, 'assets.json')
  writeFileSync(assets, '{}')
  const folder = initialize(
    path.join(dir, 'Öğrenci HQ'),
    demo ? sampleTeam : { number: '4191', name: 'Örnek Takım', language: 'tr', location: 'Türkiye' },
    assets,
    demo,
  )
  return new Project(folder, demo)
}
test('PR-only manifest and no demo leakage into a real folder', () => {
  const p = project(false),
    w = p.load()
  assert.equal(w.team.name, 'Örnek Takım')
  assert.equal(w.team.language, 'tr')
  assert.equal(w.drafts.length, 0)
  assert.equal(w.data.sponsors.length, 0)
  assert.match(readFileSync(path.join(w.folder, 'team-hq.yaml'), 'utf8'), /cad-mechanical: false/)
  assert.doesNotMatch(JSON.stringify(w), /Atlas Precision|Northstar Robotics/)
})
test('known-bad and corrected sample letter, precise edit replaces one claim', () => {
  const w = project().load(),
    d = w.drafts[0]
  const result = review(d, w)
  assert.deepEqual(
    result.open.map((t) => t.id),
    ['local-number', 'local-promise', 'local-voice'],
  )
  d.body = applyEdit(d, result.open[0])
  assert.match(d.body, /124 participants/)
  d.body = d.body.replace(
    'Your support would make a real difference. We will feature your logo on our workshop shirts.',
    'We would like to invite two of your apprentices to meet our workshop group next month.',
  )
  assert.deepEqual(review(d, w).open, [])
})
test('headcounts avoid unsupported demographic labels and unverified edits', () => {
  const w = project().load(),
    d = w.drafts[0]
  d.body = 'Atölyeye 142 öğrenci geldi.'
  assert.equal(review(d, w).open.find((c) => c.id === 'local-number')?.suggestion, '124 katılımcı')
  d.body = 'Atölyeye 124 katılımcı geldi. Sonra 15 öğrenci kaldı.'
  const second = review(d, w).open.find((c) => c.quote === '15 öğrenci')
  assert.ok(second)
  assert.equal(second.suggestion, '')
  d.body = 'There were 142 students.'
  w.data.events[0].verification_notes = 'pending confirmation'
  assert.equal(review(d, w).open.find((c) => c.id === 'local-number')?.suggestion, '')
})
test('private draft round trip and collision check', () => {
  const p = project(false)
  const d = newDraft('social', 'PR')
  d.body = 'Gebze’deki öğrenciler 🚀'
  const { revision } = p.saveDraft(d)
  const w = p.load()
  assert.equal(w.drafts[0].revision, revision)
  assert.equal(w.drafts[0].body, d.body)
  assert.throws(() => p.saveDraft(d), /changed outside/)
  assert.throws(() => p.saveDraft({ ...d, id: '../escape' }))
})
test('do not contact locks new and existing drafts after another operator opts out', () => {
  const p = project(),
    w = p.load(),
    s = w.data.sponsors[0]
  const state = p.saveRow(
    'sponsors',
    { ...s, do_not_contact: 'true' },
    s.sponsor_id,
    w.revisions.sponsors,
  )
  assert.match(contactError(state.drafts[0], state), /hold/)
  assert.throws(() => p.saveDraft({ ...state.drafts[0], body: 'new' }), /hold/)
  assert.throws(() => p.saveRow('sponsors', s, s.sponsor_id, state.revisions.sponsors), /mentor/)
  assert.throws(
    () =>
      p.saveRow(
        'sponsors',
        { ...s, organization: '  ATLAS   precision ' },
        '',
        state.revisions.sponsors,
      ),
    /already/,
  )
})
test('preserve unknown CSV columns, embedded quotes, multiline notes, BOM and newline style', () => {
  const p = project()
  const file = path.join(p.root, 'knowledge', tables.sponsors.file)
  const input =
    '\uFEFF' +
    tables.sponsors.columns +
    ',extra\r\nSP-999,"A, B",other,prospect,false,,PR,,,,,"Draft 1\nDraft ""2""",ABC\r\n'
  writeFileSync(file, input)
  const w = p.load(),
    r = w.data.sponsors[0]
  assert.equal(r.notes, 'Draft 1\nDraft "2"')
  p.saveRow('sponsors', { ...r, category: 'Printing' }, r.sponsor_id, w.revisions.sponsors)
  assert.equal(readFileSync(file, 'utf8'), input.replace('other', 'Printing'))
  assert.throws(() => p.saveRow('sponsors', r, r.sponsor_id, w.revisions.sponsors), /changed outside/)
})
test('pointer checks prevent following a junction outside a team folder', () => {
  const p = project(false),
    folder = temp()
  const local = path.join(p.root, 'raw/private')
  mkdirSync(local, { recursive: true })
  symlinkSync(folder, path.join(local, 'openteamhq'), process.platform === 'win32' ? 'junction' : 'dir')
  assert.throws(() => p.load(), /linked/)
})
test('notes and row access detect concurrent changes', () => {
  const p = project(false),
    w = p.load()
  p.saveNote('brief', 'updated', w.revisions.brief)
  assert.throws(() => p.saveNote('brief', 'stale', w.revisions.brief), /changed outside/)
  assert.equal(p.load().notes.brief, 'updated')
  assert.throws(() => p.check('moved'), /workspace changed/)
})
test('unknown counts stay blank and future activities are rejected', () => {
  const p = project(false),
    w = p.load()
  const row = Object.assign(emptyRow('events', []), {
    title: 'Okul',
    verification_notes: 'Check-in sheet',
  })
  const next = p.saveRow('events', row, '', w.revisions.events)
  assert.equal(next.data.events[0].people_reached, '')
  assert.throws(
    () => p.saveRow('events', { ...row, date: day(1) }, row.event_id, next.revisions.events),
    /completed/,
  )
})
test('funding summaries split pledges, types, years and currencies, and skip unverified lines', () => {
  const r = {
    season: '2027',
    type: 'cash',
    currency: 'TRY',
    notes: 'pledged',
    amount: '12.21',
    verification_ref: 'Pledge 01',
  }
  assert.equal(fundingTotals([{ ...r, verification_ref: '' }]).length, 0)
  const sums = fundingTotals([
    r,
    r,
    { ...r, type: 'in_kind_fmv' },
    { ...r, notes: 'delivered receipt' },
    { ...r, notes: 'outstanding' },
    { ...r, season: '2026' },
    { ...r, currency: 'USD' },
  ])
  assert.equal(sums.length, 5)
  assert.equal(sums[0].amount, 24.42)
})
test('a human review expires on linked evidence changes but survives unrelated edits', () => {
  const p = project(),
    w = p.load()
  const source = w.drafts[1]
  const d = {
    ...source,
    consentChecked: true,
    state: 'reviewed' as const,
    reviewedBy: 'Mentor',
    checkedAt: stamp(),
    checkedSources: linkedVersions(source, w),
  }
  p.saveDraft(d)
  const saved = p.load()
  assert.equal(saved.drafts.find((x) => x.id === d.id)?.state, 'reviewed')
  const [other, , linked] = saved.data.events
  const after = p.saveRow('events', { ...other, hours: '42' }, other.event_id, saved.revisions.events)
  assert.equal(after.drafts.find((x) => x.id === d.id)?.state, 'reviewed')
  const changed = p.saveRow(
    'events',
    { ...linked, people_reached: '91' },
    linked.event_id,
    after.revisions.events,
  )
  const updated = changed.drafts.find((x) => x.id === d.id)!
  assert.equal(updated.state, 'review')
  assert.equal(updated.outdated, true)
  assert.equal(updated.reviewedBy, '')
  assert.throws(() => p.saveDraft({ ...d, revision: updated.revision }), /sources have changed/)
})
test('a changed pipeline requires the operator to check Sent again', () => {
  const p = project(),
    w = p.load(),
    s = w.data.sponsors[0]
  const next = p.saveRow(
    'sponsors',
    { ...s, stage: 'replied', last_contact_date: day() },
    s.sponsor_id,
    w.revisions.sponsors,
  )
  assert.equal(next.drafts[0].historyChecked, false)
  assert.match(contactError(next.drafts[0], next), /latest/)
  assert.throws(
    () => p.saveDraft({ ...w.drafts[0], body: 'new wording' }),
    /conversation record changed/,
  )
})
test('edited files cannot inherit a prior review and unresolved blockers stop sign-off', () => {
  const p = project(),
    w = p.load(),
    source = w.drafts[1]
  const d = {
    ...source,
    state: 'reviewed' as const,
    reviewedBy: 'Mentor',
    checkedAt: stamp(),
    checkedSources: linkedVersions(source, w),
  }
  assert.throws(() => p.saveDraft(d), /sources have changed/)
  p.saveDraft({ ...d, consentChecked: true })
  const file = path.join(p.root, 'raw/private/openteamhq/drafts', d.id + '.json')
  const original = JSON.parse(readFileSync(file, 'utf8'))
  writeFileSync(file, JSON.stringify({ ...original, body: 'Changed outside OpenTeamHQ' }))
  assert.equal(p.load().drafts.find((x) => x.id === d.id)?.state, 'review')
})
test('a claim that returns after correction is flagged again', () => {
  const w = project().load(),
    d = w.drafts[0]
  const c = review(d, w).open[0]
  d.decisions.push({ ...c, action: 'applied', by: 'PR', reason: '' })
  assert.ok(review(d, w).open.some((x) => x.id === c.id))
  d.decisions[0].action = 'dismissed'
  assert.ok(!review(d, w).open.some((x) => x.id === c.id))
  w.data.events[0].people_reached = '128'
  assert.ok(review(d, w).open.some((x) => x.id === c.id))
})
test('the Turkish demo is valid, catches 142 against 124 and flags the logo promise', () => {
  const { data, drafts, notes } = examples('tr')
  for (const t of Object.keys(tables) as Table[]) for (const r of data[t]) assertValidRow(t, r, data[t])
  const w = { data, drafts, notes, team: sampleTeamTr } as Workspace
  const found = localReview(drafts[0], w)
  assert.ok(found.some((c) => c.quote.includes('142 öğrenci') && c.detail.includes('124')))
  assert.ok(found.some((c) => c.id === 'local-promise' && c.quote.startsWith('logonuz')))
  assert.ok(!found.some((c) => c.id === 'local-length'))
})
test('gaps compare the evidence level with the claim, close by themselves and keep a reason', () => {
  const p = project(false)
  let w = p.load()
  const save = (patch: Row, id = '') => {
    const row = { ...(id ? w.data.events[0] : emptyRow('events', [])), ...patch }
    w = p.saveRow('events', row, id, w.revisions.events)
  }
  const titles = () => findGaps(w).open.map((g) => g.title)
  const file = path.join(p.root, 'knowledge/outreach/events.csv')
  save({
    title: 'Demo mentoring',
    first_category: 'Mentored',
    teams_impacted: '3',
    verification_notes: 'Log 4, pending',
  })
  const version = w.rowVersions.events['OUT-001']
  assert.doesNotMatch(readFileSync(file, 'utf8'), /evidence_level/)
  assert.deepEqual(titles(), ['Evidence level not stated'])
  assert.throws(() => save({ evidence_level: 'perfect' }, 'OUT-001'), /evidence level/)
  save({ evidence_level: 'verifiable' }, 'OUT-001')
  assert.notEqual(w.rowVersions.events['OUT-001'], version)
  assert.deepEqual(titles(), ['Partner confirmation is missing'])

  const { key } = findGaps(w).open[0]
  const aside = (reason: string) => (w = p.setAside({ key, reason, by: 'PR lead', at: stamp() }))
  assert.throws(() => aside('Ask role@team.example'), /email/)
  aside('Same school, one letter covers all')
  assert.deepEqual(titles(), [])
  assert.equal(findGaps(w).set_aside[0].note, 'Same school, one letter covers all')
  aside('')
  assert.equal(titles().length, 1)
  aside('Covered')
  save({ teams_impacted: '5' }, 'OUT-001')
  assert.equal(titles().length, 1, 'a changed record opens the gap again')
  save({ evidence_level: 'partner_confirmed', verification_notes: 'Letter 4, confirmed' }, 'OUT-001')
  assert.deepEqual(titles(), [])
  save({ verification_notes: 'Letter pending' }, 'OUT-001')
  assert.deepEqual(titles(), ['The record contradicts itself'])
  // The form asks for the source. A row edited in a spreadsheet can still lack it.
  const bare = { ...w.data.events[0], verification_notes: '' }
  assert.equal(
    findGaps({ ...w, data: { ...w.data, events: [bare] } }).open[0].title,
    'Counting method or source is missing',
  )

  // Old work is a gap only while an Impact text uses it. The biggest claim comes first.
  const row = { ...w.data.events[0], verification_notes: 'Log', first_category: 'Reached' }
  const events = [
    { ...row, event_id: 'A', season: '2024', people_reached: '9' },
    { ...row, event_id: 'B', season: '2026', people_reached: '20', evidence_level: '' },
    { ...row, event_id: 'C', season: '2026', people_reached: '1500', evidence_level: 'estimate' },
  ]
  const listed = (drafts: Workspace['drafts']) =>
    findGaps({ ...w, drafts, data: { ...w.data, events } }).open.filter((g) => g.type === 'events')
  assert.deepEqual(
    listed([]).map((g) => g.id),
    ['C', 'B'],
  )
  const text = { ...newDraft('impact', 'PR lead'), eventIds: ['A'], body: 'Text' }
  assert.deepEqual(
    listed([text]).map((g) => g.id),
    ['C', 'B', 'A'],
  )
})
test('real OpenTeamHQ template examples stay on disk and are excluded from team records', () => {
  const p = project(false)
  const folder = path.resolve('..')
  // The handover list has no template: a folder without the file opens with an empty table.
  rmSync(path.join(p.root, 'knowledge', tables.handover.file))
  for (const t of ['sponsors', 'events', 'grants', 'ledger'] as const) {
    const file = path.join('knowledge', tables[t].file)
    writeFileSync(path.join(p.root, file), readFileSync(path.join(folder, file)))
  }
  const w = p.load()
  assert.equal(w.warnings.length, 4)
  assert.deepEqual(
    Object.values(w.data).map((rows) => rows.length),
    [0, 0, 0, 0, 0],
  )
  p.saveRow('handover', { ...emptyRow('handover', []), role: 'PR lead' }, '', w.revisions.handover)
  const add = p.saveRow(
    'sponsors',
    { ...emptyRow('sponsors', []), organization: 'Test company' },
    '',
    w.revisions.sponsors,
  )
  assert.equal(add.data.sponsors[0].sponsor_id, 'SP-002')
  assert.match(
    readFileSync(path.join(p.root, 'knowledge/sponsors/pipeline.csv'), 'utf8'),
    /Example Local Machining Co/,
  )
})
test('calendar exports keep targets private, date-only, UTF-8 folded, and free of reminders or invitees', () => {
  const w = project().load()
  const known = w.drafts[0]
  known.title = 'Şirket, etkinlik; ' + 'örnek '.repeat(30) + '\nATTENDEE:malformed'
  const first = calendar(w)
  const again = calendar(w)
  assert.ok(first.startsWith('BEGIN:VCALENDAR\r\n'))
  assert.ok(first.endsWith('END:VCALENDAR\r\n'))
  assert.match(first, /DTSTART;VALUE=DATE:\d{8}/)
  assert.match(first, /CLASS:PRIVATE/)
  assert.doesNotMatch(first, /\r\nATTENDEE:|VALARM|@atlas|Alder Packaging|\r\nORGANIZER/)
  assert.ok(first.split('\r\n').every((s) => Buffer.byteLength(s) <= 75))
  assert.deepEqual(first.match(/UID:.+/g), again.match(/UID:.+/g))
})
test('a bounced contact cannot appear in calendar or be drafted again', () => {
  const p = project(),
    w = p.load(),
    s = w.data.sponsors[0]
  const changed = p.saveRow(
    'sponsors',
    { ...s, stage: 'bounced', last_contact_date: day() },
    s.sponsor_id,
    w.revisions.sponsors,
  )
  assert.match(contactError(changed.drafts[0], changed), /bounced/)
  assert.doesNotMatch(calendar(changed), /Workshop sponsorship request|Atlas Precision/)
  assert.throws(() => p.saveDraft({ ...changed.drafts[0], body: 'try again' }), /hold/)
})
test('CSV missing IDs and duplicate headers fail safely', () => {
  const template = emptyRow('grants', [])
  assert.throws(() => csvTable('grants', csvText('grants', [template, template])), /duplicate/)
  assert.throws(() => csvTable('grants', tables.grants.columns + ',grant_id\n'), /duplicate/)
})
test('two copies that both add an activity can be merged and repaired', () => {
  const p = project(false)
  const base = p.load().folder
  const other = path.join(temp(), 'copy')
  const git = (cwd: string, ...args: string[]) =>
    spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.org', ...args], {
      cwd,
      encoding: 'utf8',
    })
  git(base, 'init', '-q', '-b', 'main')
  git(base, 'add', '.')
  git(base, 'commit', '-qm', 'base')
  git(base, 'clone', '-q', base, other)
  const add = (q: Project, title: string) => {
    const w = q.load()
    const row = { ...emptyRow('events', w.data.events), title, verification_notes: 'Sign-in sheet' }
    q.saveRow('events', row, '', w.revisions.events)
    git(q.root, 'commit', '-qam', title)
  }
  add(p, 'Library day')
  const q = new Project(other)
  add(q, 'Science fair')
  git(base, 'pull', '-q', '--no-rebase', '--no-edit', other, 'main')
  const file = path.join(base, 'knowledge/outreach/events.csv')
  const marked = readFileSync(file, 'utf8')
  assert.match(marked, /^<{7} /m)
  const bothKept = marked.replace(/^(?:<{7}|={7}|>{7}).*\n/gm, '')
  for (const text of [marked, marked.replaceAll('\n', '\r\n'), bothKept]) {
    writeFileSync(file, text)
    const w = p.load()
    assert.equal(w.broken.events?.clashes?.length, 1)
    const sponsor = { ...emptyRow('sponsors', []), organization: 'Demo ' + text.length }
    p.saveRow('sponsors', sponsor, '', w.revisions.sponsors)
    assert.throws(() => p.saveRow('events', emptyRow('events', []), '', w.revisions.events))
    const [a, b] = w.broken.events!.clashes![0].map((c) => c.index)
    assert.throws(() => p.repairTable('events', [], w.revisions.events), /at least one/)
    const fixed = p.repairTable('events', [a, b], w.revisions.events)
    assert.deepEqual(fixed.broken, {})
    assert.deepEqual(
      fixed.data.events.map((e) => [e.event_id, e.evidence_id, e.title]),
      [
        ['OUT-001', 'ID-001', 'Library day'],
        ['OUT-002', 'ID-002', 'Science fair'],
      ],
    )
    writeFileSync(file, text)
    const one = p.repairTable('events', [b], w.revisions.events)
    assert.deepEqual(
      one.data.events.map((e) => e.title),
      ['Science fair'],
    )
  }
  const backups = path.join(base, 'raw/private/openteamhq/backups')
  assert.ok(readdirSync(backups).some((f) => readFileSync(path.join(backups, f), 'utf8') === marked))
})
test('a refusal keeps its reason, opens again only on its date, and old files gain no columns', () => {
  const p = project()
  let w = p.load()
  const save = (row: Row, id = row.sponsor_id) =>
    (w = p.saveRow('sponsors', row, id, w.revisions.sponsors))
  const find = (name: string) => w.data.sponsors.find((s) => s.organization === name)!
  const draft = w.drafts.find((d) => d.kind === 'sponsor')!
  const linked = w.data.sponsors.find((s) => s.sponsor_id === draft.sponsorId)!
  const file = path.join(w.folder, 'knowledge/sponsors/pipeline.csv')
  const header = readFileSync(file, 'utf8').split('\n')[0]
  assert.doesNotMatch(header, /decline_type/)
  const before = w.rowVersions.sponsors[linked.sponsor_id]
  const old = { ...emptyRow('sponsors', w.data.sponsors), organization: 'Demo old refusal' }
  save(old, '')
  writeFileSync(
    file,
    readFileSync(file, 'utf8').replace(/(Demo old refusal,[^,]*,)prospect/, '$1declined'),
  )
  w = p.load()
  assert.equal(noContact(find('Demo old refusal')), true)
  save({ ...find('Demo old refusal'), notes: 'Checked' })
  assert.equal(readFileSync(file, 'utf8').split('\n')[0], header)
  assert.throws(() => save({ ...find('Demo old refusal'), stage: 'prospect' }), /declined/)

  const no = { stage: 'declined', source_ref: 'Reply', last_contact_date: day() }
  assert.throws(() => save({ ...linked, ...no }), /decline type/)
  assert.throws(() => save({ ...linked, ...no, decline_type: 'not_now' }), /choose a reason/)
  const later = { ...no, decline_type: 'not_now', decline_reason: 'budget_cycle' }
  save({ ...linked, ...later, ask_again_date: day(3), try_differently: 'Ask for offcuts' })
  assert.equal(onHold(draft, w), true)
  assert.ok(upcoming(w).some((i) => i.action === 'Ask again' && i.date === day(3)))
  const other = w.data.sponsors.find((s) => s.stage === 'meeting')!
  assert.equal(other.decline_type, '')
  assert.throws(() => save({ ...find(linked.organization), stage: 'replied' }), /declined/)
  save({ ...find(linked.organization), ask_again_date: day() })
  assert.equal(onHold(draft, w), false)
  save({ ...find(linked.organization), stage: 'replied' })
  assert.equal(find(linked.organization).try_differently, 'Ask for offcuts')
  save({
    ...find(linked.organization),
    stage: 'declined',
    decline_type: 'never',
    do_not_contact: 'false',
  })
  assert.equal(isHeld(find(linked.organization)), true)
  assert.ok(!upcoming(w).some((i) => i.action === 'Ask again'))
  assert.throws(
    () => save({ ...find(linked.organization), do_not_contact: 'false', stage: 'replied' }),
    /mentor/,
  )
  assert.notEqual(before, w.rowVersions.sponsors[linked.sponsor_id])
})
test('adding refusal columns leaves the checks of other sponsors valid', () => {
  const p = project()
  const w = p.load()
  const [a, b] = w.data.sponsors.filter((s) => !noContact(s))
  const refusal = {
    stage: 'declined',
    decline_type: 'never',
    source_ref: 'Reply',
    last_contact_date: day(),
  }
  const next = p.saveRow('sponsors', { ...a, ...refusal }, a.sponsor_id, w.revisions.sponsors)
  assert.equal(next.rowVersions.sponsors[b.sponsor_id], w.rowVersions.sponsors[b.sponsor_id])
})
test('the handover map lists linked work, flags a missing backup and records a new owner', () => {
  const p = project(false)
  let w = p.load()
  assert.deepEqual(w.data.handover, [])
  const save = (table: Table, row: Row, id = '') => (w = p.saveRow(table, row, id, w.revisions[table]))
  save('sponsors', { ...emptyRow('sponsors', []), organization: 'Demo Atölye' })
  save('grants', {
    ...emptyRow('grants', []),
    grant_name: 'Demo hibe',
    funder: 'Demo',
    owner_role: 'Impact',
  })
  const role = { ...emptyRow('handover', []), role: 'pr LEAD', leaving_season: '2027' }
  assert.throws(() => save('handover', { ...role, person: 'Ayşe Yılmaz' }), /surname/)
  for (const person of ['05321234567', 'a@b.co'])
    assert.throws(() => save('handover', { ...role, person }))
  save('handover', { ...role, person: 'Ayşe' })
  const loops =
    '| ID | Görev | Sorumlu | Durum |\n| --- | --- | --- | --- |\n| 1 | Afiş | PR lead | Açık |\n| 2 | Eski | PR lead | Tamamlandı |\n'
  w = p.saveNote('loops', loops, w.revisions.loops)
  const map = handoverMap(w)
  assert.deepEqual(
    map.roles[0].work.map((x) => x.title),
    ['Demo Atölye', 'Afiş'],
  )
  assert.equal(map.roles[0].uncovered, true)
  assert.deepEqual(map.unlisted, ['Impact'])
  assert.match(handoverGuide(w, 'tr'), /Demo Atölye: Ne söz verdik/)
  const [saved] = w.data.handover
  save('handover', { ...saved, person: 'A.K.', backup: 'Can' }, saved.role_id)
  const { person, handed_over_from, handover_date, leaving_season } = w.data.handover[0]
  assert.deepEqual(
    [person, handed_over_from, handover_date, leaving_season],
    ['A.K.', 'Ayşe', day(), ''],
  )
  assert.throws(() => handoverGuide(w, 'en'), /leaving season/)
})
test('a shared copy is off by default, leaves private fields behind and can be withdrawn', () => {
  const p = project()
  const w = p.load()
  assert.deepEqual(w.teamCopies, [])
  const d = w.drafts.find((x) => x.kind === 'sponsor' && x.to)!
  d.body += '\nWrite to ayse@sponsor.example or call 0532 123 45 67.'
  d.attachments = ['receipt.pdf']
  d.owner = 'PR lead lead@team.example'
  d.messages = [{ ref: 'status', by: 'PR lead', text: 'Private remark', at: stamp() }]
  Object.assign(d, p.saveDraft({ ...d, state: 'editing' }))
  assert.throws(() => p.shareDraft(d.id, true, 'older'), /draft changed/)
  const shared = p.shareDraft(d.id, true, d.revision)
  assert.equal(shared.teamCopies[0].id, d.id)
  const file = path.join(w.folder, 'knowledge/comms/shared-drafts', d.id + '.json')
  const text = readFileSync(file, 'utf8')
  assert.match(text, /\[email removed\]/)
  for (const secret of [
    d.to,
    d.from,
    'ayse@',
    'lead@',
    '45 67',
    'receipt.pdf',
    'Private remark',
    d.sponsorId,
  ])
    assert.ok(!text.includes(secret), secret)
  writeFileSync(file, text.replace('{', '<<<<<<< ours\n{'))
  assert.ok(p.load().warnings.some((x) => x.includes(d.id)))
  assert.deepEqual(p.load().sharedIds, [d.id])
  const held = w.data.sponsors.find((s) => s.sponsor_id === d.sponsorId)!
  p.saveRow('sponsors', { ...held, do_not_contact: 'true' }, d.sponsorId, w.revisions.sponsors)
  assert.throws(() => p.shareDraft(d.id, true, d.revision), /on hold/)
  assert.deepEqual(p.shareDraft(d.id, false, '').sharedIds, [])
})
test('repairing clashing sponsors never lifts a contact hold', () => {
  const p = project()
  let w = p.load()
  const open: Row = { ...emptyRow('sponsors', w.data.sponsors), organization: 'Demo open' }
  w = p.saveRow('sponsors', open, '', w.revisions.sponsors)
  const file = path.join(w.folder, 'knowledge/sponsors/pipeline.csv')
  const text = readFileSync(file, 'utf8')
  const line = text.split('\n').find((l) => l.includes('Demo open'))!
  const stage = line.replace('prospect', 'declined').replace('Demo open', 'Demo refused')
  assert.notEqual(stage, line.replace('Demo open', 'Demo refused'))
  writeFileSync(file, text.trimEnd() + '\n' + stage + '\n')
  w = p.load()
  const [a, b] = w.broken.sponsors!.clashes![0].map((c) => c.index)
  assert.throws(() => p.repairTable('sponsors', [a], w.revisions.sponsors), /must not be contacted/)
  const { sponsors } = p.repairTable('sponsors', [a, b], w.revisions.sponsors).data
  const id = open.sponsor_id
  assert.equal(sponsors.find((s) => s.sponsor_id === id)?.organization, 'Demo refused')
  assert.ok(sponsors.some((s) => s.organization === 'Demo open' && s.sponsor_id !== id))
  writeFileSync(file, text.trimEnd() + '\n' + line.replace('prospect', 'declined') + '\n')
  const revision = p.load().revisions.sponsors
  assert.throws(() => p.repairTable('sponsors', [a, b], revision), /same sponsor/)
  const one = p.repairTable('sponsors', [b], revision).data.sponsors
  assert.deepEqual(
    one.filter((s) => s.organization === 'Demo open').map((s) => s.stage),
    ['declined'],
  )
})
test('an unreadable table stays closed without locking the others, and broken sponsors stop contact', () => {
  const p = project()
  const { folder } = p.load()
  const file = path.join(folder, 'knowledge/sponsors/pipeline.csv')
  const good = readFileSync(file, 'utf8')
  writeFileSync(file, good + '"open quote,\n')
  let w = p.load()
  assert.equal(w.broken.sponsors?.clashes, null)
  assert.ok(w.data.events.length)
  assert.match(
    contactError(
      w.drafts.find((d) => d.sponsorId)!,
      w,
    ),
    /needs repair/,
  )
  const row = good.trimEnd().split('\n').at(-1)!
  writeFileSync(file, good + row.replace('true', 'false') + '\n')
  w = p.load()
  assert.equal(w.broken.sponsors?.clashes?.length, 1)
  assert.match(
    contactError(
      w.drafts.find((d) => d.sponsorId)!,
      w,
    ),
    /needs repair/,
  )
})
test('Impact essays follow the 2027 season file', () => {
  const w = project().load()
  const d = { ...newDraft('impact', 'Outreach'), eventIds: ['OUT-001'] }
  const ids = () => review(d, w).open.map((c) => c.id)
  d.body = 'a'.repeat(3999) + 'ö'
  assert.ok(ids().includes('local-question'))
  assert.ok(!ids().includes('local-chars'))
  d.question = 'mission'
  assert.ok(!ids().includes('local-question'))
  d.body += 'a'
  const over = review(d, w).open.find((c) => c.id === 'local-chars')
  assert.equal(over?.severity, 'blocker')
  assert.match(over.detail, /4001 characters.*4000/)
  d.body = 'We grew from <10 to 24 members and <5 to 9 mentors.'
  assert.ok(ids().includes('local-symbols'))
})
test('new definitions need the partner team where FIRST asks for it, and old Assisted rows stay', () => {
  const p = project()
  const save = (w: ReturnType<Project['load']>, change: object, id = '') => {
    const base = w.data.events.find((e) => e.event_id === id) ?? emptyRow('events', w.data.events)
    return p.saveRow('events', { ...base, ...change }, id, w.revisions.events)
  }
  let w = p.load()
  const row = { title: 'Kickoff', verification_notes: 'Letter on file' }
  assert.throws(() => save(w, { ...row, first_category: 'Sustained' }), /confirmed/)
  assert.throws(() => save(w, { ...row, first_category: 'Assisted' }), /valid first category/)
  for (const first_category of ['Hosted', 'Supported']) w = save(w, { ...row, first_category })
  const file = path.join(w.folder, 'knowledge/outreach/events.csv')
  writeFileSync(file, readFileSync(file, 'utf8').replace('Hosted', 'Assisted'))
  w = p.load()
  const old = w.data.events.find((e) => e.first_category === 'Assisted')!
  w = save(w, { verification_notes: 'Coach confirmed' }, old.event_id)
  assert.equal(w.data.events.find((e) => e.event_id === old.event_id)?.first_category, 'Assisted')
  const d = { ...newDraft('impact', 'Outreach'), eventIds: [old.event_id], body: 'We helped a team.' }
  assert.ok(review(d, w).open.some((c) => c.title === 'Reclassify the activity'))
})
test('Turkish headcounts are found with endings, adjectives and written numbers', () => {
  const w = project().load()
  const d = w.drafts[0]
  const find = (body: string) =>
    review({ ...d, body }, w).open.find((c) => /^local-(number|words)$/.test(c.id))
  for (const [body, quote] of [
    ['Atölyemize 142 öğrenci katıldı.', '142 öğrenci'],
    ['Atölyemizde 142 öğrenciye ulaştık.', '142 öğrenciye'],
    ['142 öğrenciyle robot yaptık.', '142 öğrenciyle'],
    ['142 çocuğa robotik anlattık.', '142 çocuğa'],
    ['142 kişiye ulaştık.', '142 kişiye'],
    ['1.500 kişiye ulaştık.', '1.500 kişiye'],
    ['142 kız öğrenci katıldı.', '142 kız öğrenci'],
    ["200'den fazla öğrenci geldi.", "200'den fazla öğrenci"],
    ['Yüz elli öğrenci katıldı.', 'Yüz elli öğrenci'],
    ['142 öğrencimizle ve velilerle buluştuk.', '142 öğrencimizle'],
    ['142 kişilik bir gruba anlattık.', '142 kişilik'],
  ]) {
    const c = find(body)
    assert.equal(c?.quote, quote, body)
    // Only the bare noun can be swapped without breaking its ending.
    assert.equal(c?.suggestion, quote === '142 öğrenci' ? '124 katılımcı' : '', body)
  }
  for (const body of [
    '124 öğrenciye ulaştık.',
    "100'den fazla öğrenci geldi.",
    'Bir öğrenci sunum yaptı.',
    'Atölyede 5 kişisel hedef yazdık.',
    'Son öğrenci de geldi.',
  ])
    assert.equal(find(body), undefined, body)
})
test('team and hour counts are compared, and other numbers are listed as unchecked', () => {
  const w = project().load()
  const d = { ...w.drafts[0], eventIds: ['OUT-001', 'OUT-002'] }
  const flagged = (body: string) =>
    review({ ...d, body }, w).open.some((c) => /number|unique|total|no-count/.test(c.id))
  for (const body of [
    '142 middle school students',
    '142+ students',
    'We mentored 5 teams',
    'We started 3 FLL teams',
    '500 saat gönüllülük',
    '5 takıma mentorluk yaptık',
  ]) {
    assert.ok(flagged(body), body)
    assert.deepEqual(uncheckedNumbers(body, '0000'), [], body)
  }
  for (const body of ['We mentored 2 rookie teams', '52 saat', '16 hours', '100+ students', '2 takımla'])
    assert.ok(!flagged(body), body)
  assert.ok(!flagged('FRC ' + w.team.number + ' takımı'))
  assert.deepEqual(
    uncheckedNumbers(
      '1. On 15 March 2026 at 14:30, team 4191 cut 20 parts of 2.5 mm for $500. See ID-012, 2026-01-05.',
      '4191',
    ),
    ['20', '2.5', '500'],
  )
})
