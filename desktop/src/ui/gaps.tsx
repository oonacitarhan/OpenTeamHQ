import { Card } from '@/kit/card'
import { Textarea } from '@/kit/textarea'
import { useMemo, useState } from 'react'
import { Check, ChevronRight } from 'lucide-react'
import { stamp } from '../shared/model'
import { findGaps } from '../shared/gaps'
import { t as uiText } from './i18n'
import { useDesk } from './desk'
import { Repair } from './records'
import { Alert, Button, Dialog, Empty, Field, Footer, pageIcons, useTask } from './common'

export function Gaps() {
  const { w, go, show, run, update } = useDesk()
  const gaps = useMemo(() => findGaps(w), [w])
  return (
    <section className="surface">
      <div className="section-head">
        <h1>{uiText('Gaps')}</h1>
      </div>
      <p className="description">
        {uiText(
          'What your Impact records and texts still lack. The evidence scale is this app’s own. It does not predict judging or awards.',
        )}
      </p>
      {w.broken.events && <Repair key={w.revisions.events} table="events" />}
      <div className="agenda">
        {gaps.open.map((g) => {
          const Icon = pageIcons[g.type]
          return (
            <section key={g.key} aria-label={uiText(g.title) + ': ' + g.name}>
              <Card className="gap-0 p-0">
                <button
                  className="agenda-item"
                  onClick={() =>
                    g.type === 'drafts'
                      ? go('editor', g.id)
                      : show({ type: 'row', table: 'events', id: g.id })
                  }
                >
                  <Icon />
                  <span className="two-lines">
                    <strong>{uiText(g.title)}</strong>
                    <small>{g.name || uiText('Untitled draft')}</small>
                  </span>
                  <span>{uiText(g.source)}</span>
                  <span />
                  <ChevronRight />
                </button>
                <div className="gap-detail">
                  <p>{uiText(g.reason, ...g.values.map((v) => uiText(v)))}</p>
                  <p>
                    <strong>{uiText(g.action)}</strong>
                  </p>
                  {/* A comment on a text is dismissed in that text, so its wording stays on this computer. */}
                  {g.type === 'events' && (
                    <Button skin="quiet" onClick={() => show({ type: 'gap', key: g.key })}>
                      {uiText('Does not apply')}
                    </Button>
                  )}
                </div>
              </Card>
            </section>
          )
        })}
        {!gaps.open.length && !w.broken.events && (
          <Empty icon={Check} title={uiText('No gaps found')}>
            {uiText('The app checks again when a record or text changes.')}
          </Empty>
        )}
      </div>
      {gaps.set_aside.length > 0 && (
        <section>
          <h2>{uiText('Does not apply')}</h2>
          {gaps.set_aside.map((g) => (
            <p key={g.key}>
              <strong>{uiText(g.title)}</strong> · {g.name} · {g.note} · {g.by}{' '}
              <Button
                skin="quiet"
                onClick={() =>
                  run(async () =>
                    update(
                      await window.hq.setAside(w.key, { key: g.key, reason: '', by: g.by, at: stamp() }),
                    ),
                  )
                }
              >
                {uiText('Put back')}
              </Button>
            </p>
          ))}
        </section>
      )}
    </section>
  )
}

export function GapDialog({ id }: { id: string }) {
  const { w, show, update, operator } = useDesk()
  const [reason, setReason] = useState('')
  const task = useTask()
  const gap = findGaps(w).open.find((g) => g.key === id)
  if (!gap) return null
  return (
    <Dialog title={uiText('Does not apply')} locked={task.busy}>
      <div className="dialog-body">
        <h3>{uiText(gap.title)}</h3>
        <p>{gap.name}</p>
        <Field
          label={uiText('Why does this not apply?')}
          hint={uiText(
            'The team sees this reason. Leave out names and contact details. The gap returns if the record changes.',
          )}
        >
          <Textarea
            rows={4}
            autoFocus
            value={reason}
            maxLength={600}
            onChange={(e) => setReason(e.target.value)}
          />
        </Field>
        {task.error && <Alert>{task.error}</Alert>}
      </div>
      <Footer>
        <Button
          skin="primary"
          disabled={!reason.trim() || task.busy}
          onClick={() =>
            void task.run(async () => {
              update(
                await window.hq.setAside(w.key, {
                  key: id,
                  reason: reason.trim(),
                  by: operator,
                  at: stamp(),
                }),
              )
              show(null)
            })
          }
        >
          {uiText('Save reason')}
        </Button>
      </Footer>
    </Dialog>
  )
}
