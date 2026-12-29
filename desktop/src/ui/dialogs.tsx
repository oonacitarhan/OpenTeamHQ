import { NativeSelect } from '@/kit/native-select'
import { Textarea } from '@/kit/textarea'
import { Input } from '@/kit/input'
import { t as uiText } from './i18n'
import { useState } from 'react'
import { Command } from 'cmdk'
import { TeamFields, teamFor } from './welcome'
import { errorMessage, language } from './i18n'
import { validNumber } from '../../../registry/client.mjs'
import { ListingOptions, useListingStep, PolicyLinks } from './sharing'
import {
  ArrowRight,
  Check,
  ClipboardCopy,
  CornerDownLeft,
  Download,
  File,
  FileText,
  FolderOpen,
  FolderPlus,
  Mail,
  MessageSquarePlus,
  RotateCcw,
  Search,
  UsersRound,
} from 'lucide-react'
import { stamp, kinds, states, tables, linkedVersions, type Draft, type Team } from '../shared/model'
import type { Format } from '../shared/bridge'
import { blockers, onHold, review, selectedEvents } from '../shared/review'
import { normal } from '../shared/records'
import { useDesk } from './desk'
import {
  Alert,
  Button,
  Dialog,
  Field,
  Footer,
  icons,
  pageIcons,
  tableOrder,
  Toggle,
  useTask,
} from './common'
import { GapDialog } from './gaps'
import { RowDialog } from './row-dialog'
import { Compose } from './compose'
import { Diff } from './editor'
import { ExchangeDialog } from './exchange'
import { forTeam, sameCopy, type TeamCopy } from '../shared/exchange'

