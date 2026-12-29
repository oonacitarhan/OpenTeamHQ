import { Card, CardAction, CardDescription, CardHeader, CardTitle } from '@/kit/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/kit/table'
import { NativeSelect } from '@/kit/native-select'
import { Textarea } from '@/kit/textarea'
import { errorMessage, fieldLabels, local, locale } from './i18n'
import { t as uiText } from './i18n'
import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  ClipboardCheck,
  Download,
  FilePlus2,
  FolderOpen,
  ListChecks,
  LockKeyhole,
  Mail,
  Plus,
  Save,
  Search,
  UserRound,
  UsersRound,
  AlertCircle,
  CalendarDays,
  Clock,
} from 'lucide-react'
import {
  byName,
  categories,
  day,
  grantStates,
  impactRules,
  isHeld,
  noContact,
  optionalColumns,
  isRetired,
  kinds,
  notes,
  stages,
  states,
  tables,
  type Note,
  type Row,
  type Table as TableName,
} from '../shared/model'
import { fundingTotals, normal } from '../shared/records'
import { onHold, review } from '../shared/review'
import { appActions, upcoming } from '../shared/handoff'
import { handoverMap, type Work } from '../shared/handover'
import {
  Alert,
  Button,
  Empty,
  FilterBox,
  dateLabel,
  icons,
  pageIcons,
  pages,
  timeLabel,
  Toggle,
  useTask,
  Count,
  Status,
} from './common'
import { useDesk } from './desk'

