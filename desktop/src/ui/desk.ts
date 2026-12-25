import { t as uiText } from './i18n'
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import {
  checkpoint,
  snapshot,
  stamp,
  type Draft,
  type Workspace,
  type Table,
  type Note,
  type Kind,
  type Provider,
} from '../shared/model'
import { review } from '../shared/review'
import type { Format, ListingChoice } from '../shared/bridge'
import type { ReportResult, ReportState } from '../../../registry/choices.mjs'
import { reportMessages, type Language } from '../../../registry/language.mjs'
import { activate, language, local, errorMessage } from './i18n'
import type { Exchange } from '../shared/exchange'
import { findGaps } from '../shared/gaps'
import type { Connections } from '../main/providers'
export type Page = 'editor' | 'drafts' | 'week' | 'brief' | 'settings' | 'ai' | 'gaps' | Table
export type Popup =
  | {
      type:
        'workspace' | 'search' | 'export' | 'assistant' | 'history' | 'comment' | 'metadata' | 'operator'
    }
  | { type: 'new'; kind?: Kind; sponsor?: string; grant?: string; event?: string }
  | { type: 'row'; table: Table; id?: string }
  | { type: 'status'; state: Draft['state'] }
  | { type: 'dismiss'; id: string }
  | { type: 'gap'; key: string }
  | { type: 'exchange'; file: Exchange }
  | { type: 'restore'; index: number }
export type Tab = 'review' | 'sources' | 'history'
export const describeError = (e: unknown) =>
  errorMessage(e instanceof Error ? e.message : 'Cannot complete this action. Try again.')
