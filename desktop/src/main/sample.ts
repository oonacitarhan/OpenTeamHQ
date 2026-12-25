import { type Draft, type Note, type Row, type Table, day, newDraft, stamp } from '../shared/model'
import { emptyRow } from '../shared/records'
import { turkishExamples } from './sample-tr'

export function examples(language = 'en') {
  const data: Record<Table, Row[]> = { sponsors: [], events: [], grants: [], ledger: [], handover: [] }
  const create = (t: Table, entry: Row) => data[t].push({ ...emptyRow(t, data[t]), ...entry })
  const byAge = (drafts: Draft[]) =>
    drafts.map((d, i) => ({ ...d, updated: new Date(Date.parse(stamp()) - i * 60000).toISOString() }))
  if (language === 'tr') {
    const { notes, drafts } = turkishExamples(create)
    return { data, notes, drafts: byAge(drafts) }
  }
  const season = day().slice(0, 4)
  create('sponsors', {
    organization: 'Atlas Precision',
    category: 'Machining',
    warm_angle: 'Their shop runs a student apprenticeship program.',
    stage: 'drafted',
    next_action: 'Review the workshop request',
    next_action_date: day(1),
    source_ref: 'PR planning notes',
    owner_role: 'Partnerships',
  })
  create('sponsors', {
    organization: 'Birch Printworks',
    category: 'In-kind',
    stage: 'delivered',
    next_action: 'Thank the print crew for the signs',
    next_action_date: day(),
    last_contact_date: day(-4),
    source_ref: 'Delivery receipt AP-02',
  })
  create('sponsors', {
    organization: 'North Loop Electric',
    category: 'Materials',
    stage: 'sent',
    next_action: 'Check Sent before following up',
    next_action_date: day(-1),
    last_contact_date: day(-12),
    source_ref: 'Sent folder, cable request',
  })
  create('sponsors', {
    organization: 'Bright Field Fund',
    category: 'Travel',
    stage: 'form_receipt',
    next_action: 'Check application status',
    next_action_date: day(8),
    last_contact_date: day(-7),
    source_ref: 'Receipt BF-7',
  })
  create('sponsors', {
    organization: 'Valley Tool Library',
    category: 'Equipment',
    stage: 'meeting',
    next_action: 'Confirm shop visit agenda',
    next_action_date: day(3),
    last_contact_date: day(-1),
    source_ref: 'Visit notes',
  })
  create('sponsors', {
    organization: 'Alder Packaging',
    category: 'Materials',
    stage: 'declined',
    do_not_contact: 'true',
    last_contact_date: day(-20),
    source_ref: 'Opt-out on file',
    notes: 'Relationship reserved by the school.',
  })
  create('events', {
    title: 'Library robotics workshop',
    date: day(-12),
    hours: '36',
    people_reached: '124',
    evidence_level: 'verifiable',
    verification_notes: 'Library check-in count, one ticket per participant. Demo record LIB-14.',
  })
  create('events', {
    title: 'Rookie team office hours',
    first_category: 'Mentored',
    teams_impacted: '2',
    evidence_level: 'team_record',
    date: day(-8),
    hours: '16',
    verification_notes: 'Regular weekly sessions. Partner confirmation pending.',
  })
  create('events', {
    title: 'Community maker day',
    date: day(-20),
    hours: '28',
    people_reached: '86',
    evidence_level: 'team_record',
    verification_notes: 'Count from individual activity cards, filed under MD-3.',
  })
  create('grants', {
    grant_name: 'Community workshop grant',
    funder: 'Eastbank Foundation',
    deadline: day(7),
    status: 'drafting',
    award_range: '1,000–2,500',
    requirements_summary: 'Confirm school eligibility. Attach an itemized budget and workshop dates.',
    source_url: 'https://example.org/community',
  })
  create('grants', {
    grant_name: 'Student travel award',
    funder: 'Pine Youth Fund',
    deadline: day(18),
    status: 'researching',
    award_range: '500',
    requirements_summary: 'Check whether bus hire qualifies.',
    source_url: 'https://example.org/travel',
  })
  create('handover', { role: 'PR lead', person: 'Deniz', leaving_season: season })
  create('handover', { role: 'Partnerships', person: 'M.', backup: 'Ada' })
  create('ledger', {
    date: day(-4),
    internal_ref: 'SP-002',
    type: 'in_kind_fmv',
    amount: '185',
    usd_equivalent: '185.00',
    fx_rate_to_usd: '1',
    fx_date: day(-4),
    verification_ref: 'AP-02',
    notes: 'delivered · printed workshop signs at invoice value',
  })
  const notes: Record<Note, string> = {
    brief:
      '# Our review brief\n\nUse short sentences and specific examples from the workshop. Write as students. Make one practical request.\n\nRefer to the attendance log before quoting headcounts. Do not promise logo placement. A mentor checks any benefit offered to a sponsor.',
    profile:
      '# Northstar Robotics\n\nFictional team for trying OpenTeamHQ. Our students run hands-on robotics workshops in the local library. Our next session covers linkages and grippers.\n\nSeason ' +
      season +
      ' · Always cite the event log for attendance.',
    tiers:
      '# Approved sponsor benefits\n\nWorkshop supporters receive a thank-you card and an invitation to our next demonstration. Logo placement requires a separate mentor decision.',
    matrix:
      '# Evidence matrix\n\nID-001 · Library workshop · LIB-14 ticket log\n\nID-002 · Rookie team office hours · pending partner confirmation\n\nID-003 · Community maker day · MD-3 activity cards',
    loops:
      '# Open loops\n\n- [ ] Check the introduction to Atlas Precision with the PR lead.\n- [ ] Verify the library headcount against LIB-14.\n- [ ] Request written confirmation of the rookie sessions.',
    roles:
      '# Roles\n\nPR lead reviews public wording. Partnerships owns the Atlas relationship. A mentor checks exact recipients and benefits.',
  }
  const drafts: Draft[] = [
    {
      ...newDraft('sponsor', 'Partnerships'),
      title: 'Workshop sponsorship request',
      due: day(1),
      sponsorId: 'SP-001',
      eventIds: ['OUT-001'],
      from: 'team@northstar.example',
      to: 'community@atlas.example',
      cc: 'mentors@northstar.example',
      subject: 'Aluminum offcuts for our next robotics workshop',
      historyChecked: true,
      body: `Hello Atlas Precision team,

We’re Northstar Robotics, a student robotics team. We saw that your apprentices learn to machine small parts from leftover stock. We’d like to try the same idea at our next library workshop.

At our last workshop, 142 students joined us to build a working gripper out of cardboard. This time, we want each group to make a metal linkage and compare how the two grippers hold up.

Would your shop be able to set aside 20 flat aluminum offcuts, about 100 × 50 mm each? Our mentors can collect them on a day that works for your crew.

Your support would make a real difference. We will feature your logo on our workshop shirts.

Thank you,
Northstar Robotics`,
    },
    {
      ...newDraft('social', 'PR lead'),
      title: 'Maker day recap',
      eventIds: ['OUT-003'],
      due: day(2),
      body: 'How many paper cups can a cardboard arm lift? At community maker day, 86 visitors tried their own designs at our table. The winning change was a strip of rubber around the gripper.',
    },
    {
      ...newDraft('impact', 'Outreach'),
      title: 'Rookie mentoring',
      eventIds: ['OUT-002'],
      state: 'review',
      due: day(4),
      body: 'Our students spent 16 hours mentoring two rookie teams this season. Each week the teams brought one problem and tested a change at their own shop before the next session.',
    },
    {
      ...newDraft('grant', 'PR lead'),
      grantId: 'GR-001',
      title: 'Community workshop grant',
      due: day(7),
      body: 'The library has offered us a room for three afternoons. We plan to build ten reusable kits, each with a gripper and two linkages. We still need to confirm the cost per kit.',
    },
  ]
  return { data, notes, drafts: byAge(drafts) }
}
