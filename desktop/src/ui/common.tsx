import { t as uiText } from './i18n'
import { Menu } from '@base-ui/react/menu'
import { Alert as KitAlert, AlertDescription } from '@/kit/alert'
import { Badge } from '@/kit/badge'
import { Button as KitButton } from '@/kit/button'
import * as Kit from '@/kit/empty'
import NumberFlow from '@number-flow/react'
import { Toaster } from 'sonner'
import { locale } from './i18n'
import {
  cloneElement,
  isValidElement,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type ButtonHTMLAttributes,
  type ComponentType,
} from 'react'
import {
  AlertCircle,
  Check,
  ChevronDown,
  FileText,
  HandHeart,
  Mail,
  MessagesSquare,
  Newspaper,
  Search,
  X,
  CalendarDays,
  BookOpen,
  NotebookPen,
  Building2,
  Coins,
  FolderHeart,
  PanelsTopLeft,
  Settings2,
  Unplug,
  type LucideIcon,
  ListChecks,
  UserRoundCog,
} from 'lucide-react'
import { day, type Kind, type Table } from '../shared/model'
import { describeError, type Page, useDesk } from './desk'
export const icons: Record<Kind, LucideIcon> = {
  sponsor: Mail,
  social: MessagesSquare,
  impact: HandHeart,
  grant: FileText,
  press: Newspaper,
}
export const pageIcons: Record<Page, LucideIcon> = {
  drafts: NotebookPen,
  week: CalendarDays,
  sponsors: Building2,
  events: HandHeart,
  ledger: Coins,
  grants: FolderHeart,
  gaps: ListChecks,
  handover: UserRoundCog,
  brief: BookOpen,
  editor: PanelsTopLeft,
  settings: Settings2,
  ai: Unplug,
}
export const tableOrder: Table[] = ['sponsors', 'events', 'grants', 'ledger', 'handover']
export const pages: Record<Page, string> = {
  week: 'This week',
  drafts: 'Drafts',
  sponsors: 'Sponsors',
  events: 'Impact',
  grants: 'Grants',
  ledger: 'Funding',
  gaps: 'Gaps',
  handover: 'Handover',
  brief: 'Team brief',
  ai: 'AI connections',
  settings: 'Settings',
  editor: 'Drafts',
}
export function dateLabel(iso: string, full = false) {
  if (!iso) return uiText('No date')
  if (!full && iso === day()) return uiText('Today')
  if (!full && iso === day(1)) return uiText('Tomorrow')
  if (!full && iso === day(-1)) return uiText('Yesterday')
  const d = new Date(iso.length === 10 ? iso + 'T12:00:00' : iso)
  if (!Number.isFinite(d.valueOf())) return iso
  return d.toLocaleDateString(locale(), {
    day: 'numeric',
    month: 'short',
    year: full || iso.slice(0, 4) !== day().slice(0, 4) ? 'numeric' : undefined,
  })
}
export function timeLabel(iso: string) {
  return new Date(iso).toLocaleString(locale(), {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}
const mac = navigator.platform.startsWith('Mac')
/** Shortcuts are written as "Ctrl K" in the translations. A Mac shows ⌘K. */
export const shortcut = (text: string) => (mac ? text.replace('Ctrl ', '⌘') : text)
export function Count({ value, className }: { value: number; className?: string }) {
  return <NumberFlow value={value} className={className} locales={locale()} />
}
const variants = {
  plain: 'ghost',
  line: 'outline',
  primary: 'default',
  quiet: 'link',
  muted: 'secondary',
} as const
export function Button({
  className = '',
  skin = 'plain',
  type = 'button',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  skin?: 'plain' | 'line' | 'primary' | 'quiet' | 'muted'
}) {
  return (
    <KitButton
      variant={variants[skin]}
      size="lg"
      className={'btn ' + skin + ' ' + className}
      type={type}
      {...props}
    />
  )
}
export function IconButton({
  label,
  children,
  ...attrs
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <KitButton
      type="button"
      variant="ghost"
      size="icon"
      className="icon-btn"
      title={label}
      aria-label={label}
      {...attrs}
    >
      {children}
    </KitButton>
  )
}
export function Field({
  label,
  hint,
  children,
  wide = false,
}: {
  label: string
  hint?: string
  children: ReactNode
  wide?: boolean
}) {
  const id = useId()
  const input = isValidElement<Record<string, unknown>>(children)
    ? cloneElement(children, {
        'aria-labelledby': id,
        'aria-describedby': hint ? id + '-hint' : undefined,
      })
    : children
  return (
    <label className={'field' + (wide ? ' wide' : '')}>
      <span id={id}>{label}</span>
      {input}
      {hint && <small id={id + '-hint'}>{hint}</small>}
    </label>
  )
}
export function Toggle({
  checked,
  onChange,
  children,
  disabled,
}: {
  checked: boolean
  onChange: (value: boolean) => void
  children: ReactNode
  disabled?: boolean
}) {
  return (
    <label className="toggle">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span>{children}</span>
    </label>
  )
}
export function Empty({
  icon: Icon,
  title,
  children,
  action,
}: {
  icon: ComponentType
  title: string
  children: ReactNode
  action?: ReactNode
}) {
  return (
    <Kit.Empty className="border py-12">
      <Kit.EmptyHeader>
        <Kit.EmptyMedia variant="icon">
          <Icon />
        </Kit.EmptyMedia>
        <Kit.EmptyTitle>{title}</Kit.EmptyTitle>
        <Kit.EmptyDescription>{children}</Kit.EmptyDescription>
      </Kit.EmptyHeader>
      {action && <Kit.EmptyContent>{action}</Kit.EmptyContent>}
    </Kit.Empty>
  )
}
export function FilterBox({ label }: { label: string }) {
  const { query, setQuery } = useDesk()
  return (
    <div className="filter-input">
      <Search />
      <input
        value={query}
        aria-label={label}
        placeholder={label}
        onChange={(e) => setQuery(e.target.value)}
      />
      {query && (
        <IconButton label={uiText('Clear search')} onClick={() => setQuery('')}>
          <X />
        </IconButton>
      )}
    </div>
  )
}
export function ActionMenu({
  title,
  children,
  label,
  className = '',
  align = 'end',
}: {
  title: ReactNode
  children: ReactNode
  label: string
  className?: string
  align?: 'start' | 'end'
}) {
  return (
    <div className={'menu-wrap ' + className}>
      <Menu.Root modal={false}>
        <Menu.Trigger render={<Button aria-label={label} />}>
          {title}
          <ChevronDown size={13} />
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner className="menu-position" align={align} sideOffset={6}>
            <Menu.Popup className="menu">{children}</Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
    </div>
  )
}
export function MenuItem(props: { onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return <Menu.Item className="menu-item" {...props} />
}
export function Alert({ children }: { children: ReactNode }) {
  return (
    <KitAlert variant="destructive" className="alert border-destructive/20 bg-destructive/5">
      <AlertCircle />
      <AlertDescription>{children}</AlertDescription>
    </KitAlert>
  )
}
export function Status({ tone, children }: { tone: string; children: ReactNode }) {
  return (
    <Badge variant="outline" className="h-6 gap-1.5 bg-background">
      <span className={'dot ' + tone} />
      {children}
    </Badge>
  )
}
export function useTask() {
  const [error, setError] = useState(''),
    [busy, setBusy] = useState(false)
  const run = async (action: () => unknown) => {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await action()
    } catch (e) {
      setError(describeError(e))
    } finally {
      setBusy(false)
    }
  }
  return { error, setError, busy, run }
}
export function Dialog({
  title,
  children,
  width = 'medium',
  className = '',
  close,
  locked = false,
}: {
  title: string
  children: ReactNode
  width?: 'small' | 'medium' | 'large' | 'wide'
  className?: string
  close?: () => void
  locked?: boolean
}) {
  const { show } = useDesk()
  const ref = useRef<HTMLDialogElement>(null)
  // A closed dialog cannot hold focus, so autoFocus fields mount after it opens.
  const [open, setOpen] = useState(false)
  useLayoutEffect(() => {
    const el = ref.current!
    el.showModal()
    setOpen(true)
    return () => el.close()
  }, [])
  const dismiss = () => {
    if (!locked) {
      if (close) close()
      else show(null)
    }
  }
  return (
    <dialog
      className={'dialog ' + width + ' ' + className}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        dismiss()
      }}
      aria-label={title}
    >
      {open && (
        <>
          <div className="dialog-head">
            <h2>{title}</h2>
            {!locked && (
              <IconButton label={uiText('Close')} onClick={dismiss}>
                <X />
              </IconButton>
            )}
          </div>
          {children}
        </>
      )}
    </dialog>
  )
}
export function Footer({ children, cancel }: { children: ReactNode; cancel?: () => void }) {
  const { show } = useDesk()
  return (
    <div className="dialog-foot">
      <Button onClick={cancel || (() => show(null))}>{uiText('Cancel')}</Button>
      {children}
    </div>
  )
}
export function Feedback() {
  return (
    <Toaster
      position="bottom-center"
      offset={{ bottom: 72 }}
      // Sonner's default Alt T would take focus from the draft when a Turkish keyboard types ₺.
      hotkey={[]}
      containerAriaLabel={uiText('Notifications')}
      icons={{ success: <Check />, error: <AlertCircle /> }}
      toastOptions={{
        unstyled: true,
        classNames: { toast: 'toast', error: 'error', actionButton: 'toast-action' },
      }}
    />
  )
}
