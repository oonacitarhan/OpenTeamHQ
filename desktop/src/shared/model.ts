import { z } from 'zod'
import type { TeamCopy } from './exchange'
import season from '../../../seasons/current.json'

// FIRST rules that change each season live in seasons/current.json, not here.
export const impactRules = season.impact
export const impactSeason = season.season

export const stages = [
  'prospect',
  'drafted',
  'sent',
  'delayed',
  'bounced',
  'form_receipt',
  'replied',
  'meeting',
  'pledged',
  'delivered',
  'thanked',
  'declined',
  'dormant',
] as const
export const categories = impactRules.definitions.map((d) => d.name)
/** This app's own scale, weakest first. It is not a FIRST rating. */
export const evidenceLevels = [
  'none',
  'estimate',
  'team_record',
  'verifiable',
  'partner_confirmed',
] as const
export type EvidenceLevel = (typeof evidenceLevels)[number]
export const levelNames: Record<EvidenceLevel, string> = {
  none: 'No evidence',
  estimate: 'Estimate',
  team_record: 'Team record',
  verifiable: 'Verifiable record',
  partner_confirmed: 'Confirmed by the partner',
}
export const isRetired = (category: string) => impactRules.retiredDefinitions.includes(category)
export const grantStates = [
  'researching',
  'drafting',
  'mentor_review',
  'submitted',
  'awarded',
  'declined',
] as const

export const kinds = {
  sponsor: 'Sponsor email',
  social: 'Social post',
  impact: 'Impact statement',
  grant: 'Grant response',
  press: 'Press release',
} as const
export const intents = {
  intro: 'Introduction',
  follow: 'Follow-up',
  thanks: 'Thank you',
  renew: 'Renewal',
  reply: 'Reply',
} as const
export const states = {
  editing: 'Draft',
  review: 'For review',
  reviewed: 'Reviewed',
  archived: 'Archived',
} as const
export const providerLabels = {
  chatgpt: 'ChatGPT via Codex',
  codex: 'Existing Codex login',
  antigravity: 'Gemini via Antigravity',
  claude: 'Claude Code (18+)',
  gemini: 'Gemini API',
  ollama: 'Ollama on this device',
  webChat: 'ChatGPT in browser',
  webGem: 'Gemini in browser',
  webCopilot: 'Copilot in browser',
} as const
export const direct = ['chatgpt', 'codex', 'antigravity', 'claude', 'gemini', 'ollama'] as const
export const agyModel = 'gemini-3.8-flash-medium'
export const apiModel = 'gemini-3.8-flash'
export type Provider = keyof typeof providerLabels
export type Direct = (typeof direct)[number]
export type Kind = keyof typeof kinds
const short = z
  .string()
  .max(500)
  .refine((s) => !/[\r\n\0]/.test(s), 'Use a single line.')
