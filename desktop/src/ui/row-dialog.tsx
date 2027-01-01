import { NativeSelect } from '@/kit/native-select'
import { Textarea } from '@/kit/textarea'
import { Input } from '@/kit/input'
import { t as uiText } from './i18n'
import { useState, type FormEvent } from 'react'
import { LockKeyhole, Save } from 'lucide-react'
import {
  byName,
  categories,
  evidenceLevels,
  levelNames,
  type EvidenceLevel,
  declineReasons,
  declineTypes,
  grantStates,
  isHeld,
  optionalColumns,
  isRetired,
  stages,
  tables,
  type Row,
  type Table,
} from '../shared/model'
import { emptyRow } from '../shared/records'
import { useDesk } from './desk'
import { Alert, Button, Dialog, Field, Footer, Toggle, useTask } from './common'

import { fieldLabels as labels } from './i18n'
const order: Record<Table, string[]> = {
  sponsors: [
    'organization',
    'category',
    'stage',
    'decline_type',
    'decline_reason',
    'decline_note',
    'ask_again_date',
    'try_differently',
    'owner_role',
    'last_contact_date',
    'source_ref',
    'warm_angle',
    'next_action',
    'next_action_date',
    'notes',
    'do_not_contact',
  ],
  events: [
    'title',
    'first_category',
    'date',
    'season',
    'people_reached',
    'teams_impacted',
    'hours',
    'evidence_id',
    'evidence_level',
    'verification_notes',
  ],
  grants: [
    'grant_name',
    'funder',
    'region_scope',
    'owner_role',
    'deadline',
    'status',
    'award_range',
    'currency',
    'source_url',
    'requirements_summary',
  ],
  handover: ['role', 'person', 'leaving_season', 'backup'],
  ledger: [
    'internal_ref',
    'type',
    'date',
    'season',
    'amount',
    'currency',
    'fx_rate_to_usd',
    'fx_date',
    'attribution',
    'verification_ref',
    'notes',
  ],
}
const select: Record<string, readonly string[]> = {
  stage: stages,
  decline_type: declineTypes,
  decline_reason: declineReasons,
  first_category: categories,
  evidence_level: ['', ...evidenceLevels],
  status: grantStates,
  type: ['cash', 'grant', 'in_kind_fmv'],
  attribution: ['unassisted', 'direct_assist', 'workflow_assisted'],
}
const hints: Record<string, string> = {
  evidence_level:
    'What the count or claim rests on today. This is the app’s own scale, not a FIRST rating.',
  role: 'Write it exactly as in the Owner role field of sponsors and grants.',
  person:
    'No surname, phone number or personal email. A new person here records today as the handover date.',
  leaving_season: 'Leave blank if not leaving.',
  decline_type: 'Not sure? Keep “Do not ask again”. No reply is not a refusal: use the Dormant stage.',
  decline_note: 'Write it so the company could read it. No names, phone numbers or private messages.',
  verification_notes:
    'Use a source reference only. For partner teams, include “confirmed” or “pending”.',
  owner_role: 'Keep the existing relationship owner.',
  hours: 'Leave unknown values blank.',
  source_ref: 'Check Sent and any replies first.',
  internal_ref: 'Use the original record ID.',
  verification_ref: 'Receipt or written confirmation.',
  source_url: 'Link to the funder’s official rules.',
}
export function RowDialog({
  table,
  id,
  onSelect,
}: {
  table: Table
  id?: string
  onSelect?: (row: Row | null) => void
}) {
  const [edited, setEdited] = useState(false)
  const { w, flush, update, show, tell, clean, panelDirty } = useDesk()
  const meta = tables[table]
  const current = w.data[table].find((r) => r[meta.key] === id)
  const [values, setValues] = useState<Row>(() => {
    if (current) return current
    const row = emptyRow(table, w.data[table])
    return row.owner_role ? { ...row, owner_role: uiText(row.owner_role) } : row
  })
  const task = useTask()
  const [confirmation, setConfirmation] = useState(
    () => values.notes?.match(/^(pledged|delivered)\b/i)?.[1].toLowerCase() || '',
  )
  const [description, setDescription] = useState(() =>
    table === 'ledger' ? values.notes.replace(/^(?:pledged|delivered)\b\s*(?:[·–-]\s*)?/i, '') : '',
  )
  const locked = table === 'sponsors' && current && isHeld(current)
  const wasHeld = !!locked
  function set(key: string, text: string) {
    setValues((v) => ({
      ...v,
      [key]: text,
      // A new refusal starts as "do not ask again", the safe reading.
      ...(key === 'stage' && text === 'declined' && !v.decline_type
        ? { decline_type: 'never', do_not_contact: 'true' }
        : {}),
      ...(key === 'decline_type' && !wasHeld ? { do_not_contact: String(text === 'never') } : {}),
      ...(key === 'stage' && v.stage === 'declined' && current?.stage !== 'declined' && !wasHeld
        ? {
            ...Object.fromEntries(optionalColumns('sponsors').map((c) => [c, current?.[c] ?? ''])),
            do_not_contact: 'false',
          }
        : {}),
      ...(table === 'ledger' && key === 'currency' && text !== v.currency
        ? { fx_date: '', fx_rate_to_usd: '' }
        : {}),
    }))
    setEdited(true)
    panelDirty(true)
  }
  function close() {
    if (onSelect) {
      if (!edited || window.confirm(uiText('Discard changes to this record?'))) onSelect(null)
    } else if (clean()) show(null)
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    void task.run(async () => {
      await flush()
      if (table === 'ledger' && !confirmation)
        throw Error(uiText('Choose pledged or delivered from the original confirmation.'))
      const row =
        table === 'ledger'
          ? { ...values, notes: confirmation + (description.trim() ? ' · ' + description.trim() : '') }
          : values
      const next = await window.hq.saveRow(w.key, table, row, id ?? '', w.revisions[table])
      panelDirty(false)
      update(next)
      tell((current ? uiText('Updated') + ' ' : uiText('Added') + ' ') + values[meta.title])
      if (onSelect) onSelect(next.data[table].at(-1) ?? null)
      else show(null)
    })
  }
  return (
    <Dialog
      title={uiText((current ? 'Edit ' : 'Add ') + meta.singular)}
      width="large"
      close={close}
      locked={task.busy}
    >
      <form onSubmit={submit}>
        <div className="dialog-body">
          <p className="hint">
            {id ? id + ' · ' : ''}
            {uiText('Saves one row to knowledge/')}
            {meta.file}
            {uiText('. Use roles and organizational records only.')}
          </p>
          {locked && (
            <Alert>
              {uiText('Contact is on hold. A mentor can change the hold in the source pipeline.')}
            </Alert>
          )}
          {table === 'events' && isRetired(values.first_category) && (
            <Alert>
              {uiText(
                'This category is no longer a FIRST definition. Check the current definitions and choose the one that fits. Nothing changes until you save.',
              )}
            </Alert>
          )}
          <div className="fields">
            {order[table].map((key) => {
              // Keep an earlier refusal readable after the team asks again.
              if (optionalColumns(table).includes(key) && values.stage !== 'declined' && !values[key])
                return null
              if (key === 'do_not_contact')
                return (
                  <Toggle
                    key={key}
                    checked={isHeld(values)}
                    disabled={!!locked}
                    onChange={(checked) => set(key, String(checked))}
                  >
                    <span className="icon-text">
                      <LockKeyhole />
                      {uiText('Do not contact')}
                    </span>
                    <small>{uiText('Blocks new outreach and locks linked drafts.')}</small>
                  </Toggle>
                )
              if (table === 'ledger' && key === 'notes')
                return (
                  <div className="wide" key={key}>
                    <Field label={uiText('Confirmation status')}>
                      <NativeSelect
                        className="w-full"
                        value={confirmation}
                        onChange={(e) => {
                          setConfirmation(e.target.value)
                          panelDirty(true)
                          setEdited(true)
                        }}
                      >
                        <option value="">{uiText('Choose a status')}</option>
                        <option value="pledged">{uiText('Pledged')}</option>
                        <option value="delivered">{uiText('Delivered')}</option>
                      </NativeSelect>
                    </Field>
                    <Field
                      label={
                        values.type === 'in_kind_fmv'
                          ? uiText('Valuation basis and notes')
                          : uiText('Notes')
                      }
                      hint={
                        values.type === 'in_kind_fmv'
                          ? uiText('Record how the fair market value was established.')
                          : undefined
                      }
                    >
                      <Textarea
                        rows={3}
                        value={description}
                        onChange={(e) => {
                          setDescription(e.target.value)
                          panelDirty(true)
                          setEdited(true)
                        }}
                        maxLength={19500}
                      />
                    </Field>
                  </div>
                )
              if (
                table === 'ledger' &&
                values.currency === 'USD' &&
                ['fx_rate_to_usd', 'fx_date'].includes(key)
              )
                return null
              const long = [
                'decline_note',
                'try_differently',
                'verification_notes',
                'notes',
                'requirements_summary',
                'warm_angle',
              ].includes(key)
              const date = [
                'ask_again_date',
                'date',
                'deadline',
                'fx_date',
                'last_contact_date',
                'next_action_date',
              ].includes(key)
              const numeric = [
                'hours',
                'people_reached',
                'teams_impacted',
                'amount',
                'fx_rate_to_usd',
              ].includes(key)
              const hint = hints[key]
              return (
                <Field
                  key={key}
                  label={uiText(labels[key])}
                  wide={long || key === 'source_url'}
                  hint={hint ? uiText(hint) : undefined}
                >
                  {select[key] ? (
                    <NativeSelect
                      className="w-full"
                      value={values[key] ?? ''}
                      onChange={(e) => set(key, e.target.value)}
                    >
                      {!select[key].includes(values[key] ?? '') && (
                        <option value={values[key] ?? ''}>{values[key] || uiText('Not set')}</option>
                      )}
                      {select[key].map((t) => (
                        <option value={t} key={t}>
                          {key === 'evidence_level'
                            ? uiText(t ? levelNames[t as EvidenceLevel] : 'Not stated')
                            : t === 'in_kind_fmv'
                              ? uiText('In-kind fair market value')
                              : uiText(byName(t))}
                        </option>
                      ))}
                    </NativeSelect>
                  ) : long ? (
                    <Textarea
                      rows={3}
                      value={values[key] ?? ''}
                      onChange={(e) => set(key, e.target.value)}
                      maxLength={20000}
                    />
                  ) : (
                    <Input
                      type={date ? 'date' : 'text'}
                      autoFocus={key === meta.title}
                      readOnly={!!locked && key === 'organization'}
                      maxLength={key === 'currency' ? 3 : 2000}
                      value={values[key] ?? ''}
                      inputMode={numeric ? 'decimal' : 'text'}
                      onChange={(e) =>
                        set(key, key === 'currency' ? e.target.value.toUpperCase() : e.target.value)
                      }
                      list={key === 'internal_ref' ? 'reference-options' : undefined}
                    />
                  )}
                </Field>
              )
            })}
          </div>
          {table === 'ledger' && (
            <datalist id="reference-options">
              {w.data.sponsors
                .filter((s) => ['pledged', 'delivered', 'thanked'].includes(s.stage))
                .map((s) => (
                  <option key={s.sponsor_id} value={s.sponsor_id}>
                    {s.organization}
                  </option>
                ))}
              {w.data.grants
                .filter((g) => g.status === 'awarded')
                .map((g) => (
                  <option key={g.grant_id} value={g.grant_id}>
                    {g.grant_name}
                  </option>
                ))}
            </datalist>
          )}
        </div>
        {task.error && <Alert>{task.error}</Alert>}
        <Footer cancel={close}>
          <Button type="submit" skin="primary" disabled={task.busy}>
            <Save />
            {uiText('Save ' + meta.singular)}
          </Button>
        </Footer>
      </form>
    </Dialog>
  )
}
