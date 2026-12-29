import {
  findSponsor,
  isHeld,
  kinds,
  states,
  tables,
  type Draft,
  type Workspace,
  isRetired,
} from './model'
import { uncheckedNumbers } from './claims'
import { onHold, review, selectedEvents } from './review'
import { fundingTotals } from './records'

export function handoff(d: Draft, w: Workspace) {
  const sponsor = findSponsor(d, w)
  const flags = review(d, w)
  const unchecked = uncheckedNumbers(d.body, w.team.number)
  return [
    '# ' + d.title,
    w.team.name + (w.demo ? ' (fictional sample)' : ' · Team ' + w.team.number),
    kinds[d.kind] + ' · ' + states[d.state] + ' · ' + d.owner,
    d.due ? 'Team target ' + d.due : '',
    d.reviewedBy ? 'Review recorded by ' + d.reviewedBy + ' · ' + d.checkedAt : '',
    d.outdated ? 'The earlier review is out of date. Check the current version.' : '',
    'For internal review only. This document does not authorize sending, spending or publication.',
    '## Exact draft',
    ...(d.kind === 'sponsor'
      ? ['From  ' + d.from, 'To  ' + d.to, 'CC  ' + d.cc, 'Subject  ' + d.subject]
      : []),
    d.attachments.length
      ? 'Attachment checklist  ' + d.attachments.join(', ') + ' (files not embedded)'
      : '',
    '',
    d.body,
    '',
    '## Sources',
    sponsor
      ? 'Sponsor ' + sponsor.sponsor_id + ' · ' + sponsor.organization + ' · ' + sponsor.stage
      : '',
    d.grantId
      ? 'Grant ' +
        d.grantId +
        ' · ' +
        (w.data.grants.find((g) => g.grant_id === d.grantId)?.source_url || 'Check source')
      : '',
    ...selectedEvents(d, w).map(
      (e) =>
        e.evidence_id +
        ' · ' +
        e.title +
        ' · ' +
        e.date +
        ' · ' +
        (e.people_reached || 'Unknown') +
        ' participants · ' +
        (e.hours || 'Unknown') +
        ' hours\n' +
        e.verification_notes,
    ),
    !d.eventIds.length && !sponsor && !d.grantId ? 'No sources attached.' : '',
    '## Open comments (' + flags.open.length + ')',
    ...flags.open.map((c) =>
      [
        c.severity.toUpperCase() + ' · ' + c.title + ' (' + c.source + ')',
        c.quote ? '“' + c.quote + '”' : '',
        c.detail,
      ]
        .filter(Boolean)
        .join('\n'),
    ),
    flags.stale.length ? flags.stale.length + ' comments refer to older wording.' : '',
    unchecked.length ? 'Numbers no local check could compare: ' + unchecked.join(', ') : '',
    '## Review record',
    ...d.decisions.map(
      (a) =>
        a.at.slice(0, 10) +
        ' · ' +
        a.by +
        ' · ' +
        a.action +
        ' · ' +
        a.title +
        (a.reason ? ' — ' + a.reason : ''),
    ),
    ...d.messages.map((m) => m.at.slice(0, 10) + ' · ' + m.by + ' · ' + m.text),
    d.aiUsed
      ? 'AI assistance recorded. Review the work and describe any assistance under the current submission rules.'
      : 'No AI response recorded by this app.',
    d.kind === 'impact'
      ? 'Students own the final Impact writing. Check this season’s requirements before submission.'
      : '',
  ]
    .filter(
      (line, i, a) =>
        line || a[i - 1] === '## Exact draft' || a[i + 1] === d.body || a[i - 1] === d.body,
    )
    .join('\n')
}
export function evidenceReport(w: Workspace) {
  return [
    '# ' + w.team.name + ' · Evidence report',
    w.demo ? 'Fictional sample workspace' : 'Private team report',
    ...(['events', 'ledger'] as const)
      .filter((t) => w.broken[t])
      .map(
        (t) => 'INCOMPLETE. ' + tables[t].file + ' needs repair, so some of its rows are missing here.',
      ),
    'Check the primary evidence before using these figures. A blank count means unknown. Repeat participants can attend more than one event.',
    ...w.data.events.map((e) =>
      [
        '## ' + e.evidence_id + ' · ' + e.title,
        e.season +
          ' · ' +
          e.date +
          ' · ' +
          e.first_category +
          (isRetired(e.first_category) ? ' (no longer a FIRST definition, reclassify)' : ''),
        'People reached  ' +
          (e.people_reached || 'unknown') +
          ' / Teams  ' +
          (e.teams_impacted || 'unknown') +
          ' / Hours  ' +
          (e.hours || 'unknown'),
        e.verification_notes,
      ].join('\n'),
    ),
    '## Funding by season and confirmation status',
    ...fundingTotals(w.data.ledger).map((f) =>
      [f.season, f.status, f.type, f.amount.toFixed(2), f.currency].join(' · '),
    ),
    '## Funding sources',
    ...w.data.ledger.map((f) => [f.entry_id, f.verification_ref, f.notes].join(' · ')),
    '## Evidence matrix',
    w.notes.matrix,
    'Students should check each reference and disclose any AI assistance under the current submission rules.',
  ].join('\n\n')
}
/** Next steps the app words itself. Any other step is the team's own text and stays as written. */
export const appActions = [
  'Review relationship',
  'Ask again',
  'Check grant deadline',
  'Mentor review',
  'Finish draft',
]
export function upcoming(w: Workspace) {
  const items: {
    type: 'sponsors' | 'drafts' | 'grants'
    id: string
    title: string
    action: string
    owner: string
    date: string
  }[] = []
  for (const r of w.data.sponsors)
    if (!isHeld(r) && !['declined', 'bounced', 'dormant'].includes(r.stage) && r.next_action_date)
      items.push({
        type: 'sponsors',
        id: r.sponsor_id,
        title: r.organization,
        action: r.next_action || 'Review relationship',
        owner: r.owner_role,
        date: r.next_action_date,
      })
  for (const r of w.data.sponsors)
    if (r.stage === 'declined' && r.decline_type === 'not_now' && !isHeld(r) && r.ask_again_date)
      items.push({
        type: 'sponsors',
        id: r.sponsor_id,
        title: r.organization,
        action: 'Ask again',
        owner: r.owner_role,
        date: r.ask_again_date,
      })
  for (const r of w.data.grants)
    if (!['submitted', 'awarded', 'declined'].includes(r.status) && r.deadline)
      items.push({
        type: 'grants',
        id: r.grant_id,
        title: r.grant_name,
        action: 'Check grant deadline',
        owner: r.owner_role,
        date: r.deadline,
      })
  for (const d of w.drafts)
    if (!onHold(d, w) && ['editing', 'review'].includes(d.state) && d.due)
      items.push({
        type: 'drafts',
        id: d.id,
        title: d.title,
        action: d.state === 'review' ? 'Mentor review' : 'Finish draft',
        owner: d.owner,
        date: d.due,
      })
  return items.sort((a, b) => a.date.localeCompare(b.date))
}
