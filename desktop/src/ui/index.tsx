import { Gaps } from './gaps'
import { t as uiText } from './i18n'
import { LanguageControl, Welcome } from './welcome'
import { ListingSettings } from './sharing'
import { useEffect, useSyncExternalStore, Component, type CSSProperties, type ReactNode } from 'react'
import { Card } from '@/kit/card'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from '@/kit/sidebar'
import { TooltipProvider } from '@/kit/tooltip'
import { createRoot } from 'react-dom/client'
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronsUpDown,
  ChevronRight,
  Download,
  FilePlus2,
  FolderOpen,
  FolderSync,
  PanelLeft,
  Plus,
  Search,
  Settings2,
  Sparkles,
  Unplug,
  UserRound,
} from 'lucide-react'
import { DeskContext, useDesk, useModel, type Page } from './desk'
import { Alert, Button, Count, Feedback, IconButton, icons, pages, pageIcons, shortcut } from './common'
import { kinds, providerLabels } from '../shared/model'
import { onHold } from '../shared/review'
import { EditorScreen } from './editor'
import { Records, Week, DraftList, TeamBrief } from './records'
import { ConnectionsPage, AssistantDialog } from './ai'
import { Popups } from './dialogs'
import './app.css'

const links: Page[] = [
  'drafts',
  'week',
  'sponsors',
  'events',
  'gaps',
  'grants',
  'ledger',
  'handover',
  'brief',
]
/** The review panel leaves no room for page names in a narrow window. */
const tight = matchMedia('(max-width: 1110px)')
function useTight() {
  return useSyncExternalStore(
    (changed) => {
      tight.addEventListener('change', changed)
      return () => tight.removeEventListener('change', changed)
    },
    () => tight.matches,
  )
}
function Navigation() {
  const { gaps, go, page, w, show, draft, sidebarHidden, operator, connections, provider } = useDesk()
  const recent = w.drafts
    .filter((d) => d.state !== 'archived')
    .sort((a, b) => b.updated.localeCompare(a.updated))
    .slice(0, 5)
  const counts: Partial<Record<Page, number>> = {
    drafts: w.drafts.filter((d) => d.state !== 'archived').length,
    gaps: gaps.open.length,
  }
  return (
    <Sidebar
      variant="inset"
      collapsible={sidebarHidden ? 'offcanvas' : 'icon'}
      className="sidebar"
      role="complementary"
      aria-label={uiText('Workspace navigation')}
      inert={sidebarHidden}
    >
      <SidebarHeader>
        <div className="flex h-9 items-center gap-2 overflow-hidden px-1 text-lg font-bold tracking-tight">
          <img
            className="size-7 shrink-0 group-data-[collapsible=icon]:size-6"
            src="./icon-small.svg"
            alt=""
          />
          <span className="group-data-[collapsible=icon]:hidden">OpenTeamHQ</span>
        </div>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              className="team-chooser border border-border bg-background group-data-[collapsible=icon]:border-0"
              tooltip={w.team.name}
              aria-label={
                uiText('Switch workspace,') +
                ' ' +
                w.team.name +
                (w.demo ? uiText(', demo') : uiText(', team') + ' ' + w.team.number)
              }
              onClick={() => show({ type: 'workspace' })}
            >
              {w.team.number === '4191' ? (
                <img className="size-8 shrink-0 object-contain" src="./imc.svg" alt="" />
              ) : (
                <span className="grid size-8 shrink-0 place-content-center rounded-md bg-[#e1e8f5] text-xs font-bold text-[#3e577e]">
                  {w.demo
                    ? w.team.name.replace(/(\S)\S*\s*/g, '$1').slice(0, 2)
                    : w.team.name.slice(0, 2).toUpperCase()}
                </span>
              )}
              <span className="grid min-w-0 flex-1 leading-tight">
                <strong className="truncate">{w.team.name}</strong>
                <span className="truncate text-xs text-muted-foreground">
                  {w.demo ? uiText('Demo workspace') : uiText('FRC Team') + ' ' + w.team.number}
                </span>
              </span>
              <ChevronsUpDown />
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem className="mt-2">
            <SidebarMenuButton
              className="bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground active:bg-primary/90 active:text-primary-foreground"
              tooltip={uiText('New draft')}
              onClick={() => show({ type: 'new' })}
            >
              <Plus />
              <span className="flex-1 font-medium">{uiText('New draft')}</span>
              <kbd className="font-sans text-xs opacity-80">{shortcut('Ctrl N')}</kbd>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <nav>
            <SidebarMenu className="gap-0.5">
              {links.map((p) => {
                const Icon = pageIcons[p]
                const selected = page === p || (p === 'drafts' && page === 'editor')
                return (
                  <SidebarMenuItem key={p}>
                    <SidebarMenuButton
                      isActive={selected}
                      tooltip={uiText(pages[p])}
                      aria-label={uiText(pages[p])}
                      aria-current={selected ? 'page' : undefined}
                      onClick={() => go(p)}
                    >
                      <Icon />
                      <span>{uiText(pages[p])}</span>
                    </SidebarMenuButton>
                    {!!counts[p] && (
                      <SidebarMenuBadge>
                        <Count value={counts[p]} />
                      </SidebarMenuBadge>
                    )}
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </nav>
        </SidebarGroup>
        {recent.length > 0 && (
          <SidebarGroup className="recent group-data-[collapsible=icon]:hidden">
            <SidebarGroupLabel>{uiText('Recent drafts')}</SidebarGroupLabel>
            <SidebarMenu className="gap-0.5">
              {recent.map((d) => {
                const Icon = icons[d.kind]
                return (
                  <SidebarMenuItem key={d.id}>
                    <SidebarMenuButton
                      isActive={d.id === draft?.id && page === 'editor'}
                      onClick={() => go('editor', d.id)}
                      title={d.title}
                    >
                      <Icon />
                      <span>{d.title || uiText('Untitled draft')}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroup>
        )}
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu className="gap-0.5">
          {w.demo && (
            <SidebarMenuItem>
              <SidebarMenuButton
                className="font-medium text-primary hover:text-primary"
                tooltip={uiText('Open your team')}
                onClick={() => show({ type: 'workspace' })}
              >
                <FolderOpen />
                <span>{uiText('Open your team')}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}
          <SidebarMenuItem>
            <SidebarMenuButton
              isActive={page === 'ai'}
              tooltip={uiText('AI connections')}
              aria-current={page === 'ai' ? 'page' : undefined}
              onClick={() => go('ai')}
            >
              <Unplug />
              <span>{uiText('AI connections')}</span>
            </SidebarMenuButton>
            {connections &&
              provider in connections &&
              connections[provider as keyof typeof connections] === 'connected' && (
                <SidebarMenuBadge>
                  <span
                    title={uiText(providerLabels[provider]) + ' ' + uiText('ready')}
                    className="dot green"
                  />
                </SidebarMenuBadge>
              )}
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              isActive={page === 'settings'}
              tooltip={uiText('Settings')}
              aria-current={page === 'settings' ? 'page' : undefined}
              onClick={() => go('settings')}
            >
              <Settings2 />
              <span>{uiText('Settings')}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip={operator} onClick={() => show({ type: 'operator' })}>
              <UserRound />
              <span>{operator}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
function Topbar() {
  const { w, go, page, show, draft, setSidebarHidden, sidebarHidden, saving, conflict, run, refresh } =
    useDesk()
  const editor = page === 'editor' && draft
  const locked = editor && onHold(draft, w)
  const KindIcon = editor ? icons[draft.kind] : pageIcons[page]
  return (
    <header className="topbar">
      <IconButton
        label={sidebarHidden ? uiText('Show sidebar') : uiText('Hide sidebar')}
        onClick={() => setSidebarHidden(!sidebarHidden)}
      >
        <PanelLeft />
      </IconButton>
      {w.demo && <span className="demo-label">{uiText('Demo')}</span>}
      <div className="crumb">
        {editor ? (
          <>
            <button onClick={() => go('drafts')}>{uiText('Drafts')}</button>
            <ChevronRight size={15} />
            <KindIcon />
            {uiText(kinds[draft.kind])}
          </>
        ) : (
          <>
            <KindIcon />
            {uiText(pages[page])}
          </>
        )}
      </div>
      <div className="topbar-actions">
        {editor && (
          <span className={'saved' + (conflict ? ' trouble' : '')} role="status">
            {conflict ? <AlertCircle /> : saving ? <FolderSync /> : <Check />}
            {conflict ? uiText('Not saved') : saving ? uiText('Saving…') : uiText('Saved locally')}
          </span>
        )}
        <IconButton
          label={shortcut(uiText('Search workspace (Ctrl K)'))}
          onClick={() => show({ type: 'search' })}
        >
          <Search />
        </IconButton>
        {editor ? (
          <>
            <Button
              skin="line"
              aria-label={uiText('Export draft')}
              onClick={() => show({ type: 'export' })}
              disabled={!!locked || !!conflict}
            >
              <Download />
              {uiText('Export')}
            </Button>
            <Button
              skin="primary"
              disabled={!!locked || draft.state === 'archived' || !!conflict}
              onClick={() => show({ type: 'assistant' })}
            >
              <Sparkles />
              {uiText('Review with AI')}
            </Button>
          </>
        ) : (
          <IconButton label={uiText('Reload workspace from disk')} onClick={() => run(refresh)}>
            <FolderSync />
          </IconButton>
        )}
      </div>
    </header>
  )
}
function Settings() {
  const { w, version, run, show, output, go } = useDesk()
  return (
    <section className="surface settings">
      <div className="settings-title">
        <h1>{uiText('Workspace settings')}</h1>
        <LanguageControl />
      </div>
      <Card className="panel">
        <h2>{w.team.name}</h2>
        <p>
          {w.demo
            ? uiText('This is a fictional team. Changes stay in your separate practice folder.')
            : uiText('Team') +
              ' ' +
              w.team.number +
              ' · ' +
              w.team.location +
              ' · ' +
              w.team.language.toUpperCase()}
        </p>
        <code className="path">{w.folder}</code>
        <div className="row">
          <Button skin="line" onClick={() => run(() => window.hq.reveal(w.key))}>
            <FolderOpen />
            {uiText('Show folder')}
          </Button>
          <Button skin="line" onClick={() => show({ type: 'workspace' })}>
            {uiText('Switch workspace')}
          </Button>
          <Button skin="line" onClick={() => show({ type: 'operator' })}>
            {uiText('Change author')}
          </Button>
        </div>
        {w.warnings.map((a) => (
          <Alert key={a}>{a}</Alert>
        ))}
      </Card>
      <Card className="panel">
        <ListingSettings />
      </Card>
      <Card className="panel">
        <h2>{uiText('Private snapshot')}</h2>
        <p>
          {uiText(
            'Save the team settings, tracked PR tables, brief files and private drafts, including their review history. This ZIP contains contact details. Keep it in a private folder. Extract it to open a copy in OpenTeamHQ.',
          )}
        </p>
        <Button skin="line" onClick={() => run(() => output('backup'))}>
          <Download />
          {uiText('Save PR snapshot')}
        </Button>
      </Card>
      <Card className="panel">
        <h2>{uiText('Privacy and review')}</h2>
        <p>
          {uiText(
            'The workspace stores plain files on this device. A shared or synced folder can also be visible to others. Keep student details out. OpenTeamHQ never sends mail or publishes posts. “Reviewed” records a local check, without granting permission to send.',
          )}
        </p>
        <p>
          {uiText(
            'Local checks work offline. AI requests have a separate preview. Your provider’s data controls and plan limits apply.',
          )}
        </p>
        <Button skin="line" onClick={() => go('ai')}>
          <Unplug />
          {uiText('AI connections')}
        </Button>
      </Card>
      <Card className="panel">
        <div className="about">
          <img src="./imc.svg" alt="IMC 4191" />
          <div>
            <h2>OpenTeamHQ {version}</h2>
            <p>
              {uiText(
                'Built by Inanc Mechatronics Club, FRC Team 4191. An independent project, unaffiliated with FIRST®.',
              )}
            </p>
            <Button skin="quiet" onClick={() => run(() => window.hq.link('project'))}>
              {uiText('Source and documentation') + ' '}
              <ArrowUpRight />
            </Button>
          </div>
        </div>
      </Card>
    </section>
  )
}
function App() {
  const desk = useModel()
  const { loading, w, bootError, page, draft, popup, conflict, sidebarHidden, collapsed } = desk
  const rail = useTight() && page === 'editor' && !!draft && !collapsed
  useEffect(() => {
    const listen = (e: KeyboardEvent) => {
      if (popup || !w) return
      if ((e.metaKey || e.ctrlKey) && !e.altKey) {
        const key = e.key.toLowerCase()
        if (['k', 'n', 's', 'e'].includes(key)) e.preventDefault()
        if (key === 'k') desk.show({ type: 'search' })
        if (key === 'n' && desk.clean()) desk.show({ type: 'new' })
        if (key === 's')
          desk.run(async () => {
            await desk.flush()
            if (draft && page === 'editor') desk.tell('Draft saved')
          })
        if (key === 'e' && draft && page === 'editor' && !onHold(draft, w)) desk.show({ type: 'export' })
      }
    }
    window.addEventListener('keydown', listen)
    return () => window.removeEventListener('keydown', listen)
  }, [desk, popup, w, draft, page])
  return (
    <DeskContext.Provider value={desk}>
      {loading ? (
        <div className="boot">
          <img src="./icon.svg" alt="" />
          {uiText('Opening OpenTeamHQ…')}
        </div>
      ) : !w && !bootError ? (
        <Welcome />
      ) : !w ? (
        <main className="boot">
          <img src="./icon.svg" alt="" />
          <h1>OpenTeamHQ</h1>
          <Alert>{bootError}</Alert>
          <div className="row">
            <Button skin="primary" onClick={() => desk.show({ type: 'workspace' })}>
              <FilePlus2 />
              {uiText('Choose workspace')}
            </Button>
            <Button onClick={() => desk.run(() => desk.switchTeam('demo'))}>
              {uiText('Open demo')}
            </Button>
          </div>
        </main>
      ) : (
        <TooltipProvider>
          <SidebarProvider
            className={'shell' + (sidebarHidden ? ' wide-mode' : '')}
            style={{ '--sidebar-width': 'var(--nav)' } as CSSProperties}
            open={!sidebarHidden && !rail}
            onOpenChange={() => desk.setSidebarHidden(!sidebarHidden)}
          >
            <Navigation />
            <SidebarInset className="work">
              <Topbar />
              {conflict && (
                <div className="conflict">
                  <AlertCircle />
                  <span>{conflict}</span>
                  <Button skin="line" onClick={() => desk.run(() => desk.recover(true))}>
                    {uiText('Save a copy')}
                  </Button>
                  <Button onClick={() => desk.run(() => desk.recover(false))}>
                    {uiText('Reload disk')}
                  </Button>
                </div>
              )}
              {page === 'editor' && draft ? (
                <EditorScreen key={draft.id} />
              ) : page === 'week' ? (
                <Week />
              ) : page === 'gaps' ? (
                <Gaps />
              ) : page === 'brief' ? (
                <TeamBrief key={desk.noteRevision} />
              ) : page === 'settings' ? (
                <Settings />
              ) : page === 'ai' ? (
                <ConnectionsPage />
              ) : page === 'drafts' || page === 'editor' ? (
                <DraftList />
              ) : (
                <Records table={page} key={page} />
              )}
            </SidebarInset>
          </SidebarProvider>
        </TooltipProvider>
      )}
      {popup?.type === 'assistant' ? <AssistantDialog /> : popup && <Popups />}
      <Feedback />
    </DeskContext.Provider>
  )
}
class Guard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (
      <main className="boot">
        <Alert>
          {uiText(
            'OpenTeamHQ could not display this view. Check your last saved copy in the team folder.',
          )}
        </Alert>
        <Button skin="line" onClick={() => location.reload()}>
          <ArrowLeft />
          {uiText('Reopen workspace')}
        </Button>
      </main>
    ) : (
      this.props.children
    )
  }
}
createRoot(document.getElementById('root')!).render(
  <Guard>
    <App />
  </Guard>,
)
