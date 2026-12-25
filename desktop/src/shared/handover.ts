import type { Row, Workspace } from './model'
import { normal } from './records'

/** First name or initials only: one word, or letters with dots. A surname needs a second word. */
export function firstNameOnly(s: string) {
  return /^(?:\p{L}[\p{L}\p{M}'’-]{0,29}|(?:\p{L}\.\s?){1,4})$/u.test(s.trim())
}
const cells = (line: string) =>
  line
    .replace(/^\s*\||\|\s*$/g, '')
    .split('|')
    .map((c) => c.trim())
/** Rows of the Markdown tables in open-loops.md that name an owner and are not closed. */
export function openLoops(text: string) {
  const found: { id: string; title: string; owner: string }[] = []
  let owner = -1
  for (const line of text.split(/\r?\n/)) {
    if (!line.trimStart().startsWith('|')) {
      owner = -1
      continue
    }
    const row = cells(line)
    if (owner < 0) {
      owner = row.findIndex((c) => /owner|requested by|sorumlu/i.test(c))
      continue
    }
    if (row.every((c) => /^:?-+:?$/.test(c)) || row.length < 3) continue
    if (row.some((c) => /^(closed|done|completed|kapalı|kapandı|tamamlandı|bitti)$/i.test(c))) continue
    if (row[owner]) found.push({ id: row[0], title: row[1], owner: row[owner] })
  }
  return found
}
export type Work = { type: 'sponsors' | 'grants' | 'drafts' | 'loops'; id: string; title: string }
export type RoleWork = { role: Row; work: Work[]; leaving: boolean; uncovered: boolean }

/** What each role is responsible for. It lists work to hand over and never rates a person. */
export function handoverMap(w: Workspace) {
  const all: (Work & { owner: string })[] = [
    // Closed relationships move too: the next person must know about a refusal or a hold.
    ...w.data.sponsors.map((s) => ({
      type: 'sponsors' as const,
      id: s.sponsor_id,
      title: s.organization,
      owner: s.owner_role,
    })),
    ...w.data.grants
      .filter((g) => g.status !== 'declined')
      .map((g) => ({
        type: 'grants' as const,
        id: g.grant_id,
        title: g.grant_name,
        owner: g.owner_role,
      })),
    ...w.drafts
      .filter((d) => d.state !== 'archived')
      .map((d) => ({ type: 'drafts' as const, id: d.id, title: d.title, owner: d.owner })),
    ...openLoops(w.notes.loops).map((l) => ({ type: 'loops' as const, ...l })),
  ]
  const roles: RoleWork[] = w.data.handover
    .map((role) => {
      const work = all.filter((x) => normal(x.owner) === normal(role.role))
      const leaving = !!role.leaving_season
      return { role, work, leaving, uncovered: leaving && !role.backup && work.length > 0 }
    })
    .sort((a, b) => (a.role.leaving_season || '9999').localeCompare(b.role.leaving_season || '9999'))
  const known = new Set(w.data.handover.map((r) => normal(r.role)))
  const unlisted = new Map<string, string>()
  for (const x of all)
    if (x.owner?.trim() && !known.has(normal(x.owner))) unlisted.set(normal(x.owner), x.owner.trim())
  return { roles, unlisted: Array.from(unlisted.values()) }
}
export function handoverQuestions({ role, work }: RoleWork, lang: 'en' | 'tr') {
  const en = lang === 'en'
  const ask: Record<Work['type'], (title: string) => string> = {
    sponsors: (t) =>
      en
        ? `${t}: What did we promise, what is still open, and what should the next person never repeat?`
        : `${t}: Ne söz verdik, ne yarım kaldı ve sonraki kişi neyi tekrarlamamalı?`,
    grants: (t) =>
      en
        ? `${t}: Where are the rules, the submitted text and the reporting dates?`
        : `${t}: Kurallar, gönderilen metin ve rapor tarihleri nerede?`,
    drafts: (t) =>
      en
        ? `${t || 'Untitled draft'}: Is this draft still needed, and what is missing?`
        : `${t || 'Adsız taslak'}: Bu taslak hâlâ gerekli mi, ne eksik?`,
    loops: (t) =>
      en
        ? `${t}: What is the next step, and who decides?`
        : `${t}: Sonraki adım ne, kararı kim veriyor?`,
  }
  return [
    ...work.map((x) => ask[x.type](x.title)),
    en
      ? `Which team accounts does ${role.role} use, and does a mentor hold access? Do not write passwords.`
      : `${role.role} hangi takım hesaplarını kullanıyor, bir mentorun erişimi var mı? Parola yazmayın.`,
    en
      ? 'What takes longer than people expect, and when must it start?'
      : 'Hangi iş sanılandan uzun sürüyor ve ne zaman başlamalı?',
    ...(role.backup
      ? []
      : [
          en
            ? 'Who can learn this work before the season ends?'
            : 'Sezon bitmeden bu işi kim öğrenebilir?',
        ]),
  ]
}
export function handoverGuide(w: Workspace, lang: 'en' | 'tr') {
  const leaving = handoverMap(w).roles.filter((r) => r.leaving)
  if (!leaving.length) throw Error('Enter a leaving season for a role first.')
  return [
    '# ' + w.team.name + (lang === 'en' ? ' · Handover interview' : ' · Devir görüşmesi'),
    lang === 'en'
      ? 'Use first names or initials only. Leave out phone numbers, personal email addresses and passwords.'
      : 'Yalnızca ad veya baş harf kullanın. Telefon, kişisel e-posta ve parola yazmayın.',
    ...leaving.map((r) =>
      [
        '## ' +
          r.role.role +
          (r.role.person ? ' · ' + r.role.person : '') +
          ' · ' +
          r.role.leaving_season,
        ...handoverQuestions(r, lang).map((q) => '- ' + q),
      ].join('\n'),
    ),
  ].join('\n\n')
}
