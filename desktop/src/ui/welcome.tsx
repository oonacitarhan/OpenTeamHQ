import { NativeSelect } from '@/kit/native-select'
import { Input } from '@/kit/input'
import { useState } from 'react'
import { ArrowRight, FolderOpen, FolderPlus, BookOpen, Check, CircleAlert } from 'lucide-react'
import { teams, updated_at } from '../../../community/teams-index.json'
import { validNumber } from '../../../registry/client.mjs'
import { reportMessages } from '../../../registry/language.mjs'
import type { Team } from '../shared/model'
import { useDesk } from './desk'
import { Alert, Button, Field, useTask } from './common'
import { useListingStep, ListingOptions, PolicyLinks } from './sharing'
import { language, local } from './i18n'

const directory: Record<string, string[]> = teams
export function teamFor(value: string, fallback: string): Team {
  const row = validNumber(value) ? directory[value] : undefined
  return {
    number: value,
    name: row?.[0] || '',
    location: row?.slice(1).filter(Boolean).join(', ') || '',
    language: row?.[3] === 'Türkiye' ? 'tr' : fallback,
  }
}
const writingLanguages = {
  en: 'English',
  tr: 'Türkçe',
  fr: 'Français',
  de: 'Deutsch',
  es: 'Español',
  pt: 'Português',
  it: 'Italiano',
  pl: 'Polski',
  nl: 'Nederlands',
  zh: '中文',
  ja: '日本語',
  ko: '한국어',
  he: 'עברית',
  ar: 'العربية',
}

export function TeamFields({ team, onChange }: { team: Team; onChange: (v: Team) => void }) {
  const valid = validNumber(team.number)
  const match = valid && directory[team.number]
  return (
    <div className="fields">
      <Field label={local('FRC team number', 'FRC takım numarası')}>
        <Input
          autoFocus
          inputMode="numeric"
          placeholder={local('e.g. 4191', 'Ör. 4191')}
          value={team.number}
          pattern="[1-9][0-9]{0,4}"
          aria-invalid={!!team.number && !valid}
          onChange={(e) => onChange(teamFor(e.target.value, team.language))}
        />
      </Field>
      <Field label={local('Writing language', 'Taslak dili')}>
        <NativeSelect
          className="w-full"
          value={team.language}
          onChange={(e) => onChange({ ...team, language: e.target.value })}
        >
          {Object.entries(writingLanguages).map(([code, name]) => (
            <option key={code} value={code}>
              {name}
            </option>
          ))}
        </NativeSelect>
      </Field>
      <Field label={local('Team name', 'Takım adı')} wide>
        <Input
          value={team.name}
          maxLength={130}
          onChange={(e) => onChange({ ...team, name: e.target.value })}
        />
      </Field>
      <Field
        label={local('Location', 'Konum')}
        wide
        hint={
          match
            ? local('Local directory · The Blue Alliance, ', 'Yerel dizin · The Blue Alliance, ') +
              updated_at
            : valid
              ? local(
                  'No match. Enter your team name and location.',
                  'Kayıt bulunamadı. Takım adını ve konumunu yazın.',
                )
              : local(
                  'Lookup works offline. No account required.',
                  'Takım araması çevrimdışı çalışır. Hesap gerekmez.',
                )
        }
      >
        <Input
          value={team.location}
          maxLength={200}
          onChange={(e) => onChange({ ...team, location: e.target.value })}
        />
      </Field>
    </div>
  )
}

export function LanguageControl() {
  const { uiLanguage, selectLanguage, run } = useDesk()
  return (
    <div
      className="language-picker"
      role="group"
      aria-label={local('Interface language', 'Arayüz dili')}
    >
      {(['en', 'tr'] as const).map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={code === uiLanguage}
          onClick={() => run(() => selectLanguage(code))}
        >
          {code === 'tr' ? 'Türkçe' : 'English'}
        </button>
      ))}
    </div>
  )
}

