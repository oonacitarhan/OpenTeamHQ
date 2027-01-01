import { NativeSelect } from '@/kit/native-select'
import { Input } from '@/kit/input'
import { local, locale, t as uiText } from './i18n'
import { useEffect, useState } from 'react'
import { diffWordsWithSpace } from 'diff'
import {
  ArrowRight,
  AtSign,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  ClipboardCheck,
  Ellipsis,
  File,
  FileClock,
  History,
  Link2,
  LockKeyhole,
  MessageSquarePlus,
  PanelRightClose,
  PanelRightOpen,
  Paperclip,
  Plus,
  RotateCcw,
  Save,
  SendHorizontal,
  Undo2,
  UserRound,
  X,
  Archive,
  ArchiveRestore,
  FolderOpen,
  Pencil,
  UserRoundX,
} from 'lucide-react'
import {
  byName,
  characterCount,
  findSponsor,
  impactRules,
  snapshot,
  stamp,
  states,
  wordCount,
  type Comment,
  type Draft,
} from '../shared/model'
import { uncheckedNumbers } from '../shared/claims'
import { applyEdit, locate, onHold, review, selectedEvents } from '../shared/review'
import { useDesk, type Tab } from './desk'
import {
  ActionMenu,
  Alert,
  Button,
  Count,
  dateLabel,
  Empty,
  Field,
  IconButton,
  MenuItem,
  timeLabel,
  Toggle,
} from './common'
import { Writer } from './writer'
import { PastDecline } from './compose'

