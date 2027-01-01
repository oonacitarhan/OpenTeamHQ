import { Card } from '@/kit/card'
import { NativeSelect } from '@/kit/native-select'
import { Textarea } from '@/kit/textarea'
import { Input } from '@/kit/input'
import { t as uiText } from './i18n'
import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  ClipboardCopy,
  CloudOff,
  Eye,
  KeyRound,
  LoaderCircle,
  LockKeyhole,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Unplug,
} from 'lucide-react'
import { agyModel, apiModel, providerLabels, stamp, type Direct, type Provider } from '../shared/model'
import {
  parseResponse,
  promptFor,
  requestDefaults,
  type AssistantResult,
  type RequestOptions,
} from '../shared/assistant'
import { describeError, useDesk } from './desk'
import { Alert, Button, Dialog, Field, Toggle, useTask, Status } from './common'
import { Diff } from './editor'
import type { State } from '../main/providers'

const labels: Record<State, string> = {
  available: 'Available',
  connected: 'Connected',
  'signed-out': 'Not connected',
  'wrong-account': 'API billing disabled',
  missing: 'Not installed',
  unknown: 'Check failed',
}
const copy: Record<Direct, string> = {
  chatgpt:
    'Sign in with ChatGPT in your browser. OpenTeamHQ includes Codex and keeps this login separate from your regular CLI.',
  codex:
    'Use your existing Codex sign-in with ChatGPT on this device. API key billing is disabled for this connection.',
  antigravity:
    'Use a signed-in Google Antigravity CLI on this computer. OpenTeamHQ requests strict tool permissions. Use a trusted installation and review its own settings.',
  claude:
    'For users aged 18 or older. Uses the Claude Code sign-in already on this computer. To sign in, run claude auth login in a terminal, then refresh. Your Claude plan or API billing applies.',
  gemini:
    'For adult mentors using a school-approved, paid Google API project. Requests may incur charges. The key stays in memory until you disconnect or quit.',
  ollama:
    'Free local models with no account or key. The prompt stays on this computer and works offline. Install Ollama, download a model, then refresh. Small models can give weak reviews.',
}
function StateLabel({ state }: { state?: State }) {
  return (
    <Status tone={state === 'connected' ? 'green' : ''}>
      {state ? uiText(labels[state]) : uiText('Checking…')}
    </Status>
  )
}
export function ConnectionsPage() {
  const { connections, provider, setProvider, inspect, tell, run, go, draft } = useDesk()
  const [key, setKey] = useState(''),
    [model, setModel] = useState(apiModel),
    [consent, consentSet] = useState(false)
  const task = useTask()
  const [active, setActive] = useState('')
  const [expanded, setExpanded] = useState(false)
  const [setup, setSetup] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [percent, setPercent] = useState(0)
  useEffect(() => window.hq.onDownload(setPercent), [])
  const load = (action?: () => Promise<unknown>, name = '') =>
    task.run(async () => {
      setActive(name)
      try {
        if (action) await action()
        await inspect()
      } finally {
        setActive('')
      }
    })
  useEffect(() => {
    void load()
  }, [])
  function signIn(name: 'chatgpt' | 'antigravity', logout = false) {
    void load(async () => {
      const state = await window.hq.login(name, logout)
      if (state !== (logout ? 'signed-out' : 'connected'))
        throw Error(uiText('The account did not finish connecting. Try refreshing the status.'))
      if (!logout) setProvider(name)
      tell(logout ? uiText('Disconnected') : uiText('Account connected'))
    }, name)
  }
  function downloadGoogle() {
    void load(async () => {
      setDownloading(true)
      setPercent(0)
      try {
        await window.hq.installGoogle()
        setSetup(false)
        tell(uiText('Google connector ready. Check the Google account on this device.'))
      } finally {
        setDownloading(false)
      }
    }, 'antigravity')
  }
  function gemini(disconnect: boolean) {
    void load(async () => {
      await window.hq.gemini(disconnect ? '' : key, model)
      if (!disconnect) setProvider('gemini')
      setKey('')
      consentSet(false)
      setExpanded(false)
      tell(
        disconnect
          ? uiText('Key removed')
          : uiText('Key set for this session. It will be checked on your next request.'),
      )
    }, 'gemini')
  }
  return (
    <section className="surface connections">
      <div className="section-head">
        <h1>{uiText('AI connections')}</h1>
        <div className="row">
          {draft && (
            <Button skin="line" onClick={() => go('editor', draft.id)}>
              {uiText('Back to draft')}
            </Button>
          )}
          <Button skin="line" disabled={task.busy} onClick={() => load()}>
            <RefreshCw />
            {uiText('Refresh status')}
          </Button>
        </div>
      </div>
      <p className="description">
        {uiText(
          'Use your own account. Local checks work without one. Team files stay on this device until you choose what to include in a request.',
        )}
      </p>
      {task.error && <Alert>{task.error}</Alert>}
      <div className="provider-list">
        {(Object.keys(copy) as Direct[]).map((p) => {
          const state = connections?.[p]
          const online = state === 'connected'
          return (
            <Card key={p} className="provider">
              <div className="section-head">
                <h2>{uiText(providerLabels[p])}</h2>
                <StateLabel state={state} />
              </div>
              <p>{uiText(copy[p])}</p>
              <div className="row">
                {task.busy && active === p ? (
                  <>
                    <span className="icon-text" role="status">
                      <LoaderCircle className="spin" />
                      {downloading ? uiText('Downloading') + ' ' + percent + '%' : uiText('Connecting…')}
                    </span>
                    <Button skin="line" onClick={() => run(() => window.hq.cancel())}>
                      {uiText('Cancel')}
                    </Button>
                  </>
                ) : (
                  <>
                    {online &&
                      (provider === p ? (
                        <span className="icon-text good">
                          <Check />
                          {uiText('Selected')}
                        </span>
                      ) : (
                        <Button skin="line" onClick={() => setProvider(p)}>
                          {uiText('Use for reviews')}
                        </Button>
                      ))}
                    {p === 'chatgpt' && (
                      <Button
                        skin={online ? 'plain' : 'primary'}
                        disabled={task.busy}
                        onClick={() => signIn('chatgpt', online)}
                      >
                        {online ? uiText('Sign out') : uiText('Sign in with ChatGPT')}
                        {!online && <ArrowUpRight />}
                      </Button>
                    )}
                    {p === 'codex' && !online && (
                      <Button skin="line" onClick={() => run(() => window.hq.link('openai'))}>
                        {uiText('Codex sign-in guide')}
                        <ArrowUpRight />
                      </Button>
                    )}
                    {p === 'antigravity' &&
                      !online &&
                      (state === 'missing' || state === 'unknown' ? (
                        <>
                          {state === 'missing' && connections?.googleSetupAvailable && (
                            <Button skin="line" disabled={task.busy} onClick={() => setSetup(!setup)}>
                              {setup ? uiText('Cancel setup') : uiText('Set up Gemini')}
                            </Button>
                          )}
                          <Button skin="line" onClick={() => run(() => window.hq.link('agy'))}>
                            {uiText('Google setup guide')}
                            <ArrowUpRight />
                          </Button>
                        </>
                      ) : (
                        <Button skin="line" disabled={task.busy} onClick={() => signIn('antigravity')}>
                          {uiText('Sign in with Google')}
                          <ArrowUpRight />
                        </Button>
                      ))}
                    {p === 'claude' && !online && (
                      <Button skin="line" onClick={() => run(() => window.hq.link('claude'))}>
                        {uiText('Claude sign-in guide')}
                        <ArrowUpRight />
                      </Button>
                    )}
                    {p === 'ollama' && !online && (
                      <Button skin="line" onClick={() => run(() => window.hq.link('ollama'))}>
                        {uiText('Ollama setup guide')}
                        <ArrowUpRight />
                      </Button>
                    )}
                    {p === 'gemini' &&
                      (online ? (
                        <Button onClick={() => gemini(true)}>{uiText('Disconnect')}</Button>
                      ) : (
                        <Button skin="line" onClick={() => setExpanded(!expanded)}>
                          <KeyRound />
                          {expanded ? uiText('Cancel setup') : uiText('Use an API key')}
                        </Button>
                      ))}
                  </>
                )}
              </div>
              {p === 'antigravity' && setup && state === 'missing' && !task.busy && (
                <div className="api-form">
                  <p>
                    {uiText(
                      'Download Antigravity CLI 1.6.1 from Google to this app’s private folder. OpenTeamHQ checks the download against the release checksum. No administrator access is needed.',
                    )}
                  </p>
                  <p>
                    {uiText(
                      'Google may recognize an existing Antigravity account on this computer. Check your account and plan in Antigravity before using it.',
                    )}
                  </p>
                  <Button skin="primary" onClick={downloadGoogle}>
                    {uiText('Download 325 MB')}
                  </Button>
                </div>
              )}
              {p === 'gemini' && expanded && !online && (
                <form
                  className="api-form"
                  onSubmit={(e) => {
                    e.preventDefault()
                    gemini(false)
                  }}
                >
                  <div className="fields">
                    <Field label={uiText('API key')}>
                      <Input
                        type="password"
                        value={key}
                        onChange={(e) => setKey(e.target.value)}
                        autoComplete="off"
                        autoFocus
                        maxLength={300}
                      />
                    </Field>
                    <Field label={uiText('Model ID')}>
                      <Input value={model} onChange={(e) => setModel(e.target.value)} maxLength={60} />
                    </Field>
                  </div>
                  <Toggle checked={consent} onChange={consentSet}>
                    {uiText(
                      'I am an adult authorized to use this paid project. I have checked its privacy and billing settings.',
                    )}
                  </Toggle>
                  <div className="row">
                    <Button type="submit" skin="primary" disabled={!consent || !key.trim() || task.busy}>
                      {uiText('Use for this session')}
                    </Button>
                    <Button onClick={() => run(() => window.hq.link('google'))}>
                      {uiText('Key instructions')}
                      <ArrowUpRight />
                    </Button>
                  </div>
                </form>
              )}
            </Card>
          )
        })}
      </div>
      <h2>{uiText('Browser handoff')}</h2>
      <p>
        {uiText(
          'Choose ChatGPT, Gemini or Copilot in the review window. Copy a checked prompt, paste it into your own browser session and bring the JSON reply back here. Browser logins stay in the browser.',
        )}
      </p>
      <div className="row">
        {(['webChat', 'webGem', 'webCopilot'] as const).map((p) => (
          <Button key={p} skin="line" onClick={() => setProvider(p)}>
            {p === provider && <Check />}
            {uiText(providerLabels[p])}
          </Button>
        ))}
      </div>
      <p className="hint">
        <ShieldCheck />
        {uiText(
          'Follow school policies and your provider’s eligibility and data rules. Sign out after using a shared computer.',
        )}
      </p>
    </section>
  )
}