export type Desk = ReturnType<typeof useModel>
export const DeskContext = createContext<Desk | null>(null)
export function useDesk() {
  return useContext(DeskContext)!
}
export function useModel() {
  const [uiLanguage, setUiLanguage] = useState<Language>('en')
  async function selectLanguage(choice?: Language) {
    const next = await window.hq.interfaceLanguage(choice)
    activate(next)
    setUiLanguage(next)
  }
  const [reports, setReports] = useState<ReportState | null>(null)
  const [setupTeam, setSetupTeam] = useState('')
  const [checking, setChecking] = useState('')
  const [workspace, setWorkspace] = useState<Workspace | null>(null)
  const [version, setVersion] = useState(''),
    [loading, setLoading] = useState(true),
    [bootError, setBootError] = useState('')
  const [page, setPage] = useState<Page>('editor')
  const [tab, setTab] = useState<Tab>('review')
  const [selection, setSelection] = useState({ from: 0, to: 0, text: '' })
  const [note, setNote] = useState<Note>('brief')
  const [popup, setPopup] = useState<Popup | null>(null)
  const [noteRevision, resetNote] = useState(0)
  const [gaps, setGaps] = useState<ReturnType<typeof findGaps>>({ open: [], set_aside: [] })
  const [id, setId] = useState(''),
    [active, setActive] = useState(''),
    [operator, setOperator] = useState('PR lead')
  const [notice, setNotice] = useState(''),
    [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [conflict, setConflict] = useState('')
  const [provider, setProvider] = useState<Provider>('chatgpt')
  const [connections, setConnections] = useState<Connections | null>(null)
  const [collapsed, setCollapsed] = useState(false)
  const [sidebarHidden, setSidebarHidden] = useState(false)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('')
  const current = useRef<Workspace | null>(null)
  const pending = useRef(new Set<string>())
  const timer = useRef<number>(0)
  const writing = useRef<Promise<void> | null>(null)
  const unsavedPanel = useRef(false)
  const w = workspace!
  const draft = w?.drafts.find((d) => d.id === id)
  function tell(message: string) {
    setNotice(message)
    setError('')
  }
  function fail(e: unknown) {
    setError(describeError(e))
  }
  function run(fn: () => Promise<unknown> | unknown) {
    try {
      void Promise.resolve(fn()).catch(fail)
    } catch (e) {
      fail(e)
    }
  }
  function update(w: Workspace) {
    current.current = w
    setWorkspace(w)
  }
  function panelDirty(value: boolean) {
    unsavedPanel.current = value
    window.hq.dirty(value || pending.current.size > 0)
  }
  function show(next: Popup | null) {
    if (next && page === 'brief' && ['new', 'row', 'exchange'].includes(next.type) && !clean()) return
    setPopup(next)
  }
  function clean() {
    if (!unsavedPanel.current) return true
    if (!window.confirm(uiText('Leave without saving your changes?'))) return false
    if (page === 'brief') resetNote((n) => n + 1)
    panelDirty(false)
    return true
  }
  function load(w: Workspace) {
    update(w)
    show(null)
    setBootError('')
    setConflict('')
    setError('')
    setNote('brief')
    const first = w.drafts.find((d) => d.state !== 'archived')
    setPage(first ? 'editor' : 'drafts')
    setTab('review')
    setId(first?.id ?? '')
    setActive('')
    setSelection({ from: 0, to: 0, text: '' })
    setQuery('')
    setFilter('')
    setOperator(w.demo ? uiText('PR lead') : 'PR')
    if (w.shared) show({ type: 'operator' })
  }
  async function showReceipt(result: ReportResult) {
    setReports(await window.hq.reports())
    setNotice(
      (result.number ? local('Team ', 'Takım ') + result.number + ' · ' : '') +
        reportMessages[language()][result.status],
    )
  }
  async function readChoice(startup = false) {
    const state = await window.hq.reports()
    setReports(state)
    const pending = state.records[state.last] === 'unknown' ? state.last : ''
    if (pending) setChecking(pending)
    try {
      const result = await window.hq.setupResult()
      if (result) {
        if (startup) setSetupTeam(result.number)
        await showReceipt(result)
      }
    } finally {
      if (pending) setChecking((old) => (old === pending ? '' : old))
    }
  }
  useEffect(() => {
    selectLanguage()
      .catch(() => activate('en'))
      .then(() => {
        run(() => readChoice(true))
        return window.hq.session()
      })
      .then((s) => {
        setVersion(s.version)
        if (s.workspace) load(s.workspace)
        else setBootError(errorMessage(s.lastError))
      })
      .catch((e) => setBootError(describeError(e)))
      .finally(() => setLoading(false))
  }, [])
  useEffect(() => {
    if (!notice) return
    const n = setTimeout(() => setNotice(''), 3600)
    return () => clearTimeout(n)
  }, [notice])
  // Gaps follow every change, but wait until typing stops.
  const gapsBefore = useRef<{ workspace: string; keys: Set<string> } | null>(null)
  useEffect(() => {
    // A table that waits for repair has no rows, which would look like closed gaps.
    if (!w || w.broken.events) return
    const first = gapsBefore.current?.workspace !== w.key
    const compare = () => {
      const next = findGaps(w)
      const keys = new Set(next.open.map((g) => g.key))
      const old = gapsBefore.current
      setGaps(next)
      gapsBefore.current = { workspace: w.key, keys }
      if (first || !old) return
      const added = [...keys].filter((k) => !old.keys.has(k)).length
      const closed = [...old.keys].filter((k) => !keys.has(k)).length
      if (added || closed) tell(uiText('Gaps: {0} new, {1} closed', added, closed))
    }
    if (first) return compare()
    const n = window.setTimeout(compare, 1500)
    return () => window.clearTimeout(n)
  }, [workspace])
  // Bring in changes from disk only when no form or unsaved note could be overwritten.
  const [changedOnDisk, setChangedOnDisk] = useState(0)
  useEffect(
    () => window.hq.onChange((key) => key === current.current?.key && setChangedOnDisk((n) => n + 1)),
    [],
  )
  useEffect(() => {
    if (!changedOnDisk || popup || unsavedPanel.current) return
    let active = true
    const load = async () => {
      let before, next
      do {
        await flush()
        before = current.current!
        next = await window.hq.reload(before.key)
        if (!active || unsavedPanel.current) return
      } while (before !== current.current)
      const records = (x: Workspace) => JSON.stringify([x.revisions, x.notApplicable, x.teamCopies])
      if (records(before) === records(next)) return
      update(next)
      if (page === 'brief') resetNote((n) => n + 1)
    }
    // A failed save already shows its own message.
    void load().catch(() => {})
    return () => {
      active = false
    }
  }, [changedOnDisk, popup, page])
  async function drain() {
    try {
      while (pending.current.size) {
        const id = [...pending.current][0]
        const before = current.current!
        const data = before.drafts.find((item) => item.id === id)!
        const saved = await window.hq.saveDraft(before.key, data)
        if (before.key !== current.current?.key) throw Error(uiText('Workspace switched during save.'))
        const now = current.current
        const same = now.drafts.find((d) => d.id === id) === data
        update({ ...now, drafts: now.drafts.map((d) => (d.id !== id ? d : { ...d, ...saved })) })
        if (same) pending.current.delete(id)
      }
      setConflict('')
    } catch (e) {
      setConflict(describeError(e))
      throw e
    } finally {
      writing.current = null
      setSaving(false)
      window.hq.dirty(pending.current.size > 0 || unsavedPanel.current)
    }
  }
  async function flush() {
    window.clearTimeout(timer.current)
    if (!writing.current && pending.current.size) writing.current = drain()
    if (writing.current) await writing.current
  }
  function save(d: Draft) {
    const w = current.current!
    const next = {
      ...d,
      updated: stamp(),
      contactVersion: d.historyChecked && d.sponsorId ? (w.rowVersions.sponsors[d.sponsorId] ?? '') : '',
    }
    update({
      ...w,
      drafts: w.drafts.some((x) => x.id === d.id)
        ? w.drafts.map((x) => (x.id === d.id ? next : x))
        : [next, ...w.drafts],
    })
    pending.current.add(d.id)
    window.hq.dirty(true)
    setSaving(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      void flush().catch(() => {})
    }, 460)
  }
  function change(patch: Partial<Draft>, label = '', target = id) {
    const d = current.current!.drafts.find((x) => x.id === target)
    if (!d) throw Error(uiText('Choose a draft to edit.'))
    const modified = Object.keys(patch).some((k) => Object.hasOwn(snapshot(d), k))
    const checkpointNeeded = modified && d.state !== 'editing'
    const original =
      label || checkpointNeeded ? checkpoint(d, label || 'Before editing ' + d.state, operator) : d
    const reopen = d.state === 'reviewed' && (patch.comments || patch.decisions)
    save({
      ...original,
      ...patch,
      ...(modified || reopen
        ? {
            state: modified ? ('editing' as const) : ('review' as const),
            reviewedBy: '',
            checkedAt: '',
            checkedSources: '',
            checkedContent: '',
            outdated: !!reopen,
          }
        : {}),
    })
  }
  function go(next: Page, target = '', selectedNote?: Note) {
    if (!clean()) return
    setPage(next)
    if (next === 'editor' && target) {
      setId(target)
      setActive('')
      setTab('review')
      setSelection({ from: 0, to: 0, text: '' })
    }
    if (selectedNote) setNote(selectedNote)
    show(null)
    setQuery('')
    setFilter('')
    setError('')
    setSidebarHidden(false)
  }
  async function refresh() {
    if (!clean()) return
    await flush()
    const next = await window.hq.reload(w.key)
    update(next)
    if (!next.drafts.some((x) => x.id === id) && page === 'editor') go('drafts')
    tell(uiText('Workspace reloaded'))
  }
  async function switchTeam(
    type: 'open' | 'demo' | 'create',
    team?: Parameters<typeof window.hq.create>[0],
    choice: ListingChoice = 'skip',
  ) {
    if (!clean()) return
    await flush()
    const next =
      type === 'demo'
        ? await window.hq.demo()
        : type === 'create'
          ? await window.hq.create(team!, choice)
          : await window.hq.open()
    if (next) {
      load(next)
      setSetupTeam('')
      if (type === 'create') run(() => readChoice())
    }
  }
  async function recover(keep: boolean) {
    const next = await window.hq.reload(w.key)
    const edits = current.current!.drafts.filter((d) => pending.current.has(d.id))
    if (!keep && !window.confirm(uiText('Discard unsaved changes and load the copies from disk?')))
      return
    pending.current.clear()
    window.clearTimeout(timer.current)
    setConflict('')
    window.hq.dirty(false)
    update(next)
    if (keep) {
      let target = ''
      for (const d of edits) {
        const copy = {
          ...d,
          id: crypto.randomUUID(),
          revision: '',
          title: d.title.slice(0, 475) + ' (recovered)',
          state: 'editing' as const,
          reviewedBy: '',
          checkedAt: '',
          checkedSources: '',
          checkedContent: '',
          historyChecked: false,
        }
        save(copy)
        target = copy.id
      }
      go('editor', target)
      await flush()
    } else go('drafts')
  }
  async function openReview() {
    if (!clean()) return
    await flush()
    const file = await window.hq.openReview(w.key)
    if (file) show({ type: 'exchange', file })
  }
  async function shareDraft(share: boolean) {
    await flush()
    const d = current.current!.drafts.find((d) => d.id === id)!
    update(await window.hq.shareDraft(w.key, d.id, share, d.revision))
    show(null)
    tell(
      uiText(
        share
          ? 'Copy saved to knowledge/comms/shared-drafts. Commit and push it to reach the team.'
          : 'Shared copy removed. Earlier Git commits can still contain it.',
      ),
    )
  }
  async function output(format: Format) {
    await flush()
    const personal = ['markdown', 'email', 'text', 'pdf', 'review'].includes(format)
    const data = personal ? current.current!.drafts.find((d) => d.id === id)! : null
    const done = await window.hq.exportFile(w.key, format, data)
    if (done) {
      show(null)
      tell(uiText('Saved') + ' ' + done)
    }
  }
  function commentDecision(
    cid: string,
    action: Draft['decisions'][number]['action'],
    reason = '',
    body?: string,
  ) {
    const d = current.current!.drafts.find((d) => d.id === id)!
    const c = review(d, current.current!).open.find((x) => x.id === cid)
    if (!c) throw Error(uiText('The wording has changed. Check the updated comment.'))
    const decision = {
      id: c.id,
      quote: c.quote,
      title: c.title,
      detail: c.detail,
      reason,
      action,
      by: operator,
      at: stamp(),
    }
    change(
      { decisions: [decision, ...d.decisions].slice(0, 400), ...(body !== undefined ? { body } : {}) },
      body !== undefined ? 'Before suggestion' : '',
    )
    show(null)
    setActive('')
    tell(
      action === 'dismissed'
        ? uiText('Dismissal saved')
        : action === 'applied'
          ? uiText('Suggestion applied')
          : uiText('Comment resolved'),
    )
  }
  async function inspect() {
    const account = await window.hq.connections()
    setConnections(account)
    return account
  }
  function getDraft() {
    return current.current!.drafts.find((x) => x.id === id)!
  }
  return {
    w,
    draft,
    loading,
    version,
    bootError,
    page,
    setPage,
    go,
    run,
    tell,
    notice,
    error,
    setError,
    fail,
    update,
    save,
    change,
    load,
    conflict,
    recover,
    saving,
    flush,
    refresh,
    switchTeam,
    reports,
    uiLanguage,
    selectLanguage,
    setupTeam,
    checking,
    showReceipt,
    openReview,
    shareDraft,
    output,
    active,
    setActive,
    tab,
    setTab,
    popup,
    show,
    operator,
    setOperator,
    note,
    setNote,
    noteRevision,
    gaps,
    connections,
    setConnections,
    provider,
    setProvider,
    inspect,
    query,
    setQuery,
    filter,
    setFilter,
    collapsed,
    setCollapsed,
    sidebarHidden,
    setSidebarHidden,
    commentDecision,
    selection,
    setSelection,
    getDraft,
    clean,
    panelDirty,
  }
}
