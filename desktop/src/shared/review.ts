import {
  characterCount,
  essayQuestion,
  findSponsor,
  impactRules,
  isHeld,
  isRetired,
  wordCount,
  type Comment,
  type Draft,
  type Workspace,
} from './model'
import { claims, maxClaims, type Claim } from './claims'
import { findPhone } from './phone'
import { normal } from './records'

const claimFields: Record<Claim['kind'], Record<string, string>> = {
  people: {
    column: 'people_reached',
    label: 'people',
    check: 'Check the headcount',
    link: 'Link the headcount',
    linkDetail:
      'Attach an activity with a recorded headcount and counting method. Keep social impressions separate.',
  },
  teams: {
    column: 'teams_impacted',
    label: 'teams',
    check: 'Check the number of teams',
    link: 'Link the number of teams',
    linkDetail: 'Attach an activity that records how many teams were involved.',
  },
  hours: {
    column: 'hours',
    label: 'hours',
    check: 'Check the hours',
    link: 'Link the hours',
    linkDetail: 'Attach an activity with recorded volunteer hours.',
  },
}

export function selectedEvents(d: Draft, w: Workspace) {
  return w.data.events.filter((e) => d.eventIds.includes(e.event_id))
}
export function onHold(d: Draft, w: Workspace) {
  if (!d.sponsorId) return false
  // A clashing row could carry a contact hold, so no sponsor is safe to contact until it is fixed.
  if (w.broken.sponsors) return true
  const sponsor = findSponsor(d, w)
  return (
    !sponsor ||
    ['declined', 'bounced'].includes(sponsor.stage) ||
    w.data.sponsors.some(
      (row) => isHeld(row) && normal(row.organization) === normal(sponsor.organization),
    )
  )
}
export function contactError(d: Draft, w: Workspace) {
  if (d.sponsorId && w.broken.sponsors)
    return 'The sponsor table needs repair. Fix it on the Sponsors page before contacting anyone.'
  const s = findSponsor(d, w)
  if (s && ['bounced', 'declined'].includes(s.stage))
    return 'This contact bounced or declined. Resolve the contact status with the owner first.'
  if (onHold(d, w))
    return 'This organization is on hold or missing. Contact drafts and exports are locked.'
  if (d.kind !== 'sponsor') return ''
  if (!s) return 'Link a sponsor to check its contact status.'
  if (!s.owner_role?.trim()) return 'Record the relationship owner in Sponsors first.'

  if (!d.historyChecked)
    return 'Check the latest conversation, including Sent, with the owner before drafting.'
  if (d.intent === 'intro' && !['prospect', 'drafted', 'dormant'].includes(s.stage))
    return 'There is already a conversation. Choose a reply, renewal or follow-up.'
  return ''
}

export function blockers(d: Draft, w: Workspace) {
  const reasons: string[] = []
  const contact = contactError(d, w)
  if (contact) reasons.push(contact)
  if (!d.body.trim()) reasons.push('Write the draft first.')
  if (d.kind === 'sponsor') {
    const valid = (s: string) =>
      s.split(/[,;]/).every((item) => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(item.trim()))
    if (!valid(d.from) || /[,;]/.test(d.from)) reasons.push('Add the official team email address.')
    if (!valid(d.to)) reasons.push('Add a valid recipient address.')
    if (
      !valid(d.cc) ||
      d.cc.split(/[,;]/).every((a) => d.to.split(/[,;]/).some((b) => normal(a) === normal(b)))
    )
      reasons.push('Copy a separate mentor or monitored team mailbox.')
    if (!d.subject.trim()) reasons.push('Add an email subject.')
  }
  if (d.kind === 'social' && !d.consentChecked)
    reasons.push('Check that everyone pictured has permission or that no people appear.')
  if (d.kind === 'grant' && (!d.grantId || !w.data.grants.some((g) => g.grant_id === d.grantId)))
    reasons.push('Link the grant being reviewed.')
  return reasons
}

