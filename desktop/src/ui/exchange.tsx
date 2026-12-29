import { NativeSelect } from '@/kit/native-select'
import { Textarea } from '@/kit/textarea'
import { Input } from '@/kit/input'
import { t as uiText } from './i18n'
import { useState } from 'react'
import { Check, Download, MessageSquarePlus, X } from 'lucide-react'
import {
  forReturn,
  planFeedback,
  type ReviewFile,
  type FeedbackFile,
  type Exchange,
  type FileComment,
} from '../shared/exchange'
import { kinds } from '../shared/model'
import { onHold } from '../shared/review'
import { useDesk } from './desk'
import { Alert, Button, Dialog, Field, Footer, IconButton, Toggle, useTask } from './common'

function ReviewCopy({ file }: { file: ReviewFile }) {
  const { operator, w, clean, panelDirty, show, tell } = useDesk()
  const [notes, setNotes] = useState<FileComment[]>([])
  const [author, setAuthor] = useState(operator)
  const [quote, setQuote] = useState('')
  const [anchor, setAnchor] = useState(-1)
  const [detail, setDetail] = useState('')
  const [severity, priority] = useState<FileComment['severity']>('check')
  const task = useTask()
  function select(text: string, start = -1) {
    setQuote(text)
    setAnchor(start)
  }
  function capture(target: HTMLTextAreaElement) {
    const { selectionStart: start, selectionEnd: end } = target
    if (start !== end) select(file.body.slice(start, end), start)
  }
  function add() {
    if (!detail.trim() || notes.length >= 50 || quote.length > 2000) return
    setNotes([{ id: crypto.randomUUID(), quote, anchor, detail: detail.trim(), severity }, ...notes])
    setDetail('')
    select('')
    priority('check')
    panelDirty(true)
  }
  function close() {
    if (clean()) show(null)
  }
  function save() {
    void task.run(async () => {
      const name = await window.hq.exportFile(w.key, 'feedback', null, forReturn(file, author, notes))
      if (name) {
        panelDirty(false)
        show(null)
        tell(uiText('Saved') + ' ' + name)
      }
    })
  }
  return (
    <Dialog title={uiText('Review a copy')} width="wide" close={close} locked={task.busy}>
      <div className="dialog-body">
        <div className="exchange">
          <section>
            <h3>{file.title}</h3>
            <small>
              {uiText(kinds[file.kind])}
              {' ' + uiText('· Read-only copy')}
            </small>
            {file.subject && <p>{file.subject}</p>}
            <Textarea
              aria-label={uiText('Review text')}
              className="review-text"
              readOnly
              value={file.body}
              onSelect={(e) => capture(e.currentTarget)}
              onKeyUp={(e) => capture(e.currentTarget)}
              onMouseUp={(e) => capture(e.currentTarget)}
              onBlur={(e) => capture(e.currentTarget)}
            />
            <p className="hint">
              {uiText('Select text to pin a comment or leave the selection empty for a general note.')}
            </p>
          </section>
          <section>
            <Field label={uiText('Reviewing as')}>
              <Input value={author} maxLength={54} onChange={(e) => setAuthor(e.target.value)} />
            </Field>
            <Field label={uiText('Priority')}>
              <NativeSelect
                className="w-full"
                value={severity}
                onChange={(e) => priority(e.target.value as typeof severity)}
              >
                <option value="check">{uiText('Check')}</option>
                <option value="tip">{uiText('Suggestion')}</option>
                <option value="blocker">{uiText('Blocker')}</option>
              </NativeSelect>
            </Field>
            {quote && (
              <div className="quote-row">
                <blockquote>
                  {quote.slice(0, 240)}
                  {quote.length > 240 ? '…' : ''}
                </blockquote>
                <IconButton label={uiText('Clear selection')} onClick={() => select('')}>
                  <X />
                </IconButton>
              </div>
            )}
            {quote.length > 2000 && (
              <Alert>{uiText('Select a shorter passage, up to 2,000 characters.')}</Alert>
            )}
            <Field label={uiText('Comment')}>
              <Textarea
                rows={4}
                maxLength={3000}
                value={detail}
                onChange={(e) => {
                  setDetail(e.target.value)
                  panelDirty(!!e.target.value || !!notes.length)
                }}
              />
            </Field>
            <Button
              skin="line"
              disabled={!detail.trim() || quote.length > 2000 || notes.length >= 50}
              onClick={add}
            >
              <MessageSquarePlus />
              {uiText('Add to feedback')}
            </Button>
            {notes.map((n, i) => (
              <div className="history-item" key={n.id}>
                <div className="section-head">
                  <b>
                    {n.severity === 'tip'
                      ? uiText('Suggestion')
                      : n.severity === 'check'
                        ? uiText('Check')
                        : uiText('Blocker')}
                  </b>
                  <IconButton
                    label={uiText('Remove note')}
                    onClick={() => {
                      setNotes(notes.filter((_, j) => i !== j))
                      panelDirty(notes.length > 1 || !!detail)
                    }}
                  >
                    <X />
                  </IconButton>
                </div>
                {n.quote && <blockquote>{n.quote}</blockquote>}
                <p>{n.detail}</p>
              </div>
            ))}
          </section>
        </div>
        <p className="hint">
          {uiText(
            'The return file includes your role, comments, selected quotes and the draft title. Share it with the author privately. It carries no approval.',
          )}
        </p>
        {task.error && <Alert>{task.error}</Alert>}
      </div>
      <Footer cancel={close}>
        <Button
          skin="primary"
          disabled={task.busy || !author.trim() || !notes.length || !!detail.trim()}
          onClick={save}
        >
          <Download />
          {uiText('Save feedback (')}
          {notes.length})
        </Button>
      </Footer>
    </Dialog>
  )
}

