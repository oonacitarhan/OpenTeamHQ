import {
  categories,
  day,
  declineReasons,
  declineTypes,
  grantStates,
  isHeld,
  noContact,
  optionalColumns,
  impactRules,
  isRetired,
  evidenceLevels,
  stages,
  tables,
  type Row,
  type Table,
} from './model'
import { firstNameOnly } from './handover'

export function nextId(prefix: string, values: string[]) {
  const numbers = values
    .filter((s) => s?.startsWith(prefix + '-'))
    .map((s) => Number(s.slice(prefix.length + 1)))
    .filter(Number.isSafeInteger)
  return prefix + '-' + String(Math.max(0, ...numbers) + 1).padStart(3, '0')
}
export function emptyRow(table: Table, existing: Row[]): Row {
  const info = tables[table]
  const row: Row = Object.fromEntries(info.columns.split(',').map((c) => [c, '']))
  row[info.key] = nextId(
    info.prefix,
    existing.map((r) => r[info.key]),
  )
  const year = day().slice(0, 4)
  switch (table) {
    case 'sponsors':
      return Object.assign(row, { stage: 'prospect', do_not_contact: 'false', owner_role: 'PR lead' })
    case 'events':
      return Object.assign(row, {
        first_category: 'Reached',
        season: year,
        date: day(),
        evidence_id: nextId(
          'ID',
          existing.map((r) => r.evidence_id),
        ),
      })
    case 'grants':
      return Object.assign(row, { currency: 'USD', status: 'researching', owner_role: 'PR lead' })
    case 'handover':
      return row
    case 'ledger':
      return Object.assign(row, {
        date: day(),
        season: year,
        type: 'cash',
        currency: 'USD',
        attribution: 'unassisted',
        shared_to_openteamhq: 'false',
      })
  }
}
export function realDay(date: string) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    Number.isFinite(Date.parse(date)) &&
    new Date(date).toISOString().slice(0, 10) === date
  )
}
export function assertValidRow(table: Table, r: Row, rows: Row[], previous?: Row) {
  const def = tables[table]
  if (!r[def.key]?.trim() || !r[def.title]?.trim())
    throw Error('Enter a name or reference before saving.')
  const duplicate = (field: string) =>
    rows.some((item) => item[def.key] !== r[def.key] && normal(item[field]) === normal(r[field]))
  const required = (keys: string[], message: string) => {
    if (keys.some((k) => !r[k]?.trim())) throw Error(message)
  }
  const inList = (k: string, values: readonly string[]) => {
    if (!values.includes(r[k])) throw Error('Choose a valid ' + k.replaceAll('_', ' ') + '.')
  }
  const extra = optionalColumns(table)
  for (const col of [...def.columns.split(','), ...extra]) {
    if (!Object.hasOwn(r, col)) {
      if (extra.includes(col)) continue
      throw Error('Missing field ' + col + '.')
    }
    if (r[col] !== previous?.[col] && /^[\t\r\n ]*[=+@]|^\s*-\D/.test(r[col]))
      throw Error('Remove the leading formula character in ' + col.replaceAll('_', ' ') + '.')
    if (
      [
        'date',
        'next_action_date',
        'last_contact_date',
        'deadline',
        'fx_date',
        'ask_again_date',
        'handover_date',
      ].includes(col) &&
      r[col] &&
      !realDay(r[col])
    )
      throw Error('Check the date in ' + col.replaceAll('_', ' ') + '.')
  }
  if ('season' in r && !/^\d{4}$/.test(r.season)) throw Error('Enter a four-digit season.')
  if ('currency' in r && !/^[A-Z]{3}$/.test(r.currency))
    throw Error('Use a three-letter currency such as TRY or USD.')
  if (table === 'sponsors') {
    required(['owner_role'], 'Keep a role responsible for this relationship.')
    if (duplicate('organization') && r.organization !== previous?.organization)
      throw Error('This organization is already in the pipeline. Update its existing record.')
    if (previous && isHeld(previous) && !isHeld(r))
      throw Error('This record has a contact hold. A mentor must lift it in the source pipeline.')
    if (previous && isHeld(previous) && previous.organization !== r.organization)
      throw Error('Keep the name of a protected organization unchanged.')
    inList('stage', stages)
    if (!previous || r.do_not_contact !== previous.do_not_contact)
      inList('do_not_contact', ['true', 'false'])
    if (
      !isHeld(r) &&
      r.stage !== previous?.stage &&
      !['prospect', 'drafted', 'dormant'].includes(r.stage)
    ) {
      required(
        ['source_ref', 'last_contact_date'],
        'Add the most recent contact date and a source for this change. Check Sent for outgoing messages.',
      )
    }
    if (r.stage === 'declined') {
      // An older refusal may stay without a type; it is treated as "do not contact again".
      if (previous?.stage !== 'declined' || (r.decline_type ?? '') !== (previous.decline_type ?? ''))
        inList('decline_type', declineTypes)
      if (r.decline_reason) inList('decline_reason', declineReasons)
      if (r.decline_type === 'not_now')
        required(
          ['decline_reason', 'ask_again_date'],
          'For “not now”, choose a reason and a date to ask again.',
        )
    } else if (previous?.stage === 'declined' && noContact({ ...r, stage: 'declined' }))
      throw Error(
        'This sponsor declined. Set “not now” and wait for its date before changing the stage.',
      )
    if (r.last_contact_date > day()) throw Error('The last contact date cannot be in the future.')
  }
  if (table === 'events') {
    // Rows logged under an older definition stay editable until the team reclassifies them.
    if (!isRetired(r.first_category) || r.first_category !== previous?.first_category)
      inList('first_category', categories)
    required(
      ['date', 'evidence_id', 'verification_notes'],
      'Enter the activity date, evidence ID and how you counted or verified the activity.',
    )
    if (r.date > day())
      throw Error('Only completed activities go here. Put future events in Open loops.')
    if (!/^ID-\d{3,}$/.test(r.evidence_id) || duplicate('evidence_id'))
      throw Error('Use a unique evidence ID, such as ID-012.')
    for (const k of ['hours', 'people_reached', 'teams_impacted']) {
      if (r[k] && (!(k === 'hours' ? /^\d+(\.\d{1,2})?$/ : /^\d+$/).test(r[k]) || Number(r[k]) > 1e9))
        throw Error(
          'Use a nonnegative number for ' + k.replaceAll('_', ' ') + '. Leave unknown counts blank.',
        )
    }
    if (
      (isRetired(r.first_category) ||
        impactRules.definitions.some((d) => d.teamConfirms && d.name === r.first_category)) &&
      !/\bconfirmed\b|\bpending\b|teyit|bekliyor/iu.test(r.verification_notes)
    )
      throw Error('Include “confirmed” or “pending” for the partner team’s confirmation.')
  }
  if (table === 'handover') {
    if (duplicate('role')) throw Error('This role is already in the list. Update its existing record.')
    for (const k of ['person', 'backup', 'handed_over_from'])
      if (r[k] && r[k] !== previous?.[k] && !firstNameOnly(r[k]))
        throw Error('Use a first name or initials only, without a surname.')
    if (r.leaving_season && !/^\d{4}$/.test(r.leaving_season)) throw Error('Enter a four-digit season.')
  }
  if (table === 'grants') {
    inList('status', grantStates)
    required(['funder', 'owner_role'], 'Add a funder and an owner role.')
    if (r.source_url && !/^https?:\/\/[^\s/]+/i.test(r.source_url))
      throw Error('Use an http or https link to the grant requirements.')
    if (['submitted', 'awarded'].includes(r.status))
      required(
        ['source_url', 'requirements_summary'],
        'Record the source URL and a receipt or award reference in the notes.',
      )
  }
  if (table === 'events' && r.evidence_level) inList('evidence_level', evidenceLevels)
  if (table === 'ledger') {
    inList('type', ['cash', 'grant', 'in_kind_fmv'])
    inList('attribution', ['direct_assist', 'workflow_assisted', 'unassisted'])
    required(
      ['date', 'verification_ref', 'notes'],
      'Record the date, confirmation evidence and funding status.',
    )
    if (
      !/^\d+(\.\d{1,2})?$/.test(r.amount) ||
      !Number.isSafeInteger(Math.round(+r.amount * 100)) ||
      +r.amount <= 0
    )
      throw Error('Enter a positive amount with at most two decimal places.')
    if (r.date > day() || r.fx_date > day()) throw Error('Use a confirmed date.')
    if (!/^(pledged|delivered)\b/i.test(r.notes))
      throw Error('Start notes with “pledged” or “delivered”.')
    if (r.type === 'in_kind_fmv' && r.notes.trim().split(/\s+/).length < 2)
      throw Error('Include the basis for the fair market value in the notes.')
    if (
      r.fx_rate_to_usd &&
      (!/^\d+(\.\d+)?$/.test(r.fx_rate_to_usd) ||
        !Number.isFinite(+r.fx_rate_to_usd) ||
        +r.fx_rate_to_usd <= 0 ||
        !r.fx_date)
    )
      throw Error('Use a positive exchange rate with its source date, or leave both blank.')
  }
}
export function normal(s = '') {
  return s.trim().normalize('NFKC').replace(/\s+/g, ' ').toLowerCase()
}
export function fundingRow(r: Row) {
  const rate = r.currency === 'USD' ? '1' : r.fx_rate_to_usd
  return {
    ...r,
    fx_rate_to_usd: rate,
    fx_date: r.currency === 'USD' ? r.date : rate ? r.fx_date : '',
    usd_equivalent: rate ? (Number(r.amount) * Number(rate)).toFixed(2) : '',
  }
}
export function fundingTotals(rows: Row[]) {
  const totals = new Map<string, number>()
  for (const r of rows) {
    const status = r.notes.match(/^(pledged|delivered)\b/i)?.[1].toLowerCase()
    if (
      !status ||
      !r.verification_ref?.trim() ||
      !(Number(r.amount) > 0) ||
      !Number.isFinite(Number(r.amount))
    )
      continue
    const key = [r.season, status, r.type, r.currency].join('|')
    totals.set(key, (totals.get(key) || 0) + Math.round(Number(r.amount) * 100))
  }
  return Array.from(totals, ([key, cents]) => {
    const [season, status, type, currency] = key.split('|')
    return { season, status, type, currency, amount: cents / 100 }
  })
}
