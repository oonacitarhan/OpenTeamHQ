import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { forReview, forReturn, parseExchange, planFeedback } from '../src/shared/exchange'
import { examples } from '../src/main/sample'
import { digest } from '../src/main/files'

function fixture() {
  const d = examples().drafts[0]
  d.attachments = ['board-receipt.pdf']
  d.messages = [{ text: 'Private notes', ref: 'status', at: d.updated, by: 'Review lead' }]
  d.revision = digest(JSON.stringify(d))
  const copy = forReview(d)
  const entry = {
    id: crypto.randomUUID(),
    quote: '142 students',
    anchor: d.body.indexOf('142 students'),
    severity: 'check' as const,
    detail: 'Check this count.',
  }
  const reply = forReturn(copy, 'PR mentor', [entry])
  return { d, copy, entry, reply }
}
test('review files omit recipients, old discussions and attachments and a reply excludes the rest of the draft', () => {
  const { copy, reply } = fixture()
  assert.equal(parseExchange(JSON.stringify(copy)).type, 'review')
  assert.equal(parseExchange(JSON.stringify(reply)).type, 'feedback')
  assert.doesNotMatch(JSON.stringify(copy), /\.example|board-receipt|Private notes|Review lead/)
  assert.doesNotMatch(
    JSON.stringify(reply),
    /Hello Atlas|aluminum|\.example|board-receipt|Private notes/,
  )
  assert.throws(() => parseExchange(JSON.stringify({ ...reply, state: 'reviewed' })), /choose/i)
  assert.throws(
    () => parseExchange(JSON.stringify({ ...reply, comments: [reply.comments[0], reply.comments[0]] })),
    /choose/i,
  )
})
test('returned feedback matches the draft, moves with a unique quote and is never added twice', () => {
  const { d, reply, entry } = fixture()
  const original = planFeedback(reply, d)[0]
  assert.equal(original.c.anchor, entry.anchor)
  assert.equal(original.earlier, false)
  d.revision = digest('revision 2')
  d.body = 'Header\n' + d.body
  const moved = planFeedback(reply, d)[0]
  assert.equal(moved.earlier, true)
  assert.equal(moved.c.anchor, entry.anchor + 7)
  assert.equal(moved.c.suggestion, '')
  d.comments.push(moved.c)
  assert.ok(planFeedback(reply, d)[0].duplicate)
  assert.throws(() => planFeedback(reply, { ...d, id: crypto.randomUUID() }), /original draft/)
})
test('missing and ambiguous quotes in a newer version remain unpinned', () => {
  const { d, reply } = fixture()
  d.revision = digest('revision 2')
  d.body += ' Also 142 students.'
  assert.equal(planFeedback(reply, d)[0].stale, true)
  d.body = 'A new version with no original wording.'
  assert.equal(planFeedback(reply, d)[0].stale, true)
})