function Headers({ d, locked }: { d: Draft; locked: boolean }) {
  const { change } = useDesk()
  const [sender, showSender] = useState(!d.from)
  return (
    <div className="mail-headers">
      {(['from', 'to', 'cc', 'subject'] as const)
        .filter((k) => k !== 'from' || sender)
        .map((key) => (
          <div className="mail-row" key={key} data-kind={key}>
            <label htmlFor={key}>
              {uiText({ from: 'From', to: 'To', cc: 'Cc', subject: 'Subject' }[key])}
            </label>
            <textarea
              rows={1}
              id={key}
              name={key}
              readOnly={locked}
              spellCheck="false"
              autoComplete="off"
              maxLength={500}
              value={d[key]}
              onChange={(e) => change({ [key]: e.target.value.replace(/[\r\n]+/g, ' ') })}
              placeholder={
                {
                  from: 'Team mailbox',
                  to: 'Sponsor role address',
                  cc: 'Mentor or monitored team mailbox',
                  subject: 'Add a subject',
                }[key]
              }
            />
            {key === 'to' && (
              <button
                className="from-action"
                onClick={() => showSender(!sender)}
                title={d.from || uiText('Team mailbox')}
              >
                <AtSign size={13} />
                {' ' + uiText('From') + ' '}
                <ChevronDown size={12} />
              </button>
            )}
          </div>
        ))}
    </div>
  )
}
const severityNames = { blocker: 'Blocker', check: 'Check', tip: 'Suggestion' }
function Finding({
  c,
  i,
  selected,
  select,
  d,
}: {
  c: Comment
  i: number
  selected: boolean
  select: () => void
  d: Draft
}) {
  const [reply, setReply] = useState('')
  const [talk, setTalk] = useState(false)
  const { change, show, commentDecision, operator, run, go, w } = useDesk()
  const thread = d.messages.filter((m) => m.ref === c.id)
  const fieldIssue = c.id.startsWith('local-field-')
  const selector =
    c.detail === 'Write the draft first.'
      ? '.cm-content'
      : c.detail.includes('recipient address')
        ? '#to'
        : c.detail.includes('monitored team mailbox')
          ? '#cc'
          : c.detail.includes('email subject')
            ? '#subject'
            : c.detail.includes('everyone pictured') || c.detail.includes('latest conversation')
              ? '.paper .toggle input'
              : ''
  const navigate = () => {
    if (selector) {
      const control = document.querySelector<HTMLElement>(selector)
      if (control) {
        control.focus()
        control.scrollIntoView({ block: 'center' })
        return
      }
    }
    show({ type: 'metadata' })
  }
  function discuss() {
    if (!reply.trim()) return
    change({
      messages: [...d.messages, { text: reply.trim(), ref: c.id, at: stamp(), by: operator }].slice(
        -400,
      ),
    })
    setReply('')
  }
  const canApply = c.suggestion && locate(c, d.body) >= 0 && d.state !== 'archived' && !onHold(d, w)
  return (
    <article className={'finding ' + c.severity + (selected ? ' selected' : '')} data-finding={c.id}>
      <button className="finding-focus" aria-expanded={selected} onClick={select}>
        <strong>{c.id.startsWith('local-') ? uiText(c.title) : c.title}</strong>
        <span className="finding-meta">
          <span className="pin-number">{i + 1}</span>
          <b>{uiText(severityNames[c.severity])}</b>
          <span className="source">{c.id.startsWith('local-') ? uiText(c.source) : c.source}</span>
        </span>
        {!selected && (
          <span className="snippet">
            {c.quote ? '“' + c.quote + '”' : c.id.startsWith('local-') ? uiText(c.detail) : c.detail}
          </span>
        )}
      </button>
      {selected && (
        <div className="finding-content">
          <p>{c.id.startsWith('local-') ? uiText(c.detail) : c.detail}</p>
          {c.suggestion && (
            <div className="replacement">
              <del>{c.quote}</del>
              <ArrowRight />
              <ins>{c.suggestion}</ins>
            </div>
          )}
          {c.id === 'local-promise' && (
            <Button skin="quiet" onClick={() => go('brief', '', 'tiers')}>
              {uiText('See sponsor benefits')}
              <ArrowRight />
            </Button>
          )}
          {thread.map((m, i) => (
            <div key={i} className="reply">
              <b>{m.by}</b> {m.text}
            </div>
          ))}
          {talk && (
            <form
              className="reply-form"
              onSubmit={(e) => {
                e.preventDefault()
                discuss()
              }}
            >
              <Input
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder={uiText('Add a team note')}
                aria-label={uiText('Team note')}
                maxLength={1000}
                autoFocus
              />
              <IconButton label={uiText('Save team note')} type="submit" disabled={!reply.trim()}>
                <SendHorizontal />
              </IconButton>
            </form>
          )}
          <div className="finding-actions">
            {fieldIssue ? (
              <Button skin="line" onClick={navigate}>
                {selector ? uiText('Go to field') : uiText('Details')}
              </Button>
            ) : (
              <>
                {canApply && (
                  <Button
                    skin="primary"
                    onClick={() => run(() => commentDecision(c.id, 'applied', '', applyEdit(d, c)))}
                  >
                    {uiText('Apply')}
                  </Button>
                )}
                <Button
                  skin={canApply ? 'plain' : 'line'}
                  onClick={() => commentDecision(c.id, 'resolved')}
                >
                  <Check />
                  {uiText('Resolve')}
                </Button>
                <Button onClick={() => show({ type: 'dismiss', id: c.id })}>{uiText('Dismiss')}</Button>
              </>
            )}
            <IconButton label={uiText('Discuss this comment')} onClick={() => setTalk(!talk)}>
              <MessageSquarePlus />
            </IconButton>
          </div>
        </div>
      )}
    </article>
  )
}
function ReviewList({ d, jump }: { d: Draft; jump: (id: string) => void }) {
  const { w, active, setActive, change, show } = useDesk()
  const { open, stale, comments } = review(d, w)
  const unchecked = uncheckedNumbers(d.body, w.team.number)
  const [closed, setClosed] = useState(false)
  const focus = open.some((c) => c.id === active) ? active : open[0]?.id
  const index = open.findIndex((c) => c.id === focus)
  useEffect(() => {
    if (active) setClosed(false)
  }, [active])
  const move = (by: number) => {
    if (open.length) jump(open[(index + by + open.length) % open.length].id)
  }
  return (
    <>
      <div className="inspector-tools">
        <div className="switcher">
          <button aria-pressed={!closed} onClick={() => setClosed(false)}>
            {uiText('Open') + ' '}
            <Count value={open.length} />
          </button>
          <button aria-pressed={closed} onClick={() => setClosed(true)}>
            {uiText('Closed') + ' '}
            <Count value={d.decisions.length + stale.length} />
          </button>
        </div>
        {!closed && (
          <div className="row compact">
            <IconButton
              label={uiText('Previous comment')}
              disabled={open.length < 2}
              onClick={() => move(-1)}
            >
              <ChevronLeft />
            </IconButton>
            <IconButton
              label={uiText('Next comment')}
              disabled={open.length < 2}
              onClick={() => move(1)}
            >
              <ChevronRight />
            </IconButton>
          </div>
        )}
      </div>
      <div className="issues-scroll">
        {!closed ? (
          <>
            {!!unchecked.length && (
              <p className="hint">
                {uiText('Numbers not checked ({0}): {1}', unchecked.length, unchecked.join(' · '))}
              </p>
            )}
            {open.map((c, i) => (
              <Finding
                key={c.id}
                d={d}
                c={c}
                i={i}
                selected={c.id === focus}
                select={() => jump(c.id)}
              />
            ))}
            {!open.length && (
              <Empty
                icon={CircleCheck}
                title={uiText('No open comments')}
                action={
                  <Button skin="line" onClick={() => show({ type: 'comment' })}>
                    <Plus />
                    {uiText('Add a comment')}
                  </Button>
                }
              >
                {uiText(
                  unchecked.length
                    ? 'Some numbers could not be checked. Compare them with the evidence yourself.'
                    : 'Local checks are clear. A person should still check the wording and evidence.',
                )}
              </Empty>
            )}
          </>
        ) : (
          <>
            {d.decisions.map((a, i) => (
              <div className="history-item" key={a.id + i}>
                <small>
                  {timeLabel(a.at)} · {a.by}
                </small>
                <strong>{a.title}</strong>
                <p>
                  {a.action}
                  {a.reason ? ' · ' + a.reason : ''}
                </p>
                {a.quote && <blockquote>{a.quote}</blockquote>}
                {a.action !== 'applied' &&
                comments.some(
                  (c) =>
                    c.id === a.id &&
                    c.title === a.title &&
                    c.quote === a.quote &&
                    (!a.detail || a.detail === c.detail) &&
                    (!c.quote || locate(c, d.body) >= 0),
                ) ? (
                  <Button
                    skin="quiet"
                    onClick={() => {
                      change({ decisions: d.decisions.filter((_, n) => n !== i) })
                      setClosed(false)
                      setActive(a.id)
                    }}
                  >
                    <Undo2 />
                    {uiText('Reopen')}
                  </Button>
                ) : (
                  <small>{uiText('Earlier version')}</small>
                )}
              </div>
            ))}
            {stale.map((c) => (
              <div className="history-item" key={c.id}>
                <small>{uiText('Earlier wording')}</small>
                <strong>{c.id.startsWith('local-') ? uiText(c.title) : c.title}</strong>
                <blockquote>{c.quote}</blockquote>
                <p>{c.id.startsWith('local-') ? uiText(c.detail) : c.detail}</p>
              </div>
            ))}
            {!d.decisions.length && !stale.length && (
              <Empty icon={History} title={uiText('No closed comments')}>
                {uiText('Resolved comments, dismissals and older wording will appear here.')}
              </Empty>
            )}
          </>
        )}
      </div>
    </>
  )
}
function Sources({ d }: { d: Draft }) {
  const { w, change, go, show } = useDesk()
  const sponsor = findSponsor(d, w)
  const grant = w.data.grants.find((g) => d.grantId === g.grant_id)
  const [search, setSearch] = useState('')
  const events = selectedEvents(d, w)
  const disabled = onHold(d, w) || d.state === 'archived'
  return (
    <section className="sources issues-scroll">
      <h3>{uiText('Linked records')}</h3>
      {!sponsor && !grant && !events.length && (
        <p>{uiText('No records linked. Select the activities behind your claims below.')}</p>
      )}
      {sponsor && (
        <button
          className="record-link"
          onClick={() => show({ type: 'row', table: 'sponsors', id: sponsor.sponsor_id })}
        >
          <small>
            {sponsor.sponsor_id} · {uiText(byName(sponsor.stage))}
          </small>
          <strong>{sponsor.organization}</strong>
          <span>{sponsor.warm_angle || sponsor.next_action}</span>
        </button>
      )}
      {grant && (
        <button
          className="record-link"
          onClick={() => show({ type: 'row', table: 'grants', id: grant.grant_id })}
        >
          <small>
            {grant.grant_id} · {uiText(byName(grant.status))}
          </small>
          <strong>{grant.grant_name}</strong>
          <span>{grant.requirements_summary}</span>
        </button>
      )}
      {events.map((e) => (
        <button
          className="record-link"
          key={e.event_id}
          onClick={() => show({ type: 'row', table: 'events', id: e.event_id })}
        >
          <small>
            {e.evidence_id} · {dateLabel(e.date, true)}
          </small>
          <strong>{e.title}</strong>
          <span>
            {e.people_reached || uiText('Unknown')}
            {' ' + uiText('people ·') + ' '}
            {e.hours || uiText('Unknown')}
            {' ' + uiText('hours')}
          </span>
          <span>{e.verification_notes}</span>
        </button>
      ))}
      <h3>{uiText('Activity evidence')}</h3>
      <Input
        placeholder={uiText('Find activity or evidence ID')}
        aria-label={uiText('Find evidence')}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <div className="evidence-checks">
        {w.data.events
          .filter((r) => (r.title + ' ' + r.evidence_id).toLowerCase().includes(search.toLowerCase()))
          .map((e) => (
            <Toggle
              key={e.event_id}
              disabled={disabled}
              checked={d.eventIds.includes(e.event_id)}
              onChange={(checked) =>
                change({
                  eventIds: checked
                    ? [...d.eventIds, e.event_id]
                    : d.eventIds.filter((k) => k !== e.event_id),
                })
              }
            >
              {e.title} <small>{e.evidence_id}</small>
            </Toggle>
          ))}
      </div>
      <Button skin="quiet" onClick={() => show({ type: 'row', table: 'events' })}>
        <Plus />
        {uiText('Log activity')}
      </Button>
      <hr />
      <Button skin="line" onClick={() => go('brief')}>
        {uiText('Open team brief')}
        <ArrowRight />
      </Button>
    </section>
  )
}
export function Diff({ before, after }: { before: string; after: string }) {
  const parts = diffWordsWithSpace(before, after, { timeout: 220 })
  return (
    <div className="diff">
      {parts
        ? parts.map((v, i) =>
            v.added ? (
              <ins key={i}>{v.value}</ins>
            ) : v.removed ? (
              <del key={i}>{v.value}</del>
            ) : (
              <span key={i}>{v.value}</span>
            ),
          )
        : after}
    </div>
  )
}
function HistoryPanel({ d }: { d: Draft }) {
  const { show, change, tell } = useDesk()
  const save = () => {
    change({}, 'Saved version')
    tell(uiText('Version saved'))
  }
  return (
    <div className="issues-scroll history-panel">
      <Button skin="line" onClick={save}>
        <Save />
        {uiText('Save this version')}
      </Button>
      <p>{uiText('Up to 40 snapshots per draft. Compare an earlier version before restoring it.')}</p>
      {d.history.map((h, i) => (
        <div className="history-item" key={h.at}>
          <small>
            {timeLabel(h.at)} · {h.by}
          </small>
          <strong>{uiText(h.label)}</strong>
          <p>
            {wordCount(h.content.body)}
            {' ' + uiText('words')}
          </p>
          {JSON.stringify(snapshot(d)) === JSON.stringify(h.content) ? (
            <small>{uiText('Matches current draft')}</small>
          ) : (
            <Button skin="quiet" onClick={() => show({ type: 'restore', index: i })}>
              <RotateCcw />
              {uiText('Compare and restore')}
            </Button>
          )}
        </div>
      ))}
      <div className="history-item">
        <small>{timeLabel(d.created)}</small>
        <strong>{uiText('Draft created')}</strong>
      </div>
      {!!d.messages.length && (
        <>
          <h3>{uiText('Review notes')}</h3>
          {[...d.messages].reverse().map((m, i) => (
            <div key={m.at + i} className="history-item">
              <small>
                {timeLabel(m.at)} · {m.by}
              </small>
              <strong>
                {m.ref === 'status'
                  ? uiText('Status change')
                  : m.ref === 'AI'
                    ? uiText('AI response')
                    : (d.comments.find((c) => c.id === m.ref)?.title ??
                      d.decisions.find((c) => c.id === m.ref)?.title ??
                      uiText('Team note'))}
              </strong>
              <p className="review-message">{m.text}</p>
            </div>
          ))}
        </>
      )}
    </div>
  )
}
export function EditorScreen() {
  const {
    w,
    draft,
    tab,
    setTab,
    selection,
    setSelection,
    change,
    show,
    active,
    setActive,
    run,
    collapsed,
    setCollapsed,
    openReview,
    shareDraft,
    tell,
  } = useDesk()
  const d = draft!
  const [jump, setJump] = useState(0)
  const { open } = review(d, w)
  const hold = onHold(d, w),
    locked = hold || d.state === 'archived'
  const focus = (open.find((c) => c.id === active) || open[0])?.id ?? ''
  const sponsor = findSponsor(d, w)
  function focusOn(id: string, fromEditor = false) {
    setActive(id)
    setTab('review')
    setCollapsed(false)
    if (!fromEditor) setJump((x) => x + 1)
    requestAnimationFrame(() =>
      document
        .querySelector('[data-finding="' + CSS.escape(id) + '"]')
        ?.scrollIntoView({ block: 'nearest' }),
    )
  }
  function note() {
    show({ type: 'comment' })
  }
  function meta() {
    show({ type: 'metadata' })
  }
  async function addFiles() {
    const files = await window.hq.attachments()
    if (files.length) change({ attachments: [...new Set([...d.attachments, ...files])].slice(0, 30) })
  }
  const tabs: Record<Tab, string> = { review: 'Review', sources: 'Sources', history: 'History' }
  return (
    <div className={'edit-area' + (collapsed ? ' focus-mode' : '')}>
      <section className="draft-pane" aria-label={uiText('Draft editor')}>
        <div className="paper-scroll">
          <div className="paper">
            <div className="title-row">
              <h1>
                <button onClick={meta} title={uiText('Edit draft details')}>
                  {d.title || uiText('Untitled draft')}
                </button>
              </h1>
              <ActionMenu title={<Ellipsis />} className="more" label={uiText('Draft actions')}>
                <MenuItem onClick={meta}>
                  <Pencil />
                  {uiText('Edit details')}
                </MenuItem>
                <MenuItem onClick={() => run(openReview)}>
                  <FolderOpen />
                  {uiText('Open review file')}
                </MenuItem>
                {w.sharedIds.includes(d.id) && (
                  <MenuItem onClick={() => run(() => shareDraft(false))}>
                    <UserRoundX />
                    {uiText('Stop sharing')}
                  </MenuItem>
                )}
                <MenuItem onClick={() => change({}, 'Saved version')}>
                  <FileClock />
                  {uiText('Save version')}
                </MenuItem>
                <MenuItem
                  onClick={() =>
                    show({ type: 'status', state: d.state === 'archived' ? 'editing' : 'archived' })
                  }
                >
                  {d.state === 'archived' ? <ArchiveRestore /> : <Archive />}
                  {d.state === 'archived' ? uiText('Return to drafts') : uiText('Archive draft')}
                </MenuItem>
              </ActionMenu>
              {collapsed && (
                <IconButton label={uiText('Show review')} onClick={() => setCollapsed(false)}>
                  <PanelRightOpen />
                </IconButton>
              )}
            </div>
            <div className="metadata">
              <ActionMenu
                label={uiText('Review status')}
                title={
                  <>
                    <span className={'dot ' + d.state} />
                    {uiText(states[d.state])}
                  </>
                }
                align="start"
              >
                {(Object.keys(states) as Draft['state'][])
                  .filter((s) => s !== d.state)
                  .map((s) => (
                    <MenuItem key={s} disabled={hold} onClick={() => show({ type: 'status', state: s })}>
                      <span className={'dot ' + s} />
                      {uiText(states[s])}
                    </MenuItem>
                  ))}
              </ActionMenu>
              <button onClick={meta}>
                <UserRound />
                {d.owner}
              </button>
              <button onClick={meta}>
                <CalendarDays />
                {d.due
                  ? uiText('Due') +
                    ' ' +
                    // Today, tomorrow and yesterday are the only labels without a digit.
                    dateLabel(d.due).replace(/^\D+$/, (v) => v.toLocaleLowerCase(locale()))
                  : uiText('Set date')}
              </button>
              {sponsor && (
                <button
                  onClick={() => {
                    setTab('sources')
                    setCollapsed(false)
                  }}
                >
                  <Link2 />
                  {sponsor.organization}
                </button>
              )}
            </div>
            {sponsor && <PastDecline row={sponsor} />}
            {hold && (
              <Alert>
                {uiText(
                  'Contact is on hold or the source is missing. This draft is read-only. Check the original pipeline with the mentor.',
                )}
              </Alert>
            )}
            {d.outdated && (
              <Alert>
                {uiText(
                  'The draft, comments or linked sources changed. Check this version again before handoff.',
                )}
              </Alert>
            )}
            {d.state === 'archived' && (
              <p className="hint">
                <LockKeyhole />
                {uiText('Archived. Return to drafts to edit.')}
              </p>
            )}
            {d.kind === 'sponsor' && <Headers d={d} locked={locked} />}
            <Writer
              value={d.body}
              edit={(body) => change({ body })}
              editable={!locked}
              comments={open}
              active={focus}
              jump={jump}
              select={(id) => focusOn(id, true)}
              selected={setSelection}
              tooLong={() => tell(uiText('This edit exceeds 50,000 characters. Try a shorter passage.'))}
            />
            {d.kind === 'social' && (
              <Toggle
                checked={d.consentChecked}
                disabled={locked}
                onChange={(v) => change({ consentChecked: v })}
              >
                {uiText('Photo permissions checked, or no one is pictured.')}
              </Toggle>
            )}
            {d.kind === 'sponsor' && !d.historyChecked && (
              <Toggle checked={false} onChange={(v) => change({ historyChecked: v })} disabled={locked}>
                {uiText('I checked the latest exchange, including Sent, with the relationship owner.')}
              </Toggle>
            )}
            {d.kind === 'impact' && (
              <Field
                label={uiText('Essay question')}
                hint={uiText(
                  'Up to {0} characters, including spaces. Submissions close {1} (your local time).',
                  impactRules.characterLimit.toLocaleString(locale()),
                  new Date(impactRules.deadline).toLocaleString(locale(), {
                    dateStyle: 'long',
                    timeStyle: 'short',
                  }),
                )}
              >
                <NativeSelect
                  className="w-full"
                  value={d.question ?? ''}
                  disabled={locked}
                  onChange={(e) => change({ question: e.target.value || undefined })}
                >
                  <option value="">{uiText('Choose a question')}</option>
                  {impactRules.questions.map((q) => (
                    <option key={q.id} value={q.id}>
                      {local(q.en, q.tr)}
                    </option>
                  ))}
                </NativeSelect>
              </Field>
            )}
            {d.kind === 'impact' && (
              <p className="hint">
                {uiText('Keep this in your own words. Document any AI assistance before submission.')}
              </p>
            )}
            <div className="attachments">
              {d.attachments.map((name) => (
                <div className="attachment" key={name}>
                  <File />
                  {name}
                  {!locked && (
                    <IconButton
                      label={uiText('Remove') + ' ' + name}
                      onClick={() => change({ attachments: d.attachments.filter((x) => x !== name) })}
                    >
                      <X />
                    </IconButton>
                  )}
                </div>
              ))}
              {!locked && (
                <Button
                  onClick={() => run(addFiles)}
                  title={uiText('Record filenames for review. File contents stay on disk.')}
                >
                  <Paperclip />
                  {uiText('Add attachment names')}
                </Button>
              )}
            </div>
          </div>
        </div>
        <footer className="editor-foot">
          <span>
            {wordCount(d.body)}
            {' ' + uiText('words')}
          </span>
          <span>
            {characterCount(d.body).toLocaleString('en-US')}
            {' ' + uiText('characters')}
          </span>
          <Button disabled={locked} onClick={note}>
            <MessageSquarePlus />
            {selection.text ? uiText('Comment on selection') : uiText('Add comment')}
          </Button>
        </footer>
      </section>
      {!collapsed && (
        <aside className="inspector" aria-label={uiText('Review panel')}>
          <div className="tabs">
            {(Object.keys(tabs) as Tab[]).map((t) => (
              <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>
                {uiText(tabs[t])}
                {t === 'review' && !!open.length && <Count value={open.length} />}
              </button>
            ))}
            <IconButton label={uiText('Hide review')} onClick={() => setCollapsed(true)}>
              <PanelRightClose />
            </IconButton>
          </div>
          {tab === 'review' ? (
            <ReviewList d={d} jump={focusOn} />
          ) : tab === 'sources' ? (
            <Sources d={d} />
          ) : (
            <HistoryPanel d={d} />
          )}
          <footer className="inspector-foot">
            <Button
              skin="line"
              disabled={locked}
              onClick={() =>
                show({
                  type: 'status',
                  state:
                    d.state === 'review' ? 'reviewed' : d.state === 'reviewed' ? 'editing' : 'review',
                })
              }
            >
              <ClipboardCheck />
              {d.state === 'review'
                ? uiText('Record human review')
                : d.state === 'reviewed'
                  ? uiText('Reopen for editing')
                  : uiText('Prepare for review')}
              <ArrowRight />
            </Button>
            {d.state === 'reviewed' && (
              <small>
                {uiText('Checked by') + ' '}
                {d.reviewedBy}
              </small>
            )}
          </footer>
        </aside>
      )}
    </div>
  )
}