function WorkspaceDialog() {
  const { w, switchTeam, reports, setupTeam } = useDesk()
  const [create, setCreate] = useState(false)
  const { choice, start, choose, back } = useListingStep()
  const [team, setTeam] = useState<Team>(() => teamFor(setupTeam, language()))
  const task = useTask()
  return (
    <Dialog
      title={
        choice
          ? uiText('Team number sharing')
          : create
            ? uiText('Create a team workspace')
            : uiText('Workspaces')
      }
      width="medium"
      locked={task.busy}
    >
      {!create ? (
        <div className="dialog-body">
          {w && (
            <div className="current-space">
              <strong>{w.team.name}</strong>
              <small>{w.demo ? uiText('Fictional practice records') : w.folder}</small>
            </div>
          )}
          <p>
            {uiText(
              'Choose a private folder on your computer. Anyone with access to this folder can read its files.',
            )}
          </p>
          <div className="options">
            <button
              onClick={() => {
                setCreate(true)
                task.setError('')
              }}
            >
              <FolderPlus />
              <span>
                <strong>{uiText('Create team workspace')}</strong>
                <small>{uiText('Start a clean folder with your team number.')}</small>
              </span>
              <ArrowRight />
            </button>
            <button onClick={() => task.run(() => switchTeam('open'))}>
              <FolderOpen />
              <span>
                <strong>{uiText('Open existing folder')}</strong>
                <small>{uiText('Select an OpenTeamHQ folder with team-hq.yaml.')}</small>
              </span>
              <ArrowRight />
            </button>
            {(!w?.demo || (w.team.language === 'tr') !== (language() === 'tr')) && (
              <button onClick={() => task.run(() => switchTeam('demo'))}>
                <FileText />
                <span>
                  <strong>{uiText('Practice with the demo team')}</strong>
                  <small>{uiText('Explore examples without changing team records.')}</small>
                </span>
                <ArrowRight />
              </button>
            )}
          </div>
          {task.error && <Alert>{task.error}</Alert>}
        </div>
      ) : (
        <form
          key={choice ? 'report' : 'team'}
          onSubmit={(e) => {
            e.preventDefault()
            if (!reports || !validNumber(team.number) || !team.name.trim()) return
            if (choice) void task.run(() => switchTeam('create', team, choice))
            else start(reports, team.number)
          }}
        >
          <div className="dialog-body">
            {choice ? (
              <ListingOptions number={team.number} choice={choice} choose={choose} />
            ) : (
              <>
                <div className="before-team">
                  {uiText('Before setup, read') + ' '}
                  <PolicyLinks />
                </div>
                <TeamFields team={team} onChange={setTeam} />
                <p>
                  {team.number && !validNumber(team.number)
                    ? uiText('Use 1 to 5 digits without a leading zero.')
                    : uiText(
                        'Next, choose whether to share your team number and where to save your private workspace.',
                      )}
                </p>
              </>
            )}
            {task.error && <Alert>{task.error}</Alert>}
          </div>
          <div className="dialog-foot">
            <Button
              disabled={task.busy}
              onClick={() => {
                if (choice) back()
                else setCreate(false)
                task.setError('')
              }}
            >
              {uiText('Back')}
            </Button>
            <Button
              type="submit"
              skin="primary"
              disabled={task.busy || !reports || !team.name.trim() || !validNumber(team.number)}
            >
              {choice ? (
                <>
                  <FolderPlus />
                  {uiText('Choose location')}
                </>
              ) : (
                <>
                  {uiText('Continue')}
                  <ArrowRight />
                </>
              )}
            </Button>
          </div>
        </form>
      )}
    </Dialog>
  )
}
function SearchDialog() {
  const { w, go, show, clean } = useDesk()
  const [text, setText] = useState('')
  const results = [
    ...w.drafts.map((d) => ({
      id: d.id,
      title: d.title,
      label: uiText(kinds[d.kind]),
      extra: d.body + ' ' + d.subject,
      Icon: icons[d.kind],
      open: () => go('editor', d.id),
    })),
    ...tableOrder.flatMap((t) =>
      w.data[t].map((r) => {
        const m = tables[t]
        return {
          id: t + r[m.key],
          title: r[m.title],
          label: uiText(m.label) + ' · ' + r[m.key],
          extra: Object.values(r).join(' '),
          Icon: pageIcons[t],
          open: () => {
            if (clean()) show({ type: 'row', table: t, id: r[m.key] })
          },
        }
      }),
    ),
  ]
    .filter((r) => normal(r.title + ' ' + r.label + ' ' + r.extra).includes(normal(text)))
    .slice(0, 40)
  return (
    <Dialog title={uiText('Search workspace')} className="search">
      <Command className="dialog-body" shouldFilter={false} loop label={uiText('Search workspace')}>
        <div className="filter-input">
          <Search />
          <Command.Input
            autoFocus
            value={text}
            onValueChange={setText}
            placeholder={uiText('Draft, sponsor, grant or evidence ID')}
          />
        </div>
        <Command.List className="search-results" label={uiText('Search workspace')}>
          {results.map((r) => (
            <Command.Item key={r.id} value={r.id} onSelect={r.open}>
              <r.Icon />
              <span>
                <strong>{r.title}</strong>
                <small>{r.label}</small>
              </span>
              <CornerDownLeft />
            </Command.Item>
          ))}
        </Command.List>
        {!results.length && <p className="hint">{uiText('No matches. Try a shorter term.')}</p>}
      </Command>
    </Dialog>
  )
}
function Operator() {
  const { operator, w, setOperator, show } = useDesk()
  const [name, setName] = useState(w.shared ? '' : operator)
  return (
    <Dialog title={uiText('Who’s working here?')} width="small" locked={w.shared}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (name.trim()) {
            setOperator(name.trim())
            show(null)
          }
        }}
      >
        <div className="dialog-body">
          <p>
            {uiText(
              'Use a role or first name and subteam for your edits and review notes. Use your own AI account.',
            )}
          </p>
          <Field label={uiText('Working as')}>
            <Input
              autoFocus
              placeholder={uiText('PR lead')}
              autoComplete="off"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={54}
            />
          </Field>
        </div>
        <div className="dialog-foot">
          <Button
            onClick={() => {
              setOperator(uiText('PR lead'))
              show(null)
            }}
          >
            {uiText('Use PR lead')}
          </Button>
          <Button type="submit" skin="primary" disabled={!name.trim()}>
            {uiText('Continue')}
            <ArrowRight />
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
function ExportDialog() {
  const { draft, w, output, show, tell, flush, getDraft, shareDraft } = useDesk()
  const d = draft!
  const [chosen, select] = useState<Format | 'team'>('pdf')
  const [checked, setChecked] = useState(false)
  const shared = w.sharedIds.includes(d.id)
  const onDisk = w.teamCopies.find((c) => c.id === d.id)
  let copyForTeam: TeamCopy | null = null
  let problem = ''
  try {
    copyForTeam = forTeam(d)
  } catch (e) {
    problem = (e as Error).message
  }
  const current = !!onDisk && !!copyForTeam && sameCopy(onDisk, copyForTeam)
  const task = useTask()
  const canEmail =
    d.state === 'reviewed' &&
    !blockers(d, w).length &&
    !review(d, w).open.some((c) => c.severity === 'blocker')
  const choices = [
    {
      id: 'pdf',
      icon: File,
      heading: 'Review packet',
      detail: 'PDF with complete draft, sources and comments.',
    },
    {
      id: 'review',
      icon: MessageSquarePlus,
      heading: 'Review file',
      detail: 'One .othq file for someone to annotate and return. Includes title, subject and body.',
    },
    {
      id: 'team',
      icon: UsersRound,
      heading: 'Share with the team',
      detail: shared
        ? current
          ? 'A copy is in the team folder.'
          : 'The team folder has an earlier or unreadable version.'
        : 'Off. Puts a read-only copy in the team folder, where Git can carry it.',
    },
    {
      id: 'markdown',
      icon: FileText,
      heading: 'Markdown handoff',
      detail: 'An editable copy with review notes and references.',
    },
    {
      id: 'text',
      icon: FileText,
      heading: 'Plain text',
      detail: 'Draft body only, without internal review notes.',
    },
    ...(d.kind === 'sponsor'
      ? [
          {
            id: 'email',
            icon: Mail,
            heading: 'Unsent email',
            detail: canEmail
              ? 'EML with From, To, Cc and subject. Attach files manually.'
              : 'Available after human review and required checks.',
          },
        ]
      : []),
  ] as const
  const copy = async () => {
    if (onHold(d, w)) throw Error(uiText('Contact is on hold.'))
    await flush()
    await window.hq.copyBody(w.key, d.id, getDraft().revision)
    show(null)
    tell(uiText('Body copied'))
  }
  return (
    <Dialog title={uiText('Export draft')}>
      <div className="dialog-body">
        <p>
          {uiText('Save a local copy of') + ' '}
          <b>{d.title}</b>
          {uiText('. Nothing will be sent or published.')}
        </p>
        <div className="options">
          {choices.map((c) => (
            <button
              key={c.id}
              disabled={c.id === 'email' && !canEmail}
              aria-pressed={c.id === chosen}
              onClick={() => select(c.id as Format | 'team')}
            >
              <c.icon />
              <span>
                <strong>{uiText(c.heading)}</strong>
                <small>{uiText(c.detail)}</small>
              </span>
              {c.id === chosen && <Check />}
            </button>
          ))}
        </div>
        {chosen === 'review' && (
          <p>
            {uiText(
              'Share privately. The reviewer opens the .othq file in Drafts → Open review file, even in the demo workspace. Import their feedback from the same menu.',
            )}
          </p>
        )}
        {chosen === 'team' && (
          <>
            <Alert>
              {uiText(
                'This app cannot tell whether your repository is private. Everyone who can open it, and its history, can read this copy.',
              )}
            </Alert>
            <p>
              {uiText(
                'The copy has no recipients, attachments, comments or history. Email addresses and phone numbers in the text are masked. Names and private details are not, so read it first.',
              )}
            </p>
            {problem && <Alert>{errorMessage(problem)}</Alert>}
            {copyForTeam && (
              <Textarea
                className="review-text"
                aria-label={uiText('Copy for the team')}
                readOnly
                rows={6}
                value={[copyForTeam.title, copyForTeam.owner, copyForTeam.subject, copyForTeam.body]
                  .filter(Boolean)
                  .join('\n\n')}
              />
            )}
            <Toggle checked={checked} onChange={setChecked}>
              {uiText('Only our team can open this repository or folder, and I read the copy.')}
            </Toggle>
          </>
        )}
        {d.attachments.length > 0 && (
          <p>
            {uiText(
              'Attachment names appear in review packets. Add the actual files in your email client.',
            )}
          </p>
        )}
        {d.kind === 'impact' && (
          <p>
            {uiText(
              'Keep the final wording student-written and disclose AI assistance under this season’s rules.',
            )}
          </p>
        )}
        {task.error && <Alert>{task.error}</Alert>}
      </div>
      <div className="dialog-foot">
        <Button disabled={task.busy} onClick={() => task.run(copy)}>
          <ClipboardCopy />
          {uiText('Copy body')}
        </Button>
        {chosen === 'team' ? (
          <>
            {shared && (
              <Button disabled={task.busy} onClick={() => task.run(() => shareDraft(false))}>
                {uiText('Stop sharing')}
              </Button>
            )}
            <Button
              skin="primary"
              disabled={task.busy || !checked || !copyForTeam || current || onHold(d, w)}
              onClick={() => task.run(() => shareDraft(true))}
            >
              <UsersRound />
              {shared ? uiText('Update shared copy') : uiText('Share copy')}
            </Button>
          </>
        ) : (
          <Button
            skin="primary"
            disabled={task.busy || onHold(d, w)}
            onClick={() => task.run(() => output(chosen))}
          >
            <Download />
            {task.busy ? uiText('Saving…') : uiText('Save file')}
          </Button>
        )}
      </div>
    </Dialog>
  )
}
function StatusDialog({ state }: { state: Draft['state'] }) {
  const { operator, w, draft, change, show, tell } = useDesk()
  const d = draft!
  const [checked, setChecked] = useState(false)
  const [name, setName] = useState('')
  const reviewing = state === 'reviewed'
  const problems = [
    ...blockers(d, w).map((reason) => uiText(reason)),
    ...review(d, w)
      .open.filter((c) => c.severity === 'blocker' && !c.id.startsWith('local-field'))
      .map((c) => (c.id.startsWith('local-') ? uiText(c.title) : c.title)),
  ]
  const disabled = reviewing
    ? problems.length > 0 || !checked || !name.trim()
    : state === 'review' && !d.body.trim()
  const action = reviewing
    ? 'Record human review'
    : state === 'review'
      ? 'Mark for review'
      : state === 'archived'
        ? 'Archive draft'
        : 'Return to editing'
  return (
    <Dialog title={uiText(action)} width={reviewing || state === 'review' ? 'large' : 'small'}>
      <div className="dialog-body">
        {reviewing || state === 'review' ? (
          <>
            <p>
              {reviewing
                ? uiText(
                    'Record a check completed by a human reviewer. This does not approve sending or publication.',
                  )
                : uiText(
                    'This saves a local review copy. Export a review packet to share it with your mentor.',
                  )}
            </p>
            {problems.length > 0 && (
              <Alert>
                {problems.map((t, i) => (
                  <div key={i}>{uiText(t)}</div>
                ))}
              </Alert>
            )}
            <div className="preview-copy">
              <h3>{d.title}</h3>
              {d.kind === 'sponsor' && (
                <div className="mail-summary">
                  <strong>{uiText('From')}</strong> {d.from}
                  <br />
                  <strong>{uiText('To')}</strong> {d.to}
                  <br />
                  <strong>{uiText('Cc')}</strong> {d.cc}
                  <br />
                  <strong>{uiText('Subject')}</strong> {d.subject}
                </div>
              )}
              <div>{d.body}</div>
              <small>
                {uiText('Attachment checklist ·') + ' '}
                {d.attachments.join(', ') || uiText('None')}
              </small>
              {selectedEvents(d, w).map((e) => (
                <div key={e.event_id}>
                  <b>
                    {e.evidence_id} · {e.title}
                  </b>
                  <br />
                  {e.date} · {e.people_reached || uiText('Unknown')}
                  {' ' + uiText('people ·') + ' '}
                  {e.hours || uiText('Unknown')}
                  {' ' + uiText('hours')}
                  <br />
                  {e.verification_notes}
                </div>
              ))}
              {d.aiUsed && (
                <small>
                  {uiText('AI assistance is recorded in this draft. Check any disclosure requirements.')}
                </small>
              )}
            </div>
            {reviewing && (
              <>
                <Field label={uiText('Reviewer role or first name and subteam')}>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={80}
                    placeholder={uiText('Lead mentor')}
                  />
                </Field>
                <Toggle checked={checked} onChange={setChecked}>
                  {uiText(
                    'I confirm that the named person checked the exact wording, recipients, evidence, permissions and attachment versions.',
                  )}
                </Toggle>
              </>
            )}
          </>
        ) : (
          <p>
            {state === 'archived'
              ? uiText('This draft stays in the archive with all comments and saved versions.')
              : uiText('Editing will clear the current review status and preserve a snapshot.')}
          </p>
        )}
      </div>
      <Footer>
        <Button
          skin="primary"
          disabled={disabled}
          onClick={() => {
            const author = reviewing ? name.trim() : operator
            change(
              {
                state,
                reviewedBy: reviewing ? author : '',
                checkedAt: reviewing ? stamp() : '',
                checkedSources: reviewing ? linkedVersions(d, w) : '',
                checkedContent: '',
                outdated: false,
                messages: [
                  ...d.messages,
                  { ref: 'status', by: author, at: stamp(), text: action },
                ].slice(-400),
              },
              'Before ' + states[state].toLowerCase(),
            )
            tell(uiText('Status updated to') + ' ' + uiText(states[state]))
            show(null)
          }}
        >
          <Check />
          {uiText(action)}
        </Button>
      </Footer>
    </Dialog>
  )
}
export function Popups() {
  const {
    popup,
    show,
    draft,
    w,
    operator,
    change,
    commentDecision,
    selection,
    setTab,
    setActive,
    setCollapsed,
  } = useDesk()
  const [note, setNote] = useState('')
  const [severity, severitySet] = useState<'tip' | 'check' | 'blocker'>('check')
  if (!popup) return null
  if (popup.type === 'exchange') return <ExchangeDialog file={popup.file} />
  if (popup.type === 'workspace') return <WorkspaceDialog />
  if (popup.type === 'operator') return <Operator />
  if (popup.type === 'search') return <SearchDialog />
  if (popup.type === 'row') return <RowDialog table={popup.table} id={popup.id} />
  if (popup.type === 'gap') return <GapDialog id={popup.key} />
  if (popup.type === 'new') return <Compose start={popup} />
  if (!draft) return null
  if (popup.type === 'metadata') return <Compose start={undefined} />
  if (popup.type === 'export') return <ExportDialog />
  if (popup.type === 'status') return <StatusDialog state={popup.state} />
  if (popup.type === 'dismiss') {
    const c = review(draft, w).open.find((c) => c.id === popup.id)
    if (!c) return null
    return (
      <Dialog title={uiText('Dismiss comment')}>
        <div className="dialog-body">
          <h3>{c.id.startsWith('local-') ? uiText(c.title) : c.title}</h3>
          <p>{c.id.startsWith('local-') ? uiText(c.detail) : c.detail}</p>
          <Field
            label={uiText('Why does this not apply?')}
            hint={uiText('The reason stays with this draft. You can include it in the next AI review.')}
          >
            <Textarea
              rows={4}
              autoFocus
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={1200}
            />
          </Field>
        </div>
        <Footer>
          <Button
            skin="primary"
            disabled={!note.trim()}
            onClick={() => commentDecision(popup.id, 'dismissed', note.trim())}
          >
            {uiText('Save reason')}
          </Button>
        </Footer>
      </Dialog>
    )
  }
  if (popup.type === 'comment') {
    const quote = selection.text.slice(0, 2000)
    return (
      <Dialog title={uiText('Add a comment')}>
        <div className="dialog-body">
          {quote ? (
            <blockquote>{quote}</blockquote>
          ) : (
            <p>
              {uiText(
                'This comment applies to the whole draft. Select some text to pin a comment to it.',
              )}
            </p>
          )}
          <Field label={uiText('Comment')}>
            <Textarea
              autoFocus
              maxLength={3000}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={4}
            />
          </Field>
          <Field label={uiText('Priority')}>
            <NativeSelect
              className="w-full"
              value={severity}
              onChange={(e) => severitySet(e.target.value as typeof severity)}
            >
              <option value="check">{uiText('Check')}</option>
              <option value="tip">{uiText('Suggestion')}</option>
              <option value="blocker">{uiText('Blocker')}</option>
            </NativeSelect>
          </Field>
        </div>
        <Footer>
          <Button
            skin="primary"
            disabled={!note.trim()}
            onClick={() => {
              const id = crypto.randomUUID()
              change({
                comments: [
                  {
                    id,
                    title: 'Team comment',
                    source: operator,
                    severity,
                    quote,
                    detail: note.trim(),
                    at: stamp(),
                    suggestion: '',
                    anchor: quote ? selection.from : -1,
                  },
                  ...draft.comments,
                ].slice(0, 200),
              })
              setTab('review')
              setActive(id)
              setCollapsed(false)
              show(null)
            }}
          >
            <MessageSquarePlus />
            {uiText('Save comment')}
          </Button>
        </Footer>
      </Dialog>
    )
  }
  if (popup.type === 'restore') {
    const v = draft.history[popup.index]
    return (
      <Dialog title={uiText('Compare versions')} width="large">
        <div className="dialog-body">
          <p>
            {uiText(
              'Restoring saves a snapshot of your current text and returns this draft to editing. All draft details are restored, including recipients and sources.',
            )}
          </p>
          <h3>{v.content.title}</h3>
          <small>
            {v.content.owner} · {v.content.due || uiText('No date')}
          </small>
          {v.content.kind === 'sponsor' && (
            <div className="mail-summary">
              <strong>{uiText('From')}</strong> {v.content.from}
              <br />
              <strong>{uiText('To')}</strong> {v.content.to}
              <br />
              <strong>{uiText('Cc')}</strong> {v.content.cc}
              <br />
              <strong>{uiText('Subject')}</strong> {v.content.subject}
            </div>
          )}
          <p>
            {uiText('Links ·')}{' '}
            {[v.content.sponsorId, v.content.grantId, ...v.content.eventIds]
              .filter(Boolean)
              .join(', ') || uiText('None')}
            <br />
            {uiText('Attachments ·') + ' '}
            {v.content.attachments.join(', ') || uiText('None')}
          </p>
          <Diff before={draft.body} after={v.content.body} />
        </div>
        <Footer>
          <Button
            skin="primary"
            disabled={onHold(draft, w) || onHold({ ...draft, ...v.content }, w)}
            onClick={() => {
              change({ ...v.content, historyChecked: false }, 'Before restore')
              show(null)
              setTab('review')
            }}
          >
            <RotateCcw />
            {uiText('Restore version')}
          </Button>
        </Footer>
      </Dialog>
    )
  }
  return null
}