export function locate(c: Comment, body: string) {
  if (!c.quote) return -1
  if (c.anchor >= 0 && body.slice(c.anchor, c.anchor + c.quote.length) === c.quote) return c.anchor
  const pos = body.indexOf(c.quote)
  return pos >= 0 && body.indexOf(c.quote, pos + 1) === -1 ? pos : -1
}
export function localReview(d: Draft, w: Workspace): Comment[] {
  const comments: Comment[] = []
  function add(
    id: string,
    severity: Comment['severity'],
    title: string,
    detail: string,
    quote = '',
    source = 'Local check',
    suggestion = '',
    anchor = quote ? d.body.indexOf(quote) : -1,
  ) {
    comments.push({
      id: 'local-' + id,
      severity,
      title,
      detail,
      quote,
      source,
      suggestion,
      anchor,
      at: '',
    })
  }
  const { body } = d
  for (const [i, t] of blockers(d, w).entries())
    add('field-' + i + '-' + t.slice(0, 9).replace(/[^a-z]/gi, ''), 'blocker', 'Before handoff', t)
  if (!body.trim()) return comments
  const placeholder = body.match(/\[[^\]\n]{1,110}\]|\{\{.+?\}\}|(?:\bTBD\b|\bTODO\b|\bXX+\b)/i)?.[0]
  if (placeholder)
    add(
      'placeholder',
      'blocker',
      'Fill in the placeholder',
      'Replace this with a verified detail before sharing the draft.',
      placeholder,
    )
  const phone = findPhone(body)
  if (phone)
    add(
      'privacy',
      'blocker',
      'Check for personal details',
      'Remove personal phone numbers from student work. Use a team role address instead.',
      phone,
    )
  const events = selectedEvents(d, w)
  if (d.eventIds.length > events.length)
    add(
      'missing',
      'blocker',
      'Evidence is missing',
      'A linked activity no longer appears in the outreach log. Check the source or relink it.',
      '',
      'Outreach log',
    )
  // “FRC 4191 takımı” names the team, it does not count teams.
  const counts = claims(body).filter((c) => c.kind !== 'teams' || c.figure !== w.team.number)
  for (const [index, claim] of counts.slice(0, maxClaims).entries()) {
    const suffix = index ? '-' + index : ''
    const { column, label, link, linkDetail, check } = claimFields[claim.kind]
    const proof = events.filter((e) => /^\d+(\.\d+)?$/.test(e[column].trim()))
    const issue = (
      id: string,
      title: string,
      detail: string,
      source = 'Outreach log',
      suggestion = '',
    ) => add(id + suffix, 'check', title, detail, claim.quote, source, suggestion, claim.index)
    if (!claim.figure) {
      issue(
        'words',
        'Check this number by hand',
        'The number is written in words, so it was not compared with the outreach log.',
      )
      continue
    }
    if (!proof.length) {
      issue('no-count', link, linkDetail)
      continue
    }
    const recorded = proof.map((e) => Number(e[column]))
    // Hours add up across activities. People and teams can repeat, so they do not.
    if (claim.kind === 'hours') recorded.push(recorded.reduce((a, b) => a + b, 0))
    const supports = (n: number) =>
      claim.bound === 'above'
        ? n > claim.count
        : claim.bound === 'least'
          ? n >= claim.count
          : n === claim.count
    if (recorded.some(supports)) continue
    if (proof.length > 1 && claim.kind === 'people') {
      issue(
        'unique',
        'Check for repeat attendees',
        'Confirm the number of distinct participants across these events. Adding attendance can count a visitor twice.',
      )
      continue
    }
    if (proof.length > 1) {
      issue(
        'total',
        check,
        'No linked activity records this number. Check the sentence against the outreach log.',
      )
      continue
    }
    const e = proof[0]
    // The outreach table counts people. A number alone never proves age or student status.
    const noun = claim.turkish ? 'katılımcı' : +e.people_reached === 1 ? 'participant' : 'participants'
    const specific =
      claim.kind === 'people' &&
      claim.plain &&
      counts.length === 1 &&
      events.length === 1 &&
      !!e.verification_notes.trim() &&
      !/pending|bekliyor|unconfirmed|teyit edilmedi/i.test(e.verification_notes)
    issue(
      'number',
      check,
      e.title +
        ' records ' +
        e[column] +
        ' ' +
        label +
        '. This sentence says ' +
        claim.figure +
        '. Check that both refer to the same activity.',
      e.evidence_id,
      specific ? e.people_reached + ' ' + noun : '',
    )
  }
  const promise = body.match(
    /\b(?:guarantee(?:d)?|will (?:display|place|print|feature|include|put|add)|promise to|tax[- ]deductible|logo(?:nuzu)?(?: yer alacak)?)[^.!?\n]{0,105}/iu,
  )?.[0]
  if (promise && ['sponsor', 'press', 'social'].includes(d.kind))
    add(
      'promise',
      'blocker',
      'Confirm sponsor benefits',
      'Check the exact wording against your team’s approved benefits. Ask a mentor before promising placement, timing or tax treatment.',
      promise,
      'Sponsor benefits',
    )
  const filler = body.match(
    /(?:I|We) hope this (?:message|email|e-mail) finds you well[.!]?|Umarım bu e-posta size iyi ulaşır[.!]?|make a (?:real |lasting )?difference|cutting[- ]edge|game[- ]changer|innovative solutions|transformative impact|in today['’]s world|synergy/i,
  )?.[0]
  if (filler)
    add(
      'voice',
      'tip',
      'Make it specific',
      'Name what students will do with the support. A detail from the workshop will tell the reader more than this phrase.',
      filler,
      'Student voice',
    )
  if (d.kind === 'sponsor') {
    if (!body.includes('?') && d.intent !== 'thanks')
      add(
        'ask',
        'tip',
        'Give them one next step',
        'End with a small, answerable question about the item or meeting you need.',
        '',
        'Sponsor outreach',
      )
    if (d.intent === 'intro' && (wordCount(body) < 120 || wordCount(body) > 180))
      add(
        'length',
        'tip',
        'Check the email length',
        'This introduction has ' + wordCount(body) + ' words. The team guide suggests 120–180.',
        '',
        'Sponsor outreach',
      )
    const s = findSponsor(d, w)
    if (d.intent === 'thanks' && s && !['delivered', 'thanked'].includes(s.stage))
      add(
        'receipt',
        'check',
        'Confirm what arrived',
        'The pipeline has no delivery on record. Thank them for the conversation or pledge without implying receipt.',
        '',
        s.sponsor_id,
      )
    if (/attached|enclosed|ekte\b/iu.test(body) && !d.attachments.length)
      add(
        'attachment',
        'check',
        'Name the attachment',
        'The draft mentions an attachment. Add its filename so the mentor can check the version.',
        '',
        'Email details',
      )
  }
  if (d.kind === 'impact') {
    if (!events.length)
      add(
        'proof',
        'check',
        'Add evidence',
        'Link the outreach activities that support this statement. Include the season and how the team counted participants.',
        '',
        'Evidence matrix',
      )
    if (!essayQuestion(d))
      add(
        'question',
        'tip',
        'Choose the essay question',
        'Select the Impact question this text answers.',
        '',
        'Impact guide',
      )
    if (characterCount(body) > impactRules.characterLimit)
      add(
        'chars',
        essayQuestion(d) ? 'blocker' : 'check',
        'Over the character limit',
        'This text has ' +
          characterCount(body) +
          ' characters. The limit for each answer is ' +
          impactRules.characterLimit +
          ', including spaces.',
        '',
        'Impact guide',
      )
    const forbidden = Array.from(impactRules.forbiddenCharacters).find((c) => body.includes(c))
    if (forbidden)
      add(
        'symbols',
        'check',
        'Remove < and >',
        'FIRST asks teams not to use < or > in the submission. The text may not save.',
        forbidden,
        'Impact guide',
        '',
        // Point at the first one even when it appears more than once.
        body.indexOf(forbidden),
      )
    if (d.aiUsed)
      add(
        'credit',
        'check',
        'Record AI assistance',
        'Describe which tools helped you and how. Keep the final account in students’ own words.',
        '',
        'Impact guide',
      )
  }
  for (const event of events) {
    if (isRetired(event.first_category))
      add(
        'retired-' + comments.length,
        'check',
        'Reclassify the activity',
        event.title +
          ' uses a category that is no longer a FIRST definition. Choose the current one that fits.',
        '',
        event.evidence_id,
      )
    if (/pending|bekliyor|unconfirmed/i.test(event.verification_notes))
      add(
        'pending-' + comments.length,
        'check',
        'Confirm the activity',
        event.title +
          ' still has pending evidence. Ask the partner for confirmation before using it as verified work.',
        '',
        event.evidence_id,
      )
  }
  return comments
}

export function review(d: Draft, w: Workspace) {
  const comments = [...localReview(d, w), ...d.comments]
  // Applied edits go back into review if their original wording returns.
  const decision = (c: Comment) =>
    d.decisions.find(
      (x) =>
        x.id === c.id &&
        x.quote === c.quote &&
        x.title === c.title &&
        (!x.detail || x.detail === c.detail) &&
        (x.action !== 'applied' || locate(c, d.body) < 0),
    )
  const stale = comments.filter((c) => c.quote && locate(c, d.body) < 0 && !decision(c))
  const open = comments.filter((c) => !decision(c) && !stale.includes(c))
  return { open, stale, comments }
}
export function applyEdit(d: Draft, c: Comment) {
  const n = locate(c, d.body)
  if (n < 0 || !c.suggestion) throw Error('The quoted sentence changed. Review it again.')
  const next = d.body.slice(0, n) + c.suggestion + d.body.slice(n + c.quote.length)
  if (next.length > 50000) throw Error('This suggestion would exceed the 50,000 character limit.')
  return next
}
