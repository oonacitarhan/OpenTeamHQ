import { t as uiText } from './i18n'
import { useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowUpRight, Check, LockKeyhole, UsersRound } from 'lucide-react'
import privacy from '../../../PRIVACY.md'
import agreement from '../../../USER_AGREEMENT.md'
import { reportMessages, sharingText } from '../../../registry/language.mjs'
import { language, t, local } from './i18n'
import trPrivacy from '../../../PRIVACY.tr.md'
import trAgreement from '../../../USER_AGREEMENT.tr.md'
import { validNumber } from '../../../registry/client.mjs'
import type { ReportState } from '../../../registry/choices.mjs'
import type { ListingChoice } from '../shared/bridge'
import { Alert, Button, Dialog, useTask } from './common'
import { useDesk } from './desk'
import './sharing.css'

// Render bundled notices as text. Neither reading a notice nor entering a number opens a website.
const notices = { 'Data privacy': privacy, 'User agreement': agreement }
type Notice = keyof typeof notices
function NoticePage({ name, close }: { name: Notice; close: () => void }) {
  const lines = (
    language() === 'tr' ? (name === 'Data privacy' ? trPrivacy : trAgreement) : notices[name]
  )
    .replace(/\r/g, '')
    .split('\n')
    .slice(1)
  return createPortal(
    <Dialog title={t(name)} width="large" close={close}>
      <article className="dialog-body policy-copy" tabIndex={0} aria-label={t(name)}>
        {lines.map((line, index) => {
          if (!line.trim() || line === '---') return null
          const text = line.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[`*]/g, '')
          if (line.startsWith('##')) return <h3 key={index}>{text.replace(/^#+ /, '')}</h3>
          if (line.startsWith('- '))
            return (
              <p className="policy-item" key={index}>
                {text.slice(2)}
              </p>
            )
          return <p key={index}>{text}</p>
        })}
      </article>
      <div className="dialog-foot">
        <Button skin="primary" onClick={close}>
          {uiText('Done')}
        </Button>
      </div>
    </Dialog>,
    document.body,
  )
}

export function PolicyLinks() {
  const [name, setName] = useState<Notice | null>(null)
  return (
    <div className="policy-links">
      <button type="button" onClick={() => setName('Data privacy')}>
        {uiText('Data privacy')}
      </button>
      <span aria-hidden="true">·</span>
      <button type="button" onClick={() => setName('User agreement')}>
        {uiText('User agreement')}
      </button>
      {name && <NoticePage name={name} close={() => setName(null)} />}
    </div>
  )
}

// A saved refusal, missing preferences or an uncertain previous report must never become an
// affirmative default. A second attempt is always a separate, intentional action.
export function initialListing(state: ReportState | null, number: string): ListingChoice {
  if (!state || state.error) return 'skip'
  const previous = state.records[number]
  if (previous && previous !== 'private') return 'skip'
  return previous === 'private' || state.privateDefault ? 'no' : 'default'
}

// Going back to correct the team number should never silently undo a refusal.
// A Yes for one number does not override a saved refusal for a different number.
export function useListingStep() {
  const [choice, setChoice] = useState<ListingChoice | null>(null)
  const [declined, setDeclined] = useState(false)
  function start(state: ReportState, number: string) {
    const next = initialListing(state, number)
    setChoice(declined && next !== 'skip' ? 'no' : next)
  }
  function choose(next: ListingChoice) {
    setDeclined(next === 'no')
    setChoice(next)
  }
  return { choice, start, choose, back: () => setChoice(null) }
}

export function ListingOptions({
  number,
  choice,
  choose,
}: {
  number: string
  choice: ListingChoice
  choose: (v: ListingChoice) => void
}) {
  const { reports, checking } = useDesk()
  const previous = reports?.records[number]
  const share = choice === 'yes' || choice === 'default'
  return (
    <>
      <div className="listing-id">
        <UsersRound size={19} />
        {uiText('FRC Team')} {number}
      </div>
      {choice === 'skip' ? (
        <>
          <p>
            {checking === number
              ? uiText('Waiting for a reply from the registry.')
              : reportMessages[language()][previous || 'localError']}
          </p>
          <p>
            {uiText(
              'Creating this workspace will not send another report. You can check the result in Settings.',
            )}
          </p>
        </>
      ) : (
        <>
          <p className="sharing-question">{sharingText[language()]}</p>
          <fieldset className="listing-options">
            <legend>{local('Share Team ' + number + '?', number + ' numarası paylaşılsın mı?')}</legend>
            <label>
              <input type="radio" name="share" checked={share} onChange={() => choose('yes')} />
              <span>
                <strong>{uiText('Yes, share only my team number')}</strong>
                <small>
                  {local(
                    'List Team ' + number + ' publicly after the folder is created.',
                    'Klasör oluşturulduktan sonra ' + number + ' numarasını herkese açık listeye ekle.',
                  )}
                </small>
              </span>
            </label>
            <label>
              <input type="radio" name="share" checked={!share} onChange={() => choose('no')} />
              <span>
                <strong>{uiText('No, keep my team number private')}</strong>
                <small>{uiText('Keep working locally. All features remain available.')}</small>
              </span>
            </label>
          </fieldset>
        </>
      )}
      <PolicyLinks />
    </>
  )
}
function TeamStatus({ number }: { number: string }) {
  const { w, reports, checking, showReceipt } = useDesk()
  const [confirm, setConfirm] = useState(false)
  const task = useTask()
  const status = reports?.records[number]
  const busy = task.busy || checking === number
  const canList = !reports?.error && status !== 'listed' && status !== 'removed'
  async function decide(share: boolean) {
    const result = await window.hq.registerTeam(w.key, number, share)
    await showReceipt(result)
    setConfirm(false)
  }
  return (
    <div className="team-status">
      <div>
        <strong>
          {uiText('FRC Team')} {number}
        </strong>
        <p role="status">
          {busy
            ? uiText('Checking the team number…')
            : status
              ? reportMessages[language()][status]
              : reports?.privateDefault
                ? reportMessages[language()].private
                : uiText('No setup report on this device.')}
        </p>
      </div>
      {canList && (
        <div className="team-actions">
          <Button skin="line" disabled={busy} onClick={() => setConfirm(true)}>
            {status && status !== 'private' ? uiText('Review and retry') : uiText('Share team number')}
          </Button>
          {status !== 'private' && !reports?.privateDefault && (
            <Button disabled={busy} onClick={() => task.run(() => decide(false))}>
              <LockKeyhole />
              {uiText('Keep private')}
            </Button>
          )}
        </div>
      )}
      {task.error && !confirm && <Alert>{task.error}</Alert>}
      {confirm && (
        <Dialog
          title={local(
            'List Team ' + number + ' on GitHub?',
            number + ' numarası GitHub’da paylaşılsın mı?',
          )}
          close={() => setConfirm(false)}
          locked={task.busy}
        >
          <div className="dialog-body">
            <p>
              {uiText('Team 4191 will receive only your FRC team number. Team')} {number}{' '}
              {uiText(
                'will appear on the public OpenTeamHQ Adopters list. Anyone can see the Git history, even after removal.',
              )}
            </p>
            {status === 'unknown' && (
              <p>
                {uiText('The earlier request may already have arrived. Check the Adopters list first.')}
              </p>
            )}
            <PolicyLinks />
            {task.error && <Alert>{task.error}</Alert>}
          </div>
          <div className="dialog-foot">
            <Button onClick={() => setConfirm(false)} disabled={task.busy}>
              {uiText('Cancel')}
            </Button>
            <Button skin="primary" onClick={() => task.run(() => decide(true))} disabled={task.busy}>
              <Check />
              {task.busy
                ? uiText('Checking…')
                : local('Share only ' + number, 'Yalnızca ' + number + ' numarasını paylaş')}
            </Button>
          </div>
        </Dialog>
      )}
    </div>
  )
}
export function ListingSettings() {
  const { w, run, reports } = useDesk()
  const numbers = Array.from(
    new Set([w.demo ? '' : w.team.number, reports?.last || ''].filter(validNumber)),
  )
  return (
    <section className="listing-settings" aria-label={uiText('Team number sharing')}>
      <h2>{uiText('Team number sharing')}</h2>
      <p>
        {numbers.length
          ? uiText(
              'Only your number is used for the public GitHub Adopters list. Opening a team folder never sends a report.',
            )
          : uiText(
              'During setup you can choose whether to list your team number on GitHub. The demo team is never submitted.',
            )}
      </p>
      {reports?.error && <Alert>{reportMessages[language()].localError}</Alert>}
      {reports?.privateDefault && <p>{uiText('New teams on this device default to No.')}</p>}
      {numbers.map((number) => (
        <TeamStatus key={number} number={number} />
      ))}
      <div className="row">
        <Button skin="line" onClick={() => run(() => window.hq.link('adopters'))}>
          {uiText('View Adopters')}
          <ArrowUpRight />
        </Button>
        <Button onClick={() => run(() => window.hq.link('remove'))}>
          {uiText('Request removal')}
          <ArrowUpRight />
        </Button>
      </div>
      <p className="listing-note">
        {uiText(
          'Choosing No does not remove an existing listing. The removal form opens a public GitHub issue. Select Adopters and all seasons. Earlier commits can remain visible.',
        )}
      </p>
      <PolicyLinks />
    </section>
  )
}