function ImportFeedback({ file }: { file: FeedbackFile }) {
  const { w, go, change, setActive, setTab, setCollapsed, tell } = useDesk()
  const d = w.drafts.find((d) => d.id === file.id)
  const [omitted, setOmitted] = useState<string[]>([])
  const list = d ? planFeedback(file, d) : []
  const pending = list.filter((r) => !r.duplicate && !omitted.includes(r.c.id)).map((r) => r.c)
  const locked = !d || onHold(d, w) || d.state === 'archived'
  const tooMany = !!d && d.comments.length + pending.length > 200
  function accept() {
    if (!d || locked || !pending.length || tooMany) return
    change({ comments: [...pending, ...d.comments] }, 'Before imported feedback', d.id)
    go('editor', d.id)
    setActive(pending[0].id)
    setTab('review')
    setCollapsed(false)
    tell(
      uiText('Imported') +
        ' ' +
        pending.length +
        (pending.length === 1 ? ' ' + uiText('comment') : ' ' + uiText('comments')),
    )
  }
  return (
    <Dialog title={uiText('Import feedback')} width="large">
      <div className="dialog-body">
        <h3>{file.title}</h3>
        <p>
          {uiText('Reviewer listed as') + ' '}
          {file.author}
          {uiText('. Check who sent the file. Importing adds comments only.')}
        </p>
        {!d ? (
          <Alert>{uiText('Open the original team workspace to match this draft.')}</Alert>
        ) : locked ? (
          <Alert>{uiText('This draft is on hold or archived. Feedback cannot be added.')}</Alert>
        ) : (
          <>
            {d.revision !== file.revision && (
              <p>
                {uiText(
                  'The draft changed after export. Only unique matches are pinned to the current text. Other quotes go to Closed as earlier wording.',
                )}
              </p>
            )}
            {list.map(({ c, duplicate, stale }) => (
              <div className="history-item" key={c.id}>
                <Toggle
                  disabled={duplicate}
                  checked={!duplicate && !omitted.includes(c.id)}
                  onChange={(checked) =>
                    setOmitted(checked ? omitted.filter((id) => id !== c.id) : [...omitted, c.id])
                  }
                >
                  <b>
                    {c.severity === 'tip'
                      ? uiText('Suggestion')
                      : c.severity === 'check'
                        ? uiText('Check')
                        : uiText('Blocker')}
                  </b>{' '}
                  {duplicate
                    ? ' ' + uiText('· Already imported')
                    : stale
                      ? ' ' + uiText('· Earlier wording')
                      : ''}
                </Toggle>
                {c.quote && <blockquote>{c.quote}</blockquote>}
                <p>{c.detail}</p>
              </div>
            ))}
            {tooMany && (
              <Alert>
                {uiText('This draft has room for') + ' '}
                {200 - d.comments.length}
                {' ' + uiText('more comments. Select fewer notes.')}
              </Alert>
            )}
          </>
        )}
      </div>
      <Footer>
        <Button skin="primary" disabled={locked || !pending.length || tooMany} onClick={accept}>
          <Check />
          {uiText('Import comments (')}
          {pending.length})
        </Button>
      </Footer>
    </Dialog>
  )
}
export function ExchangeDialog({ file }: { file: Exchange }) {
  return file.type === 'feedback' ? <ImportFeedback file={file} /> : <ReviewCopy file={file} />
}