export function Welcome() {
  const { reports, version, checking, switchTeam, uiLanguage } = useDesk()
  const [edited, setEdited] = useState<Team | null>(null)
  const { choice, start, choose, back } = useListingStep()
  const team = edited ?? teamFor(reports?.last || '', uiLanguage)
  const known = reports?.records[team.number]
  const valid = validNumber(team.number)
  const canContinue = reports && valid && team.name.trim()
  const task = useTask()
  const heading = choice
    ? local('Team number sharing', 'Takım numarası paylaşımı')
    : local('Set up your PR workspace', 'PR çalışma alanınızı kurun')
  const confirm = !!known || !!choice
  const next = () => {
    if (!canContinue || task.busy) return
    if (known || choice) {
      void task.run(() => switchTeam('create', team, known ? 'skip' : choice!))
    } else start(reports, team.number)
  }
  return (
    <main className="first-run">
      <aside>
        <div className="start-brand">
          <img src="./icon.svg" alt="" />
          OpenTeamHQ
        </div>
        <div className="start-copy">
          <h2>{local('Your team’s PR desk', 'Takımınızın PR masası')}</h2>
          <p>
            {local(
              'Draft sponsor emails, check Impact evidence and collect feedback in a private team folder.',
              'Sponsor yazışmalarını hazırlayın, Impact çalışmalarınızın belgelerini kontrol edin ve geri bildirimleri takım klasörünüzde toplayın.',
            )}
          </p>
        </div>
        <div className="start-credit">
          <strong>IMC 4191</strong>
          <span>OpenTeamHQ {version}</span>
        </div>
      </aside>
      <div className="start-pane">
        <div className="start-inner">
          <div className="start-head">
            <LanguageControl />
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              next()
            }}
          >
            <h1>{heading}</h1>
            {choice ? (
              <ListingOptions number={team.number} choice={choice} choose={choose} />
            ) : (
              <>
                <div className="start-policy">
                  <PolicyLinks />
                </div>
                <TeamFields team={team} onChange={setEdited} />
                {team.number && !valid && (
                  <p className="number-warning">
                    <CircleAlert size={16} />
                    {local(
                      'Use 1 to 5 digits without a leading zero.',
                      'Başında sıfır olmadan 1 ila 5 rakam yazın.',
                    )}
                  </p>
                )}
                {known && (
                  <p className="setup-receipt" role="status">
                    {checking === team.number ? (
                      local('Checking registration…', 'Kayıt kontrol ediliyor…')
                    ) : (
                      <>
                        {known === 'listed' || known === 'private' ? (
                          <Check size={18} />
                        ) : (
                          <CircleAlert size={18} />
                        )}
                        {reportMessages[language()][known]}
                      </>
                    )}
                  </p>
                )}
              </>
            )}
            {task.error && <Alert>{task.error}</Alert>}
            <div className="start-next">
              {choice && (
                <Button
                  onClick={() => {
                    back()
                    task.setError('')
                  }}
                  disabled={task.busy}
                >
                  {local('Back', 'Geri')}
                </Button>
              )}
              <Button skin="primary" type="submit" disabled={task.busy || !canContinue}>
                {confirm ? (
                  <>
                    <FolderPlus />
                    {local('Choose location', 'Klasör seç')}
                  </>
                ) : (
                  <>
                    {local('Continue', 'Devam et')}
                    <ArrowRight />
                  </>
                )}
              </Button>
            </div>
          </form>
          <div className="start-links">
            <Button onClick={() => task.run(() => switchTeam('open'))} disabled={task.busy}>
              <FolderOpen />
              {local('Open existing folder', 'Mevcut klasörü aç')}
            </Button>
            <Button onClick={() => task.run(() => switchTeam('demo'))} disabled={task.busy}>
              <BookOpen />
              {local('Explore demo', 'Örnek takımı incele')}
            </Button>
          </div>
        </div>
      </div>
    </main>
  )
}
