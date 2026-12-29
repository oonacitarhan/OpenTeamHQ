import { NativeSelect } from '@/kit/native-select'
import { Textarea } from '@/kit/textarea'
import { Input } from '@/kit/input'
import { fieldLabels, t as uiText } from './i18n'
import { useRef, useState, type FormEvent } from 'react'
import { ArrowRight, FileUp, Link2, Paperclip, Plus, Save } from 'lucide-react'
import {
  intents,
  kinds,
  newDraft,
  noContact,
  snapshot,
  byName,
  type Kind,
  type Draft,
  type Row,
} from '../shared/model'
import { contactError, onHold } from '../shared/review'
import { useDesk, type Popup } from './desk'
import { Alert, Button, dateLabel, Dialog, Field, Footer, icons, Toggle, useTask } from './common'
import { importCopy } from './import'
import { RowDialog } from './row-dialog'

export function PastDecline({ row }: { row: Row }) {
  if (!row.decline_type && !row.decline_reason && !row.decline_note && !row.try_differently) return null
  return (
    <Alert>
      <strong>
        {row.organization} · {uiText(byName(row.decline_type || 'declined'))}
      </strong>
      {(['decline_reason', 'decline_note', 'try_differently', 'ask_again_date'] as const).map(
        (key) =>
          row[key] && (
            <span key={key}>
              <br />
              {uiText(fieldLabels[key])}:{' '}
              {key === 'decline_reason'
                ? uiText(byName(row[key]))
                : key === 'ask_again_date'
                  ? dateLabel(row[key])
                  : row[key]}
            </span>
          ),
      )}
    </Alert>
  )
}
export function Compose({ start }: { start: Extract<Popup, { type: 'new' }> | undefined }) {
  const { w, operator, show, draft, change, save, go, flush, panelDirty, clean } = useDesk()
  const [values, setValues] = useState<Draft>(() => {
    if (!start) return draft!
    const s = w.data.sponsors.find((r) => r.sponsor_id === start.sponsor)
    return {
      ...newDraft(start.kind || 'sponsor', s?.owner_role || operator),
      sponsorId: start.sponsor || '',
      intent:
        s && s.stage === 'delivered'
          ? 'thanks'
          : s && !['prospect', 'drafted', 'dormant'].includes(s.stage)
            ? 'follow'
            : 'intro',
      grantId: start.grant || '',
      eventIds: start.event ? [start.event] : [],
    }
  })
  const [adding, setAdding] = useState<'sponsors' | 'grants' | null>(null)
  const changed = useRef(false)
  const [imported, setImported] = useState('')
  const [source, setSource] = useState('')
  const [loading, setLoading] = useState(false)
  const latest = useRef(values)
  latest.current = values
  const task = useTask()
  const type = values.kind
  const old = !start ? draft : undefined
  const isLocked = !!old && (old.state === 'archived' || onHold(old, w))
  const s = w.data.sponsors.find((r) => r.sponsor_id === values.sponsorId)
  function patch(p: Partial<Draft>) {
    setValues((v) => ({ ...v, ...p }))
    changed.current = true
    panelDirty(true)
  }
  function close() {
    if (clean()) show(null)
  }
  async function importDraft() {
    setLoading(true)
    try {
      const file = source
        ? { name: source, data: new TextEncoder().encode(await window.hq.importSource(w.key, source)) }
        : await window.hq.importFile()
      if (!file) return
      const copy = await importCopy(file)
      patch({
        title: latest.current.title || copy.title || '',
        body: copy.body || '',
        ...(type === 'sponsor'
          ? { subject: copy.subject || '', attachments: copy.attachments || [] }
          : {}),
      })
      setImported(file.name)
    } finally {
      setLoading(false)
    }
  }
  function submit(e: FormEvent) {
    e.preventDefault()
    void task.run(async () => {
      const title = values.title.trim()
      if (!title || !values.owner.trim()) throw Error(uiText('Add a title and an owner role.'))
      const d = { ...values, title, owner: values.owner.trim() }
      if (type === 'sponsor' && contactError(d, w)) throw Error(contactError(d, w))
      if (type === 'grant' && !d.grantId)
        throw Error(uiText('Choose the grant linked to this response.'))
      if (onHold(d, w)) throw Error(uiText('This sponsor is on hold. Check the pipeline.'))
      await flush()
      if (start) save(d)
      else change(snapshot(d), 'Before detail changes')
      panelDirty(false)
      go('editor', d.id)
      await flush()
    })
  }
  if (adding)
    return (
      <RowDialog
        table={adding}
        onSelect={(row) => {
          setAdding(null)
          panelDirty(changed.current)
          if (!row) return
          if (adding === 'grants')
            patch({ grantId: row.grant_id, owner: row.owner_role, due: values.due || row.deadline })
          else if (!noContact(row))
            patch({
              sponsorId: row.sponsor_id,
              owner: row.owner_role,
              historyChecked: false,
              intent:
                row.stage === 'delivered'
                  ? 'thanks'
                  : !['prospect', 'drafted', 'dormant'].includes(row.stage)
                    ? 'follow'
                    : 'intro',
            })
        }}
      />
    )
  return (
    <Dialog
      title={start ? uiText('New draft') : uiText('Draft details')}
      width="large"
      close={close}
      locked={task.busy}
    >
      <form onSubmit={submit}>
        <div className="dialog-body">
          {start && (
            <div className="kind-choices">
              {(Object.keys(kinds) as Kind[]).map((k) => {
                const Icon = icons[k]
                return (
                  <button
                    disabled={loading}
                    key={k}
                    type="button"
                    aria-pressed={type === k}
                    onClick={() => {
                      if (k !== type) {
                        patch({
                          kind: k,
                          sponsorId: '',
                          grantId: '',
                          owner: operator,
                          subject: '',
                          intent: 'intro',
                          historyChecked: false,
                        })
                        task.setError('')
                      }
                    }}
                  >
                    <Icon />
                    {uiText(kinds[k])}
                  </button>
                )
              })}
            </div>
          )}
          {s && <PastDecline row={s} />}
          <fieldset disabled={isLocked} className="fields">
            <Field label={uiText('Draft title')} wide>
              <Input
                autoFocus
                maxLength={150}
                placeholder={uiText('What is this draft about?')}
                value={values.title}
                onChange={(e) => patch({ title: e.target.value })}
              />
            </Field>
            {type === 'sponsor' && (
              <>
                <Field label={uiText('Sponsor')}>
                  <NativeSelect
                    className="w-full"
                    value={values.sponsorId}
                    onChange={(e) => {
                      const row = w.data.sponsors.find((r) => r.sponsor_id === e.target.value)
                      patch({
                        sponsorId: e.target.value,
                        owner: row?.owner_role || operator,
                        historyChecked: false,
                        intent:
                          row?.stage === 'delivered'
                            ? 'thanks'
                            : row && !['prospect', 'drafted', 'dormant'].includes(row.stage)
                              ? 'follow'
                              : 'intro',
                        to: '',
                      })
                    }}
                  >
                    <option value="">{uiText('Choose an organization')}</option>
                    {w.data.sponsors.map((r) => (
                      <option key={r.sponsor_id} value={r.sponsor_id} disabled={noContact(r)}>
                        {r.organization}
                        {noContact(r) ? ' ' + uiText('(on hold)') : ''}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
                <Field label={uiText('Purpose')}>
                  <NativeSelect
                    className="w-full"
                    value={values.intent}
                    onChange={(e) => patch({ intent: e.target.value as Draft['intent'] })}
                  >
                    {Object.entries(intents).map(([k, v]) => (
                      <option key={k} value={k}>
                        {uiText(v)}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
                {!values.sponsorId && (
                  <div className="wide">
                    <Button skin="quiet" onClick={() => setAdding('sponsors')}>
                      <Plus />
                      {uiText('Add a sponsor first')}
                    </Button>
                  </div>
                )}
                {s && (
                  <div className="relation wide">
                    <span>
                      <Link2 />
                      {s.owner_role} ·{' '}
                      {uiText(s.stage.replaceAll('_', ' ').replace(/^./, (x) => x.toUpperCase()))}
                      {s.last_contact_date && ' ' + uiText('· Last contact') + ' ' + s.last_contact_date}
                    </span>
                    {s.next_action && <p>{s.next_action}</p>}
                    <Toggle
                      checked={values.historyChecked}
                      onChange={(v) => patch({ historyChecked: v })}
                    >
                      {uiText(
                        'I checked the latest exchange, including Sent, with the owner and confirmed this is the right next step.',
                      )}
                    </Toggle>
                  </div>
                )}
              </>
            )}
            {type === 'grant' && (
              <>
                <Field label={uiText('Grant')} wide>
                  <NativeSelect
                    className="w-full"
                    value={values.grantId}
                    onChange={(e) => {
                      const r = w.data.grants.find((g) => g.grant_id === e.target.value)
                      patch({
                        grantId: e.target.value,
                        owner: r?.owner_role || operator,
                        due: r?.deadline || values.due,
                      })
                    }}
                  >
                    <option value="">{uiText('Choose a grant')}</option>
                    {w.data.grants.map((g) => (
                      <option key={g.grant_id} value={g.grant_id}>
                        {g.grant_name}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
                {!values.grantId && (
                  <Button skin="quiet" onClick={() => setAdding('grants')}>
                    <Plus />
                    {uiText('Add a grant first')}
                  </Button>
                )}
              </>
            )}
            <Field label={uiText('Owner role')}>
              <Input
                value={values.owner}
                maxLength={80}
                readOnly={!!s?.owner_role}
                onChange={(e) => patch({ owner: e.target.value })}
              />
            </Field>
            <Field label={uiText('Team target')}>
              <Input type="date" value={values.due} onChange={(e) => patch({ due: e.target.value })} />
            </Field>
            {type === 'sponsor' && (
              <Field label={uiText('Team mailbox')} wide>
                <Input
                  value={values.from}
                  maxLength={300}
                  onChange={(e) => patch({ from: e.target.value })}
                  placeholder={uiText('Official role address')}
                />
              </Field>
            )}
          </fieldset>
          {values.eventIds.length > 0 && (
            <p className="hint">
              <Paperclip />
              {values.eventIds.length}
              {' ' + uiText('linked activities')}
            </p>
          )}
          {start && (
            <>
              <hr />
              <div className="row import-row">
                {w.imports.length > 0 && (
                  <NativeSelect
                    className="w-full"
                    aria-label={uiText('Import source')}
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                  >
                    <option value="">{uiText('Choose a file on disk')}</option>
                    {w.imports.map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </NativeSelect>
                )}
                <Button disabled={loading} skin="line" onClick={() => task.run(importDraft)}>
                  <FileUp />
                  {loading
                    ? uiText('Reading file…')
                    : imported
                      ? uiText('Replace import')
                      : uiText('Import text')}
                </Button>
                {!imported && <small>{uiText('DOCX, PDF, EML, TXT or Markdown · 16 MB')}</small>}
              </div>
              {imported && (
                <div className="import-preview">
                  <small>
                    {imported}
                    {' ' +
                      uiText(
                        '· Text only. Check line breaks and remove personal details before saving.',
                      )}
                  </small>
                  <Textarea
                    rows={5}
                    maxLength={50000}
                    aria-label={uiText('Imported text')}
                    value={values.body}
                    onChange={(e) => patch({ body: e.target.value })}
                  />
                </div>
              )}
            </>
          )}
          {!start && (
            <Toggle
              disabled={isLocked}
              checked={values.consentChecked}
              onChange={(v) => patch({ consentChecked: v })}
            >
              {uiText('Photo permissions checked, or no one is pictured.')}
            </Toggle>
          )}
          {isLocked && <Alert>{uiText('This draft is read-only.')}</Alert>}
        </div>
        {task.error && <Alert>{task.error}</Alert>}
        <Footer cancel={close}>
          <Button type="submit" skin="primary" disabled={task.busy || isLocked}>
            {start ? (
              <>
                {uiText('Create draft')}
                <ArrowRight />
              </>
            ) : (
              <>
                <Save />
                {uiText('Save details')}
              </>
            )}
          </Button>
        </Footer>
      </form>
    </Dialog>
  )
}
