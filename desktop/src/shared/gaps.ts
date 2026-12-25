import {
  categories,
  evidenceLevels,
  impactRules,
  impactSeason,
  isRetired,
  levelNames,
  type EvidenceLevel,
  type Row,
  type Workspace,
} from './model'
import { review } from './review'

export type Gap = {
  key: string
  type: 'events' | 'drafts'
  id: string
  name: string
  title: string
  reason: string
  /** Values for {0}, {1} in the reason. Labels are translated by the page. */
  values: string[]
  source: string
  action: string
}
export function requiredLevel(category: string): EvidenceLevel {
  return impactRules.definitions.find((d) => d.name === category)?.teamConfirms
    ? 'partner_confirmed'
    : 'team_record'
}
const size = (e: Row) => Math.max(Number(e.people_reached) || 0, Number(e.teams_impacted) || 0)
const pending = /pending|bekliyor|unconfirmed|teyit edilmedi/i

function eventGaps(e: Row, linked: boolean): Gap[] {
  const found: Gap[] = []
  const level = evidenceLevels.find((l) => l === e.evidence_level)
  const add = (rule: string, title: string, reason: string, action: string, values: string[] = []) =>
    found.push({
      // The facts are part of the key: a "does not apply" ends when the record changes.
      key: JSON.stringify([
        rule,
        e.event_id,
        e.first_category,
        level ?? '',
        e.season,
        e.people_reached,
        e.teams_impacted,
        e.verification_notes,
      ]),
      type: 'events',
      id: e.event_id,
      name: e.title,
      title,
      reason,
      values,
      source: e.evidence_id || e.event_id,
      action,
    })
  const old = Number(e.season) <= impactSeason - 3
  if (old) {
    // Old work matters only when a current text still uses it.
    if (linked)
      add(
        'old',
        'Older than three seasons',
        'This activity is from season {0}, but a current Impact text uses it.',
        'Check whether this text should rely on newer work.',
        [e.season],
      )
    return found
  }
  if (isRetired(e.first_category) || !categories.includes(e.first_category)) {
    add(
      'category',
      'Not a current FIRST definition',
      '“{0}” is not one of this season’s definitions.',
      'Choose the definition that fits in the activity record.',
      [e.first_category],
    )
    return found
  }
  const needed = requiredLevel(e.first_category)
  if (!level)
    add(
      'unstated',
      'Evidence level not stated',
      '“{0}” work needs at least: {1}.',
      'Open the record and choose what the evidence really is.',
      [e.first_category, levelNames[needed]],
    )
  else if (evidenceLevels.indexOf(level) < evidenceLevels.indexOf(needed))
    add(
      'weak',
      needed === 'partner_confirmed' ? 'Partner confirmation is missing' : 'The evidence is weak',
      '“{0}” work needs at least: {1}. The record says: {2}.',
      needed === 'partner_confirmed'
        ? 'Ask the partner team for a letter or written confirmation.'
        : 'Find a dated count, a sign-in list or tickets. Otherwise present the number as an estimate.',
      [e.first_category, levelNames[needed], levelNames[level]],
    )
  else if (level === 'partner_confirmed' && pending.test(e.verification_notes))
    add(
      'pending',
      'The record contradicts itself',
      'The level says the partner confirmed, but the notes still say the confirmation is pending.',
      'Update the notes or the evidence level.',
    )
  if (!e.verification_notes.trim())
    add(
      'source',
      'Counting method or source is missing',
      'The record does not say how the team counted or where the document is.',
      'Write the counting method and the document reference in the notes.',
    )
  return found
}

/** One list, worked out from the records each time. A gap closes when its cause is gone. */
export function findGaps(w: Workspace) {
  const drafts = w.drafts.filter((d) => d.state !== 'archived')
  const linked = new Set(drafts.filter((d) => d.kind === 'impact').flatMap((d) => d.eventIds))
  const all: Gap[] = [...w.data.events]
    // The biggest claim comes first, and the weakest evidence among equals.
    .sort(
      (a, b) =>
        size(b) - size(a) ||
        evidenceLevels.indexOf(a.evidence_level as EvidenceLevel) -
          evidenceLevels.indexOf(b.evidence_level as EvidenceLevel),
    )
    .flatMap((e) => eventGaps(e, linked.has(e.event_id)))
  for (const d of drafts)
    if (d.kind === 'impact' || d.eventIds.length)
      for (const c of review(d, w).open)
        if (/^local-(number|words|no-count|unique|total|missing|proof|chars)/.test(c.id))
          all.push({
            key: JSON.stringify([d.id, c.id, c.quote, c.detail]),
            type: 'drafts',
            id: d.id,
            name: d.title,
            title: c.title,
            reason: c.detail,
            values: [],
            source: c.source,
            action: 'Open the text and check this sentence.',
          })
  const reasons = new Map(w.notApplicable.map((x) => [x.key, x]))
  return {
    open: all.filter((g) => !reasons.has(g.key)),
    set_aside: all.flatMap((g) => {
      const x = reasons.get(g.key)
      return x ? [{ ...g, note: x.reason, by: x.by, at: x.at }] : []
    }),
  }
}