export function DraftList() {
  const { w, go, query, filter, setFilter, show, openReview, run } = useDesk()
  const list = w.drafts
    .filter(
      (d) =>
        (filter ? d.state === filter : d.state !== 'archived') &&
        normal([d.title, d.owner, d.body, d.subject, uiText(kinds[d.kind])].join(' ')).includes(
          normal(query),
        ),
    )
    .sort((a, b) => b.updated.localeCompare(a.updated))
  const fromTeam = w.teamCopies.filter((c) => !w.drafts.some((d) => d.id === c.id))
  return (
    <section className="surface">
      <div className="section-head">
        <h1>{uiText('Drafts')}</h1>
        <div className="row">
          <Button skin="line" onClick={() => run(openReview)}>
            <FolderOpen />
            {uiText('Open review file')}
          </Button>
          <Button skin="line" onClick={() => show({ type: 'new' })}>
            <Plus />
            {uiText('New draft')}
          </Button>
        </div>
      </div>
      {!w.drafts.length && (
        <div className="start-prompt">
          <h2>{uiText('Start with your own words')}</h2>
          <p>
            {uiText(
              'Import a letter or start with a blank page. Local checks run while you write. Choose AI only when you want a second read.',
            )}
          </p>
          <div className="row">
            <Button skin="primary" onClick={() => show({ type: 'new' })}>
              <FilePlus2 />
              {uiText('Write or import')}
            </Button>
            <Button skin="line" onClick={() => go('brief')}>
              {uiText('Set up team brief')}
            </Button>
            <Button skin="line" onClick={() => go('sponsors')}>
              {uiText('Add a sponsor')}
            </Button>
          </div>
        </div>
      )}
      {w.drafts.length > 0 && (
        <>
          <div className="toolbar">
            <FilterBox label={uiText('Search drafts')} />
            <NativeSelect
              aria-label={uiText('Filter drafts')}
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="">{uiText('Active drafts')}</option>
              {Object.entries(states).map(([k, s]) => (
                <option key={k} value={k}>
                  {uiText(s)}
                </option>
              ))}
            </NativeSelect>
          </div>
          {list.length ? (
            <Card className="table-scroll p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{uiText('Title')}</TableHead>
                    <TableHead>{uiText('Status')}</TableHead>
                    <TableHead>{uiText('Owner')}</TableHead>
                    <TableHead>{uiText('Target')}</TableHead>
                    <TableHead>{uiText('Comments')}</TableHead>
                    <TableHead>{uiText('Last edit')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {list.map((d) => {
                    const Icon = icons[d.kind]
                    return (
                      <TableRow key={d.id} onClick={() => go('editor', d.id)}>
                        <TableCell>
                          <button className="row-main">
                            <Icon />
                            <span>
                              {d.title || uiText('Untitled draft')}
                              <small>{uiText(kinds[d.kind])}</small>
                            </span>
                          </button>
                        </TableCell>
                        <TableCell>
                          <Status tone={d.state}>{uiText(states[d.state])}</Status>
                        </TableCell>
                        <TableCell>{d.owner}</TableCell>
                        <TableCell className="short">{dateLabel(d.due)}</TableCell>
                        <TableCell>{review(d, w).open.length}</TableCell>
                        <TableCell className="short">{timeLabel(d.updated)}</TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </Card>
          ) : (
            <Empty icon={Search} title={uiText('No matching drafts')}>
              {uiText('Try another phrase or status.')}
            </Empty>
          )}
        </>
      )}
      {fromTeam.length > 0 && (
        <>
          <h2>{uiText('Shared by the team')}</h2>
          {fromTeam.map((file) => (
            <button
              className="agenda-item"
              key={file.id}
              onClick={() => show({ type: 'exchange', file })}
            >
              <UsersRound />
              <span className="two-lines">
                <strong>{file.title || uiText('Untitled draft')}</strong>
                <small>{uiText(kinds[file.kind])}</small>
              </span>
              <span>{file.owner}</span>
              <span>{dateLabel(file.sharedAt)}</span>
              <ChevronRight />
            </button>
          ))}
        </>
      )}
      {w.imports.length > 0 && (
        <Button skin="line" onClick={() => show({ type: 'new' })}>
          <FolderOpen />
          {uiText('Import from team drafts (')}
          {w.imports.length})
        </Button>
      )}
    </section>
  )
}
const headers: Record<TableName, string[]> = {
  sponsors: ['Organization', 'Stage', 'Owner', 'Next action', 'Target'],
  events: ['Activity', 'Category', 'People', 'Hours', 'Evidence', 'Date'],
  grants: ['Grant', 'Status', 'Owner', 'Range', 'Deadline'],
  ledger: ['Reference', 'Funding type', 'Status', 'Amount', 'Season', 'Date'],
  handover: ['Role', 'Person', 'Leaving after', 'Backup', 'Handover date'],
}
const options: Record<TableName, readonly string[]> = {
  sponsors: [...stages, 'on hold'],
  events: [...categories, ...impactRules.retiredDefinitions],
  grants: grantStates,
  ledger: ['cash', 'grant', 'in_kind_fmv'],
  handover: ['leaving', 'no backup'],
}
const detail: Record<TableName, string> = {
  sponsors:
    'Check the owner and the latest conversation before drafting. A form receipt does not confirm support.',
  grants:
    'Record eligibility, funding ranges and the official deadline. Check the funder’s portal before submitting.',
  events: 'Log completed outreach with a counting method and evidence ID. Leave unknown counts blank.',
  ledger:
    'Keep pledges separate from deliveries. Use a receipt or written confirmation for each record.',
  handover:
    'See which work needs a new owner before someone graduates. This page lists work, not performance.',
}
function rowValues(t: TableName, r: Row) {
  switch (t) {
    case 'sponsors':
      return [
        r.category,
        isHeld(r) ? uiText('Contact hold') : uiText(byName(r.stage)),
        r.owner_role,
        r.next_action,
        dateLabel(r.next_action_date),
      ]
    case 'events':
      return [
        r.season,
        uiText(r.first_category) + (isRetired(r.first_category) ? ' · ' + uiText('reclassify') : ''),
        r.people_reached || '—',
        r.hours || '—',
        r.evidence_id,
        dateLabel(r.date, true),
      ]
    case 'grants':
      return [
        r.funder,
        uiText(byName(r.status)),
        r.owner_role,
        [r.award_range, r.currency].filter(Boolean).join(' '),
        dateLabel(r.deadline, true),
      ]
    case 'handover':
      return [
        r.role_id,
        r.person || '—',
        r.leaving_season || '—',
        r.backup || '—',
        dateLabel(r.handover_date, true),
      ]
    case 'ledger':
      return [
        r.entry_id,
        uiText(byName(r.type)),
        uiText(byName(r.notes.match(/^(pledged|delivered)\b/i)?.[1] || 'Check notes')),
        r.amount + ' ' + r.currency,
        r.season,
        dateLabel(r.date, true),
      ]
  }
}
function matches(t: TableName, r: Row, key: string) {
  if (!key) return true
  if (key === 'on hold') return isHeld(r)
  if (t === 'handover') return !key || (key === 'leaving' ? !!r.leaving_season : !r.backup)
  return r[{ sponsors: 'stage', events: 'first_category', grants: 'status', ledger: 'type' }[t]] === key
}
export function Repair({ table }: { table: TableName }) {
  const { w, update, tell, flush } = useDesk()
  const { message, clashes } = w.broken[table]!
  const [dropped, setDropped] = useState<number[]>([])
  const task = useTask()
  const columns = [...tables[table].columns.split(','), ...optionalColumns(table)]
  const save = () =>
    task.run(async () => {
      await flush()
      const keep = clashes!.flat().flatMap(({ index }) => (dropped.includes(index) ? [] : [index]))
      update(await window.hq.repairTable(w.key, table, keep, w.revisions[table]))
      tell(uiText('Table repaired. The earlier file is in raw/private/openteamhq/backups.'))
    })
  return (
    <>
      <Alert>
        <strong>{uiText('This table is read-only until it is repaired.')}</strong>{' '}
        {errorMessage(message)}{' '}
        {clashes
          ? uiText(
              'Two people probably added records at the same time. Keep both if they are different records: the second gets a new ID. If they are two versions of one record, clear the one you do not want.',
            )
          : uiText('Open this file in a text editor or restore an earlier version.')}
      </Alert>
      {clashes?.map((group, g) => (
        <fieldset className="repair" key={g}>
          <legend>{group[0].row[tables[table].key] || uiText('Missing ID')}</legend>
          {group.map(({ index, row }) => (
            <Toggle
              key={index}
              checked={!dropped.includes(index)}
              disabled={table === 'sponsors' && noContact(row)}
              onChange={(keep) =>
                setDropped(keep ? dropped.filter((i) => i !== index) : [...dropped, index])
              }
            >
              <strong>{row[tables[table].title]}</strong>
              {table === 'sponsors' && noContact(row) && (
                <small>{uiText('Must stay: this sponsor must not be contacted.')}</small>
              )}
              <small>
                {columns
                  .slice(1)
                  .filter((c) => row[c] && c !== tables[table].title)
                  .map((c) => uiText(fieldLabels[c] ?? c) + ': ' + row[c])
                  .join(' · ')}
              </small>
            </Toggle>
          ))}
        </fieldset>
      ))}
      {clashes && (
        <>
          <p className="hint">
            {uiText(
              'Drafts keep pointing to the record that keeps the ID. Check linked drafts afterwards.',
            )}
          </p>
          {task.error && <Alert>{task.error}</Alert>}
          <Button
            skin="primary"
            disabled={task.busy || clashes.some((g) => g.every(({ index }) => dropped.includes(index)))}
            onClick={save}
          >
            <Save />
            {uiText('Save repaired table')}
          </Button>
        </>
      )}
    </>
  )
}
function HandoverWork() {
  const { w, go, show } = useDesk()
  const { roles, unlisted } = handoverMap(w)
  const open = (x: Work) =>
    x.type === 'drafts'
      ? go('editor', x.id)
      : x.type === 'loops'
        ? go('brief', '', 'loops')
        : show({ type: 'row', table: x.type, id: x.id })
  return (
    <>
      {roles
        .filter((r) => r.leaving)
        .map((r) => (
          <section key={r.role.role_id}>
            <h2>
              {r.role.role} · {r.role.leaving_season}
            </h2>
            {r.uncovered && (
              <Alert>
                {uiText('No backup. {0} items lose their owner after this season.', r.work.length)}
              </Alert>
            )}
            {!r.work.length && <p>{uiText('No open work is linked to this role.')}</p>}
            {r.work.length > 0 && (
              <Card className="gap-0 p-0">
                {r.work.map((x) => {
                  const Icon = x.type === 'loops' ? ListChecks : pageIcons[x.type]
                  return (
                    <button className="agenda-item" key={x.type + x.id} onClick={() => open(x)}>
                      <Icon />
                      <span>{x.title || uiText('Untitled draft')}</span>
                      <span>{uiText(x.type === 'loops' ? 'Open loops' : pages[x.type])}</span>
                      <span />
                      <ChevronRight />
                    </button>
                  )
                })}
              </Card>
            )}
          </section>
        ))}
      {unlisted.length > 0 && (
        <p className="hint">
          {uiText('Roles in your records without a person here:')} {unlisted.join(', ')}
        </p>
      )}
    </>
  )
}
export function Records({ table: t }: { table: TableName }) {
  const { w, show, query, filter, setFilter, run, output, go } = useDesk()
  const [sort, setSort] = useState({ index: -1, order: 1 })
  const meta = tables[t]
  const rows = w.data[t].filter(
    (r) => matches(t, r, filter) && normal(Object.values(r).join(' ')).includes(normal(query)),
  )
  const Icon = pageIcons[t]
  const dates: Record<TableName, string> = {
    sponsors: 'next_action_date',
    grants: 'deadline',
    events: 'date',
    ledger: 'date',
    handover: 'handover_date',
  }
  const get = (r: Row) =>
    sort.index === 0
      ? r[meta.title]
      : sort.index === headers[t].length - 1
        ? r[dates[t]]
        : rowValues(t, r)[sort.index]
  if (sort.index >= 0)
    rows.sort((a, b) => get(a).localeCompare(get(b), undefined, { numeric: true }) * sort.order)
  const broken = !!w.broken[t]
  const add = () => show({ type: 'row', table: t })
  const totals = t === 'ledger' ? fundingTotals(rows) : []
  return (
    <section className="surface">
      <div className="section-head">
        <h1>{uiText(meta.label)}</h1>
        <div className="row">
          {t === 'events' && (
            <Button skin="line" onClick={() => run(() => output('evidence'))}>
              <Download />
              {uiText('Evidence report')}
            </Button>
          )}
          {t === 'handover' && (
            <Button
              skin="line"
              disabled={!w.data.handover.some((r) => r.leaving_season)}
              onClick={() => run(() => output('handover'))}
            >
              <Download />
              {uiText('Interview questions')}
            </Button>
          )}
          <Button skin="primary" disabled={broken} onClick={add}>
            <Plus />
            {uiText('Add ' + meta.singular)}
          </Button>
        </div>
      </div>
      <p className="description">{uiText(detail[t])}</p>
      {broken && <Repair key={w.revisions[t]} table={t} />}
      <div className="toolbar">
        <FilterBox
          label={local('Search ' + meta.label.toLowerCase(), uiText(meta.label) + ' içinde ara')}
        />
        <NativeSelect
          aria-label={uiText('Filter records')}
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="">
            {local('All', 'Tüm')}{' '}
            {t === 'sponsors'
              ? uiText('stages')
              : t === 'events'
                ? uiText('categories')
                : t === 'ledger'
                  ? uiText('types')
                  : uiText('statuses')}
          </option>
          {options[t].map((s) => (
            <option key={s} value={s}>
              {uiText(byName(s))}
            </option>
          ))}
        </NativeSelect>
        {t === 'events' && (
          <Button skin="quiet" onClick={() => go('brief', '', 'matrix')}>
            {uiText('Evidence matrix')}
            <ArrowRight />
          </Button>
        )}
        {t === 'sponsors' && (
          <Button skin="quiet" onClick={() => go('brief', '', 'tiers')}>
            {uiText('Sponsor benefits')}
            <ArrowRight />
          </Button>
        )}
      </div>
      {rows.length ? (
        <Card className="table-scroll p-0">
          <Table>
            <TableHeader>
              <TableRow>
                {headers[t].map((h, i) => (
                  <TableHead
                    key={uiText(h)}
                    aria-sort={
                      sort.index === i ? (sort.order === 1 ? 'ascending' : 'descending') : 'none'
                    }
                  >
                    <button
                      onClick={() => setSort({ index: i, order: sort.index === i ? -sort.order : 1 })}
                    >
                      {uiText(h)}
                      {sort.index === i && (sort.order === 1 ? ' ↑' : ' ↓')}
                    </button>
                  </TableHead>
                ))}
                <TableHead aria-label={uiText('Actions')} />
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => {
                const [sub, ...values] = rowValues(t, r),
                  held = t === 'sponsors' && noContact(r)
                const overdue =
                  ['sponsors', 'grants'].includes(t) &&
                  r[dates[t]] &&
                  r[dates[t]] < day() &&
                  !held &&
                  !['declined', 'submitted', 'awarded'].includes(r.status || r.stage)
                const open = () => show({ type: 'row', table: t, id: r[meta.key] })
                return (
                  <TableRow key={r[meta.key]} onClick={broken ? undefined : open}>
                    <TableCell>
                      <button className="row-main" disabled={broken}>
                        {held ? <LockKeyhole /> : <Icon />}
                        <span>
                          {r[meta.title]}
                          <small>{sub}</small>
                        </span>
                      </button>
                    </TableCell>
                    {values.map((v, i) => (
                      <TableCell
                        key={i}
                        className={
                          (overdue && i === values.length - 1 ? 'overdue' : '') +
                          // Dates, IDs and amounts read as one unit. Sponsors need the room for the next action.
                          (t !== 'sponsors' && /\d/.test(v) && v.length < 14 ? ' short' : '')
                        }
                      >
                        {i === 0 && t !== 'events' && t !== 'ledger' && t !== 'handover' ? (
                          <Status tone={held ? 'hold' : r.stage || r.status}>{v}</Status>
                        ) : (
                          v || '—'
                        )}
                      </TableCell>
                    ))}
                    <TableCell className="actions-cell">
                      {held || t === 'ledger' || t === 'handover' ? (
                        <ChevronRight />
                      ) : (
                        <Button
                          skin="quiet"
                          disabled={broken}
                          onClick={(e) => {
                            e.stopPropagation()
                            show(
                              t === 'sponsors'
                                ? { type: 'new', kind: 'sponsor', sponsor: r.sponsor_id }
                                : t === 'grants'
                                  ? { type: 'new', kind: 'grant', grant: r.grant_id }
                                  : { type: 'new', kind: 'impact', event: r.event_id },
                            )
                          }}
                        >
                          <Mail />
                          {uiText('Draft')}
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </Card>
      ) : (
        <Empty
          icon={Icon}
          title={
            w.data[t].length ? uiText('No matching records') : uiText('Add your first ' + meta.singular)
          }
          action={
            <Button skin="line" disabled={broken} onClick={add}>
              <Plus />
              {uiText('Add ' + meta.singular)}
            </Button>
          }
        >
          {w.data[t].length
            ? uiText('Change the filter or search for another name.')
            : uiText('Start a record here or open an existing OpenTeamHQ folder.')}
        </Empty>
      )}
      <div className="records-foot">
        <span>
          {rows.length}
          {' ' + uiText('of') + ' '}
          {w.data[t].length}
          {' ' + uiText('records')}
        </span>
        <span>knowledge/{meta.file}</span>
      </div>
      {t === 'handover' && <HandoverWork />}
      {t === 'ledger' && !!totals.length && (
        <>
          <h2>{uiText('Totals in original currencies')}</h2>
          <Card className="table-scroll p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{uiText('Season')}</TableHead>
                  <TableHead>{uiText('Status')}</TableHead>
                  <TableHead>{uiText('Type')}</TableHead>
                  <TableHead>{uiText('Total')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {totals.map((s, i) => (
                  <TableRow key={i}>
                    <TableCell>{s.season}</TableCell>
                    <TableCell>{uiText(byName(s.status))}</TableCell>
                    <TableCell>{uiText(byName(s.type))}</TableCell>
                    <TableCell>
                      {s.amount.toLocaleString(locale(), { minimumFractionDigits: 2 })} {s.currency}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
          <p>
            {uiText(
              'Totals reflect this filter. Each entry needs a pledge or delivery status and a confirmation reference to count.',
            )}
          </p>
        </>
      )}
    </section>
  )
}
export function Week() {
  const { w, go, show, run, output } = useDesk()
  const items = upcoming(w)
  const due = items.filter((i) => i.date <= day(7))
  const pending = w.drafts.filter((d) => d.state === 'review' && !onHold(d, w))
  return (
    <section className="surface week">
      <div className="section-head">
        <h1>{uiText('This week')}</h1>
        <div className="row">
          <Button
            disabled={!items.length}
            skin="line"
            title={uiText(
              'Save all open targets, sponsor follow-ups and grant deadlines privately as an ICS file',
            )}
            onClick={() => run(() => output('calendar'))}
          >
            <Download />
            {uiText('Export all dates')}
          </Button>
          <Button skin="line" onClick={() => go('brief', '', 'loops')}>
            <ListChecks />
            {uiText('Open loops')}
          </Button>
        </div>
      </div>
      <p className="description">
        {dateLabel(day(), true)}
        {' ' + uiText('to') + ' '}
        {dateLabel(day(7), true)}
        {uiText('. Grant deadlines come from your records. Other dates are team targets.')}
      </p>
      <div className="stats">
        {(
          [
            ['Overdue', AlertCircle, due.filter((t) => t.date < day())],
            ['Today', CalendarDays, due.filter((t) => t.date === day())],
            ['Coming up', Clock, due.filter((t) => t.date > day())],
            ['For mentor review', ClipboardCheck, pending],
          ] as const
        ).map(([label, Icon, rows]) => (
          <Card key={label}>
            <CardHeader>
              <CardDescription>{uiText(label)}</CardDescription>
              <CardTitle>
                <Count value={rows.length} />
              </CardTitle>
              <CardAction>
                <Icon className={label === 'Overdue' && rows.length ? 'overdue' : ''} />
              </CardAction>
            </CardHeader>
          </Card>
        ))}
      </div>
      <div className="agenda">
        {(
          [
            ['Overdue', due.filter((t) => t.date < day())],
            ['Today', due.filter((t) => t.date === day())],
            ['Coming up', due.filter((t) => t.date > day())],
          ] as const
        ).map(([label, rows]) =>
          rows.length ? (
            <section key={uiText(label)}>
              <h2>{uiText(label)}</h2>
              <Card className="gap-0 p-0">
                {rows.map((item) => {
                  const Icon = pageIcons[item.type]
                  return (
                    <button
                      className="agenda-item"
                      key={item.type + item.id}
                      onClick={() =>
                        item.type === 'drafts'
                          ? go('editor', item.id)
                          : show({ type: 'row', table: item.type, id: item.id })
                      }
                    >
                      <Icon />
                      <span className="two-lines">
                        <strong>
                          {appActions.includes(item.action) ? uiText(item.action) : item.action}
                        </strong>
                        <small>{item.title}</small>
                      </span>
                      <span className="row">
                        <UserRound />
                        {item.owner}
                      </span>
                      <span className={item.date < day() ? 'overdue' : ''}>{dateLabel(item.date)}</span>
                      <ChevronRight />
                    </button>
                  )
                })}
              </Card>
            </section>
          ) : null,
        )}
        {!due.length && (
          <Empty icon={Check} title={uiText('Nothing due this week')}>
            {uiText('Dates from sponsors, draft reviews and grants appear here.')}
          </Empty>
        )}
      </div>
      <h2>{uiText('For mentor review')}</h2>
      {pending.length > 0 && (
        <Card className="gap-0 p-0">
          {pending.map((d) => (
            <button className="agenda-item" key={d.id} onClick={() => go('editor', d.id)}>
              <ClipboardCheck />
              <span>{d.title}</span>
              <span>{d.owner}</span>
              <span>{dateLabel(d.due)}</span>
              <ChevronRight />
            </button>
          ))}
        </Card>
      )}
      {!pending.length && <p>{uiText('No drafts waiting for a mentor.')}</p>}
    </section>
  )
}
export function TeamBrief() {
  const { w, note, setNote, update, tell, flush, panelDirty, clean } = useDesk()
  const [value, setValue] = useState(w.notes[note])
  const input = useRef<HTMLTextAreaElement>(null)
  const task = useTask()
  const dirty = value !== w.notes[note]
  useEffect(() => {
    setValue(w.notes[note])
    task.setError('')
    input.current?.scrollTo(0, 0)
  }, [note, w.notes])
  useEffect(() => {
    panelDirty(dirty)
    return () => panelDirty(false)
  }, [dirty])
  const save = () =>
    task.run(async () => {
      await flush()
      const updated = await window.hq.saveNote(w.key, note, value, w.revisions[note])
      panelDirty(false)
      update(updated)
      tell(uiText(notes[note].name) + ' ' + uiText('saved'))
    })
  return (
    <section className="surface brief">
      <div className="section-head">
        <h1>{uiText('Team brief')}</h1>
        <Button skin="primary" disabled={!dirty || task.busy} onClick={save}>
          <Save />
          {uiText('Save changes')}
        </Button>
      </div>
      <p className="description">
        {uiText(
          'Use the same instructions and sources across the team. Saving changes the Markdown file in this folder.',
        )}
      </p>
      <div className="note-layout">
        <nav>
          {(Object.keys(notes) as Note[]).map((n) => (
            <button
              className={note === n ? 'current' : ''}
              key={n}
              onClick={() => {
                if (n !== note && clean()) setNote(n)
              }}
            >
              <BookOpen />
              {uiText(notes[n].name)}
            </button>
          ))}
        </nav>
        <div className="note-pad">
          <small>
            knowledge/{notes[note].file}
            {dirty ? ' ' + uiText('· Unsaved') : ''}
          </small>
          <Textarea
            ref={input}
            value={value}
            maxLength={500000}
            spellCheck="false"
            onChange={(e) => setValue(e.target.value)}
            placeholder={local(
              'Write your ' + notes[note].name.toLowerCase() + ' here…',
              uiText(notes[note].name) + ' için buraya yazın…',
            )}
            aria-label={uiText(notes[note].name)}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                e.preventDefault()
                e.stopPropagation()
                if (dirty) void save()
              }
            }}
          />
          {task.error && <Alert>{task.error}</Alert>}
        </div>
      </div>
    </section>
  )
}
