import { z } from 'zod'
import { redact } from './assistant'
import { day, draftSchema, stamp, type Comment, type Draft } from './model'
import { locate } from './review'

// A single-draft file deliberately excludes recipients, attachments, previous
// decisions, records, account settings and workspace paths.
const header = {
  format: z.literal('OpenTeamHQ PR 1'),
  id: draftSchema.shape.id,
  title: draftSchema.shape.title,
  revision: z.string().regex(/^[a-f0-9]{64}$/),
}
const reviewFile = z
  .object({
    ...header,
    type: z.literal('review'),
    kind: draftSchema.shape.kind,
    subject: draftSchema.shape.subject,
    body: z.string().min(1).max(50000),
  })
  .strict()
/** The copy teammates see. It lives in knowledge/, so Git and sync services carry it. */
export const teamCopy = reviewFile.extend({
  owner: draftSchema.shape.owner,
  sharedAt: z.string().regex(/^\d{4}-\d\d-\d\d$/),
})
export type TeamCopy = z.infer<typeof teamCopy>
const entry = z
  .object({
    id: z.uuid(),
    severity: z.enum(['check', 'blocker', 'tip']),
    quote: z.string().max(2000),
    anchor: z.number().int().min(-1).max(50000),
    detail: z.string().trim().min(1).max(3000),
  })
  .strict()
export const feedbackFile = z
  .object({
    ...header,
    type: z.literal('feedback'),
    author: z
      .string()
      .trim()
      .min(1)
      .max(54)
      .regex(/^[^\r\n\0]+$/),
    comments: z.array(entry).min(1).max(50),
  })
  .strict()
const exchange = z.discriminatedUnion('type', [reviewFile, feedbackFile])
export type ReviewFile = z.infer<typeof reviewFile>
export type FeedbackFile = z.infer<typeof feedbackFile>
export type FileComment = z.infer<typeof entry>
export type Exchange = z.infer<typeof exchange>

export function forReview(d: Draft): ReviewFile {
  if (!d.body.trim()) throw Error('Add some text before requesting feedback.')
  return reviewFile.parse({
    format: 'OpenTeamHQ PR 1',
    type: 'review',
    id: d.id,
    revision: d.revision,
    title: d.title,
    kind: d.kind,
    subject: d.kind === 'sponsor' ? d.subject : '',
    body: d.body,
  })
}
/** Contact details typed into the text are masked. Names cannot be detected, so a person checks the copy. */
export function forTeam(d: Draft): TeamCopy {
  const file = forReview(d)
  // Masking can lengthen the text, so check the limits again: a copy nobody can open is never written.
  const copy = teamCopy.safeParse({
    ...file,
    title: redact(file.title),
    subject: redact(file.subject),
    body: redact(file.body),
    owner: redact(d.owner),
    sharedAt: day(),
  })
  if (!copy.success) throw Error('This draft is too long to share. Shorten it first.')
  return copy.data
}
export function sameCopy(a: TeamCopy, b: TeamCopy) {
  return (['title', 'owner', 'subject', 'body'] as const).every((k) => a[k] === b[k])
}
export function forReturn(f: ReviewFile, author: string, comments: FileComment[]): FeedbackFile {
  return feedbackFile.parse({
    format: f.format,
    type: 'feedback',
    id: f.id,
    title: f.title,
    revision: f.revision,
    author,
    comments,
  })
}
export function parseExchange(text: string): Exchange {
  try {
    const file = exchange.parse(JSON.parse(text))
    if (
      file.type === 'feedback' &&
      new Set(file.comments.map((c) => c.id)).size !== file.comments.length
    )
      throw Error('Repeated comment ID')
    return file
  } catch {
    throw Error(
      'Choose an OpenTeamHQ review or feedback file (.othq). The file may be incomplete or from another version.',
    )
  }
}

export function planFeedback(f: FeedbackFile, d: Draft) {
  if (f.id !== d.id) throw Error('Open the original draft to import these comments.')
  const earlier = f.revision !== d.revision
  return f.comments.map((entry) => {
    const c: Comment = {
      ...entry,
      suggestion: '',
      id: 'file-' + entry.id,
      anchor: earlier ? -1 : entry.anchor,
      source: f.author + ' · file',
      title: 'Review comment',
      at: stamp(),
    }
    c.anchor = locate(c, d.body)
    const duplicate =
      d.comments.some((old) => old.id === c.id) || d.decisions.some((old) => old.id === c.id)
    const stale = !!c.quote && c.anchor < 0
    return { c, duplicate, stale, earlier }
  })
}