const text = z.string().max(50000)
const id = z.string().regex(/^[a-z0-9][a-z0-9_-]{0,79}$/i)
const version = z.string().max(100)
export const rowSchema = z.record(z.string().min(1).max(150), z.string().max(20000))
export type Row = z.infer<typeof rowSchema>
export const tables = {
  sponsors: {
    file: 'sponsors/pipeline.csv',
    label: 'Sponsors',
    singular: 'sponsor',
    key: 'sponsor_id',
    prefix: 'SP',
    title: 'organization',
    columns:
      'sponsor_id,organization,category,stage,do_not_contact,warm_angle,owner_role,last_contact_date,next_action_date,next_action,source_ref,notes',
    // Older files have no such columns. They are added when a row first needs them.
    optional: 'decline_type,decline_reason,decline_note,ask_again_date,try_differently',
  },
  events: {
    file: 'outreach/events.csv',
    label: 'Impact',
    singular: 'activity',
    key: 'event_id',
    prefix: 'OUT',
    title: 'title',
    columns:
      'event_id,season,date,title,first_category,hours,people_reached,teams_impacted,evidence_id,verification_notes',
    // Older files have no such columns. They are added when a row first needs them.
    optional: 'evidence_level',
  },
  grants: {
    file: 'outreach/grants.csv',
    label: 'Grants',
    singular: 'grant',
    key: 'grant_id',
    prefix: 'GR',
    title: 'grant_name',
    columns:
      'grant_id,grant_name,funder,region_scope,deadline,status,award_range,currency,owner_role,requirements_summary,source_url',
    optional: '',
  },
  ledger: {
    file: 'sponsors/impact-ledger.csv',
    label: 'Funding',
    singular: 'funding record',
    key: 'entry_id',
    prefix: 'IL',
    title: 'internal_ref',
    columns:
      'entry_id,season,date,internal_ref,type,currency,amount,fx_rate_to_usd,fx_date,usd_equivalent,attribution,shared_to_openteamhq,verification_ref,notes',
    optional: '',
  },
  handover: {
    file: 'people/handover.csv',
    label: 'Handover',
    singular: 'role',
    key: 'role_id',
    prefix: 'RL',
    title: 'role',
    columns: 'role_id,role,person,leaving_season,backup,handed_over_from,handover_date',
    optional: '',
  },
} as const
export const notes = {
  brief: { name: 'Review brief', file: 'comms/review-brief.md' },
  profile: { name: 'Team profile', file: 'team-profile.md' },
  tiers: { name: 'Sponsor benefits', file: 'sponsors/tiers.md' },
  matrix: { name: 'Evidence matrix', file: 'impact/evidence-matrix.md' },
  loops: { name: 'Open loops', file: 'open-loops.md' },
  roles: { name: 'Team roles', file: 'people/roles.md' },
} as const
export type Table = keyof typeof tables
export const notApplicableSchema = z.object({
  key: z.string().min(1).max(25000),
  // Blank puts the gap back in the list.
  reason: z.string().trim().max(600),
  by: short,
  at: short,
})
export type NotApplicable = z.infer<typeof notApplicableSchema>
export type Note = keyof typeof notes