export function AssistantDialog() {
  const {
    draft,
    w,
    show,
    go,
    change,
    provider,
    setProvider,
    connections,
    inspect,
    flush,
    getDraft,
    setActive,
    setTab,
    setCollapsed,
    tell,
  } = useDesk()
  const d = draft!
  const task = useTask()
  const [options, setOptions] = useState<RequestOptions>(() => ({
    ...requestDefaults(),
    mode: d.body.trim() ? 'review' : d.kind === 'impact' ? 'question' : 'draft',
  }))
  const [model, setModel] = useState(agyModel)
  const [consent, setConsent] = useState(false)
  const [picked, setPicked] = useState('')
  const [paste, setPaste] = useState(false)
  const [raw, setRaw] = useState('')
  const [response, setResponse] = useState<AssistantResult | null>(null)
  const [writing, setWriting] = useState(false)
  const [custom, setCustom] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const chosen = useRef(false)
  const [pending, setPending] = useState(false)
  const web = provider === 'webChat' || provider === 'webGem' || provider === 'webCopilot'
  const localModels = connections?.ollamaModels ?? []
  const local = localModels.includes(picked) ? picked : (localModels[0] ?? '')
  const available = web || connections?.[provider as Direct] === 'connected'
  useEffect(() => {
    let active = true
    void inspect()
      .then((states) => {
        if (
          active &&
          !chosen.current &&
          provider === 'chatgpt' &&
          states.chatgpt !== 'connected' &&
          states.codex === 'connected'
        ) {
          setProvider('codex')
          setConsent(false)
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])
  useEffect(() => {
    if (!task.busy) return
    const t = setInterval(() => setElapsed((x) => x + 1), 1000)
    return () => clearInterval(t)
  }, [task.busy])
  let preview = '',
    problem = ''
  try {
    preview = promptFor(d, w, options)
  } catch (e) {
    problem = describeError(e)
  }
  function patch(patch: Partial<RequestOptions>) {
    setOptions({ ...options, ...patch })
    setConsent(false)
    task.setError('')
  }
  const optionsList: [
    keyof Pick<RequestOptions, 'brief' | 'profile' | 'tiers' | 'relationship' | 'memory' | 'evidence'>,
    string,
    boolean,
  ][] = [
    ['brief', 'Review brief', !!w.notes.brief],
    ['profile', 'Team profile', !!w.notes.profile],
    ['relationship', 'Linked sponsor or grant', !!d.sponsorId || !!d.grantId],
    ['tiers', 'Sponsor benefits', d.kind === 'sponsor' && !!w.notes.tiers],
    ['evidence', 'Linked activities', !!d.eventIds.length],
    ['memory', 'Prior dismissals', d.decisions.some((a) => a.action === 'dismissed')],
  ]
  function receive(answer: string) {
    const data = parseResponse(answer, d, options.mode, provider)
    setResponse(data)
    setPaste(false)
  }
  function runPrompt() {
    void task.run(async () => {
      setElapsed(0)
      await flush()
      const fresh = getDraft()
      if (paste) {
        receive(raw)
        return
      }
      setPending(true)
      try {
        const result = await window.hq.run({
          key: w.key,
          draft: fresh,
          options,
          provider,
          preview,
          model: provider === 'antigravity' ? model : provider === 'ollama' ? local : undefined,
        })
        if (web) {
          setCustom(false)
          setPaste(true)
        } else receive(result)
      } finally {
        setPending(false)
      }
    })
  }
  function accept(useBody: boolean) {
    if (!response) return
    const includingText = useBody && !!response.proposedBody
    const details = [
      custom ? 'Imported from a pasted reply.' : '',
      options.instructions ? 'Request · ' + options.instructions : '',
      response.summary,
    ]
      .filter(Boolean)
      .join('\n')
      .slice(0, 3200)
    const messages = details
      ? [...d.messages, { ref: 'AI', by: providerLabels[provider], at: stamp(), text: details }].slice(
          -400,
        )
      : d.messages
    change(
      {
        aiUsed: true,
        comments: [...response.comments, ...d.comments].slice(0, 200),
        messages,
        ...(includingText ? { body: response.proposedBody } : {}),
      },
      includingText ? 'Before AI suggestion' : 'Before AI review',
    )
    setActive(response.comments[0]?.id || '')
    setTab('review')
    setCollapsed(false)
    show(null)
    tell(
      includingText
        ? uiText('Suggestion applied. Earlier version saved.')
        : uiText('Review saved to this draft'),
    )
  }
  function close() {
    if (!task.busy) show(null)
  }
  return (
    <Dialog
      title={
        response
          ? uiText('Review the response')
          : paste
            ? uiText('Bring the reply back')
            : uiText('Review with AI')
      }
      width="wide"
      locked={task.busy}
      close={close}
    >
      <div className="dialog-body">
        {response ? (
          <section className="result-preview">
            <div className="hint">
              <Check />
              {uiText(providerLabels[provider])} · {response.comments.length}
              {' ' + uiText('new comments')}
            </div>
            {response.summary && <p>{response.summary}</p>}
            {response.skipped > 0 && (
              <p>
                {response.skipped}
                {' ' + uiText('duplicate or unmatched comments skipped.')}
              </p>
            )}
            {response.comments.map((c) => (
              <div className="review-sample" key={c.id}>
                <strong>{c.title}</strong>
                {c.quote && <blockquote>{c.quote}</blockquote>}
                <p>{c.detail}</p>
                {c.suggestion && <ins>{c.suggestion}</ins>}
              </div>
            ))}
            {response.proposedBody && (
              <>
                <Toggle checked={writing} onChange={setWriting}>
                  {uiText('Compare with the current draft')}
                </Toggle>
                {writing ? (
                  <Diff before={d.body} after={response.proposedBody} />
                ) : (
                  <div className="preview-copy">{response.proposedBody}</div>
                )}
              </>
            )}
            <p className="hint">
              {uiText('Check every claim. Only accepted changes enter your draft.')}
            </p>
          </section>
        ) : paste ? (
          <>
            <p>
              {custom
                ? uiText('Paste the complete JSON reply for this draft.')
                : uiText('The prompt is on your clipboard. Paste it in') +
                  ' ' +
                  uiText(providerLabels[provider]) +
                  uiText(', then paste the complete JSON reply below.')}
            </p>
            <Field label={uiText('Review reply')}>
              <Textarea
                rows={12}
                value={raw}
                onChange={(e) => setRaw(e.target.value)}
                placeholder={uiText('Paste JSON response')}
                autoFocus
                maxLength={90000}
              />
            </Field>
            <Button
              skin="line"
              onClick={() => {
                setPaste(false)
                task.setError('')
              }}
            >
              {uiText('Back to preview')}
            </Button>
          </>
        ) : (
          <>
            <div className="ai-grid">
              <div className="ai-choices">
                <Field label={uiText('Provider')}>
                  <NativeSelect
                    className="w-full"
                    disabled={task.busy}
                    value={provider}
                    onChange={(e) => {
                      chosen.current = true
                      setProvider(e.target.value as Provider)
                      setConsent(false)
                      task.setError('')
                    }}
                  >
                    {Object.entries(providerLabels).map(([id, label]) => (
                      <option key={id} value={id}>
                        {uiText(label)}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
                {!available && !task.busy && (
                  <Button skin="quiet" onClick={() => go('ai')}>
                    <Unplug />
                    {uiText('Manage connections')}
                    <ChevronRight />
                  </Button>
                )}
                {provider === 'antigravity' && (
                  <Field
                    label={uiText('Gemini model')}
                    hint={uiText('Use a Gemini slug listed by agy models.')}
                  >
                    <Input
                      maxLength={77}
                      disabled={task.busy}
                      value={model}
                      onChange={(e) => {
                        setModel(e.target.value)
                        setConsent(false)
                      }}
                    />
                  </Field>
                )}
                {provider === 'ollama' && localModels.length > 0 && (
                  <Field label={uiText('Local model')}>
                    <select
                      disabled={task.busy}
                      value={local}
                      onChange={(e) => {
                        setPicked(e.target.value)
                        setConsent(false)
                      }}
                    >
                      {localModels.map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </Field>
                )}
                <Field label={uiText('What do you need?')}>
                  <NativeSelect
                    className="w-full"
                    disabled={task.busy}
                    value={options.mode}
                    onChange={(e) => patch({ mode: e.target.value as RequestOptions['mode'] })}
                  >
                    <option value="review">{uiText('Review and pin comments')}</option>
                    <option value="question">{uiText('Ask about this draft')}</option>
                    {d.kind !== 'impact' && (
                      <option value="draft">{uiText('Suggest a draft for comparison')}</option>
                    )}
                  </NativeSelect>
                </Field>
                <Field
                  label={
                    options.mode === 'review'
                      ? uiText('Focus (optional)')
                      : options.mode === 'draft'
                        ? uiText('Verified facts and request')
                        : uiText('Your question')
                  }
                >
                  <Textarea
                    disabled={task.busy}
                    rows={3}
                    value={options.instructions}
                    maxLength={1500}
                    placeholder={
                      options.mode === 'draft'
                        ? uiText('What happened? What are you asking for?')
                        : uiText('What still needs evidence?')
                    }
                    onChange={(e) => patch({ instructions: e.target.value })}
                  />
                </Field>
                <h3>{uiText('Include with the draft')}</h3>
                {optionsList
                  .filter((t) => t[2])
                  .map(([key, label]) => (
                    <Toggle
                      key={key}
                      checked={options[key]}
                      disabled={task.busy}
                      onChange={(v) => patch({ [key]: v })}
                    >
                      {uiText(label)}
                    </Toggle>
                  ))}
              </div>
              <div className="ai-preview">
                <h3>
                  <Eye />
                  {uiText('Exact prompt')}
                </h3>
                {problem ? (
                  <Alert>{uiText(problem)}</Alert>
                ) : (
                  <pre role="region" aria-label={uiText('Prompt text')} tabIndex={0}>
                    {preview}
                  </pre>
                )}
                <small>
                  <LockKeyhole />
                  {uiText(
                    'Address fields, attachment files and internal discussions are excluded. Review names and facts in the text yourself.',
                  )}
                </small>
              </div>
            </div>
            {provider === 'gemini' && (
              <p className="hint">
                {uiText('The Gemini API uses your paid Google project. Usage charges may apply.')}
              </p>
            )}
            {provider === 'claude' && (
              <p className="hint">
                {uiText(
                  'Claude is for users aged 18 or older. Uses your own Claude account, plan and privacy settings.',
                )}
              </p>
            )}
            {provider === 'antigravity' && (
              <p className="hint">
                {uiText(
                  'Uses your local Antigravity settings and account. Check your Google plan and privacy controls first.',
                )}
              </p>
            )}
            {web && (
              <p className="hint">
                {uiText(
                  'This copies the prompt to your clipboard and opens the website. You paste it there yourself.',
                )}
              </p>
            )}
            {!task.busy && (
              <Toggle checked={consent} disabled={!!problem} onChange={setConsent}>
                {uiText('I reviewed the prompt and have permission to share it with this provider.')}
              </Toggle>
            )}
            {task.busy && (
              <p className="icon-text" role="status">
                <LoaderCircle className="spin" />
                {uiText('Waiting for') + ' '}
                {uiText(providerLabels[provider])} · {elapsed}
                {uiText('s')}
              </p>
            )}
            {!task.busy && !available && !web && (
              <p className="hint">
                <CloudOff />
                {uiText('Connect this account or choose a browser handoff.')}
              </p>
            )}
            <Button
              skin="quiet"
              disabled={task.busy || !!problem}
              onClick={() => {
                setCustom(true)
                setPaste(true)
                task.setError('')
              }}
            >
              {uiText('I already have a JSON response')}
            </Button>
          </>
        )}
        {task.error && <Alert>{task.error}</Alert>}
      </div>
      <div className="dialog-foot">
        {response ? (
          <>
            <Button onClick={close}>{uiText('Discard response')}</Button>
            <Button skin={response.proposedBody ? 'line' : 'primary'} onClick={() => accept(false)}>
              <Check />
              {uiText('Save review')}
            </Button>
            {response.proposedBody && (
              <Button skin="primary" onClick={() => accept(true)}>
                {uiText('Use suggested text')}
                <ArrowRight />
              </Button>
            )}
          </>
        ) : task.busy ? (
          <Button skin="line" disabled={!pending} onClick={() => void window.hq.cancel()}>
            {uiText('Cancel request')}
          </Button>
        ) : (
          <>
            <Button onClick={close}>{uiText('Cancel')}</Button>
            {!available && !web && !paste ? (
              <Button skin="primary" onClick={() => go('ai')}>
                {uiText('Connect account')}
                <ArrowRight />
              </Button>
            ) : (
              <Button
                skin="primary"
                disabled={paste ? !raw.trim() : !consent || !!problem}
                onClick={runPrompt}
              >
                {paste ? (
                  <>
                    <Check />
                    {uiText('Check reply')}
                  </>
                ) : web ? (
                  <>
                    <ClipboardCopy />
                    {uiText('Copy and open')}
                  </>
                ) : (
                  <>
                    <Sparkles />
                    {uiText('Run with') + ' '}
                    {uiText(providerLabels[provider])}
                  </>
                )}
              </Button>
            )}
          </>
        )}
      </div>
    </Dialog>
  )
}