export const commentSchema = z.object({
  id,
  title: short,
  detail: z.string().max(3200),
  quote: z.string().max(2000),
  suggestion: z.string().max(3000).default(''),
  severity: z.enum(['blocker', 'check', 'tip']),
  source: short,
  anchor: z.number().int().min(-1).default(-1),
  at: short.default(''),
})
export type Comment = z.infer<typeof commentSchema>
export const decisionSchema = z.object({
  id,
  quote: z.string().max(2000),
  title: short,
  detail: z.string().max(3200).optional(),
  reason: z.string().max(1200),
  action: z.enum(['dismissed', 'resolved', 'applied']),
  at: short,
  by: short,
})
const contentSchema = z.object({
  title: short,
  kind: z.enum(Object.keys(kinds) as Kind[]),
  intent: z.enum(Object.keys(intents) as (keyof typeof intents)[]),
  owner: short,
  due: short,
  sponsorId: short,
  grantId: short,
  eventIds: z.array(short).max(50),
  from: short,
  to: short,
  cc: short,
  subject: short,
  attachments: z.array(short).max(30),
  historyChecked: z.boolean(),
  consentChecked: z.boolean(),
  body: text,
  // Optional, so drafts reviewed before this field existed keep their content version.
  question: short.optional(),
})
export type Content = z.infer<typeof contentSchema>
export const draftSchema = contentSchema.extend({
  id,
  state: z.enum(Object.keys(states) as (keyof typeof states)[]),
  updated: short,
  created: short,
  comments: z.array(commentSchema).max(200),
  decisions: z.array(decisionSchema).max(400),
  history: z.array(z.object({ content: contentSchema, at: short, label: short, by: short })).max(40),
  messages: z.array(z.object({ ref: short, by: short, text: z.string().max(3200), at: short })).max(400),
  aiUsed: z.boolean(),
  reviewedBy: short,
  checkedAt: short,
  revision: version,
  contactVersion: version.default(''),
  checkedSources: z.string().max(6000).default(''),
  checkedContent: version.default(''),
  outdated: z.boolean().default(false),
})
export type Draft = z.infer<typeof draftSchema>
export function snapshot(d: Draft): Content {
  return contentSchema.parse(d)
}
export function stamp() {
  return new Date().toISOString()
}
export function day(delta = 0) {
  const d = new Date()
  d.setDate(d.getDate() + delta)
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}
export const newTeamSchema = z.object({
  number: z.string().regex(/^[1-9]\d{0,5}$/),
  name: short.refine((v) => v.trim().length > 0),
  location: short,
  language: z.string().regex(/^[a-z]{2,3}$/),
})
export type Team = z.infer<typeof newTeamSchema>
/** A table that could not be read normally. Its other rows stay visible, but nothing can be saved to it. */
export type BrokenTable = {
  message: string
  /** Null when only an editor can fix the file. */
  clashes: { index: number; row: Row }[][] | null
}
export type Workspace = {
  key: string
  folder: string
  demo: boolean
  team: Team
  shared: boolean
  data: Record<Table, Row[]>
  notes: Record<Note, string>
  revisions: Record<Note | Table, string>
  drafts: Draft[]
  teamCopies: TeamCopy[]
  /** Every copy on disk, including files that cannot be read. */
  sharedIds: string[]
  warnings: string[]
  broken: Partial<Record<Table, BrokenTable>>
  imports: string[]
  rowVersions: Record<Table, Record<string, string>>
  notApplicable: NotApplicable[]
}
export type Session = { workspace: Workspace | null; lastError: string; version: string }
export function newDraft(kind: Kind, owner: string): Draft {
  const now = stamp()
  return {
    id: crypto.randomUUID(),
    kind,
    title: '',
    state: 'editing',
    intent: 'intro',
    owner,
    due: '',
    sponsorId: '',
    grantId: '',
    eventIds: [],
    from: '',
    to: '',
    cc: '',
    subject: '',
    attachments: [],
    historyChecked: false,
    consentChecked: false,
    body: '',
    updated: now,
    created: now,
    comments: [],
    decisions: [],
    history: [],
    messages: [],
    aiUsed: false,
    reviewedBy: '',
    checkedAt: '',
    revision: '',
    contactVersion: '',
    checkedSources: '',
    checkedContent: '',
    outdated: false,
  }
}
export function checkpoint(d: Draft, label: string, by: string): Draft {
  const content = snapshot(d)
  const history = [{ content, label, by, at: stamp() }, ...d.history].slice(0, 40)
  return { ...d, history }
}
export function findSponsor(d: Content, w: Workspace) {
  return w.data.sponsors.find((s) => s.sponsor_id === d.sponsorId)
}
// A review belongs to the records actually used, not the entire CSV or its modified time.
export function linkedVersions(d: Content, w: Workspace) {
  const v = w.rowVersions
  return JSON.stringify([
    w.team.number,
    w.team.language,
    w.revisions.profile,
    w.revisions.brief,
    d.sponsorId ? v.sponsors[d.sponsorId] : null,
    d.kind === 'sponsor' ? w.revisions.tiers : null,
    d.grantId ? v.grants[d.grantId] : null,
    d.kind === 'impact' ? w.revisions.matrix : null,
    ...d.eventIds.map((id) => v.events[id]),
  ])
}
export function isHeld(row: Row) {
  return !/^(false|no|0)$/i.test((row.do_not_contact ?? '').trim())
}
export const declineTypes = ['never', 'not_now'] as const
export const declineReasons = ['budget_cycle', 'not_a_fit', 'supports_another_team', 'other'] as const
/** A "not now" opens again on its date. Every other refusal, including older ones without a type, stays closed. */
export function noContact(row: Row) {
  if (isHeld(row) || row.stage === 'bounced') return true
  if (row.stage !== 'declined') return false
  const date = row.ask_again_date ?? ''
  return row.decline_type !== 'not_now' || !/^\d{4}-\d\d-\d\d$/.test(date) || date > day()
}
export function optionalColumns(table: Table) {
  return tables[table].optional.split(',').filter(Boolean)
}
export function byName(a: string) {
  if (a === 'in_kind_fmv') return 'In-kind fair market value'
  if (a === 'never') return 'Do not ask again'
  return a.replace(/_/g, ' ').replace(/^./, (x) => x.toLocaleUpperCase())
}
export function essayQuestion(d: Content) {
  return impactRules.questions.find((q) => q.id === d.question)
}
export function wordCount(body: string) {
  return body.trim().split(/\s+/u).filter(Boolean).length
}
export function characterCount(body: string) {
  return Array.from(body).length
}
