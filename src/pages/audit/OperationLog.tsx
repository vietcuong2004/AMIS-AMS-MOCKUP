import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react'
import {
  ArrowDown, ArrowLeft, ArrowUp, ChevronDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight,
  ClipboardList, Columns3, Download, RotateCw, Search,
} from 'lucide-react'
import { Dialog } from '../../components/Dialog'
import type { AssetRecord } from '../asset/asset-list-data'
import type { AuditRecord } from './audit-data'
import { useAuditCopy, type AuditCopy, type AuditCopyKey } from './audit-copy'
import {
  formatTimestamp, isoDate, localDate, operators, sources,
  type AuditRole, type Change, type LogEntry, type LogSource,
} from './operation-log-data'
import { exportOperationLog } from './operation-log-export'

const columns = ['time', 'employeeName', 'source', 'action', 'code', 'name', 'changes', 'comment'] as const
type Column = (typeof columns)[number]
type Period = 'period' | 'today' | 'week' | 'month' | 'custom'
const filterPresets: Period[] = ['period', 'today', 'week', 'month', 'custom']

function includesAsset(asset: AssetRecord, query: string) {
  const normalize = (value: string) => value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/đ/g, 'd')
  return normalize(asset.code + ' ' + asset.name).includes(normalize(query.trim()))
}

function dateRange(period: Period, record: AuditRecord, entries: LogEntry[]) {
  const today = localDate()
  if (period === 'today') return [today, today]
  if (period === 'month') {
    const [year, month] = today.split('-').map(Number)
    return [today.slice(0, 7) + '-01', new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10)]
  }
  if (period === 'week') {
    const monday = new Date(today + 'T00:00:00Z')
    monday.setUTCDate(monday.getUTCDate() - (monday.getUTCDay() + 6) % 7)
    const sunday = new Date(monday)
    sunday.setUTCDate(sunday.getUTCDate() + 6)
    return [monday.toISOString().slice(0, 10), sunday.toISOString().slice(0, 10)]
  }
  const days = [isoDate(record.createdDate), isoDate(record.toDate), ...entries.map(entry => entry.at.slice(0, 10))]
    .filter(Boolean).sort()
  return [days[0] ?? '', days.at(-1) ?? '']
}

function MultiFilter<T extends string>({ label, options, values, onChange, t }: {
  label: string
  options: { value: T, label: string }[]
  values: T[]
  onChange: (values: T[]) => void
  t: AuditCopy
}) {
  return <details className="audit-log-filter">
    <summary>{label}<span>{values.length || t('all')}</span><ChevronDown size={14} /></summary>
    <div className="audit-log-menu">
      <button type="button" className="audit-log-text-button" onClick={() => onChange([])}>{t('all')}</button>
      {options.map(option => <label key={option.value}>
        <input type="checkbox" checked={values.includes(option.value)} onChange={event =>
          onChange(event.target.checked ? [...values, option.value] : values.filter(value => value !== option.value))} />
        {option.label}
      </label>)}
    </div>
  </details>
}

function valueLabel(value: Change['before'], t: AuditCopy) {
  if (typeof value === 'boolean') return t(value ? 'counted' : 'uncounted')
  if (value && typeof value === 'object') return value.name
  return value === null || value === '' ? '—' : String(value)
}

function ChangeList({ changes, t }: { changes: Change[], t: AuditCopy }) {
  const [expanded, setExpanded] = useState(false)
  return <>
    <ul className={'audit-log-changes' + (expanded ? ' expanded' : '')}>
      {(expanded ? changes : changes.slice(0, 2)).map(change => <li key={change.field}>
        {t(change.field)}: <span>{valueLabel(change.before, t)}</span> → <strong>{valueLabel(change.after, t)}</strong>
      </li>)}
    </ul>
    {changes.length > 2 && <button type="button" className="audit-log-text-button" aria-expanded={expanded}
      onClick={() => setExpanded(value => !value)}>{t(expanded ? 'less' : 'more')}</button>}
  </>
}

function SourceBadge({ source, t }: { source: LogSource, t: AuditCopy }) {
  return <span className={`audit-log-badge ${source}`}>{t(source === 'import' ? 'importSource' : source)}</span>
}

function summaryLabel(entry: LogEntry, t: AuditCopy) {
  return t(entry.action === 'autoFill' ? 'autoFillSummary' : 'importSummary').replace('{count}', String(entry.affected?.length ?? 0))
}

function AssetSnapshot({ asset, onClose, t }: { asset: AssetRecord, onClose: () => void, t: AuditCopy }) {
  const fields: [AuditCopyKey, string | number][] = [
    ['code', asset.code], ['name', asset.name], ['serial', asset.serialNo],
    ['assetType', asset.assetType], ['book', asset.quantity], ['managementUnit', asset.managementUnit], ['location', asset.location],
  ]
  return <Dialog title={t('assetDetail')} subtitle={asset.name} onClose={onClose}>
    <dl className="dialog-body audit-log-asset-info">
      {fields.map(([key, value]) => <div key={key}><dt>{t(key)}</dt><dd>{value}</dd></div>)}
    </dl>
    <div className="dialog-actions"><button type="button" className="button" onClick={onClose}>{t('close')}</button></div>
  </Dialog>
}

export function OperationLog({ record, entries, role, onBack }: {
  record?: AuditRecord
  entries: LogEntry[]
  role: AuditRole
  onBack: () => void
}) {
  const t = useAuditCopy()
  const [period, setPeriod] = useState<Period>('period')
  const [custom, setCustom] = useState(['', ''])
  const [staff, setStaff] = useState<AuditRole[]>([])
  const [channels, setChannels] = useState<LogSource[]>([])
  const [query, setQuery] = useState('')
  const [visible, setVisible] = useState<readonly Column[]>(columns)
  const [ascending, setAscending] = useState(false)
  const [pageSize, setPageSize] = useState(20)
  const [page, setPage] = useState(1)
  const [expanded, setExpanded] = useState<string[]>([])
  const [asset, setAsset] = useState<AssetRecord | null>(null)
  const [loading, setLoading] = useState(true)
  const timer = useRef<number | undefined>(undefined)

  function reload() {
    setLoading(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setLoading(false), 220)
  }

  useEffect(() => {
    reload()
    return () => window.clearTimeout(timer.current)
  }, [])

  const [from, to] = period === 'custom' ? custom : record ? dateRange(period, record, entries) : ['', '']
  const staffOptions = [...new Set(entries.map(entry => entry.operator))].map(value => ({ value, label: operators[value].employee }))
  const filtered = entries.filter(entry => {
    const date = entry.at.slice(0, 10)
    return (!from || date >= from) && (!to || date <= to)
      && (!staff.length || staff.includes(entry.operator))
      && (!channels.length || channels.includes(entry.source))
      && (!query.trim() || (entry.asset && includesAsset(entry.asset, query))
        || entry.affected?.some(detail => includesAsset(detail.asset, query)))
  }).sort((first, second) => ascending ? first.at.localeCompare(second.at) : second.at.localeCompare(first.at))
  const lastPage = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, lastPage)
  const start = (currentPage - 1) * pageSize
  const shownColumns = columns.filter(column => visible.includes(column))
  const accessible = role !== 'member' && record && record.schedule?.kind !== 'quantity'

  function assetLink(item: AssetRecord) {
    return <button type="button" className="audit-log-text-button code" onClick={() => setAsset(item)}>{item.code}</button>
  }

  function expandButton(entry: LogEntry) {
    const open = expanded.includes(entry.id)
    const label = t(open ? 'collapse' : 'expand')
    return <button type="button" className="audit-log-expand" title={label} aria-label={label} aria-expanded={open}
      aria-controls={open ? 'affected-' + entry.id : undefined} onClick={() =>
        setExpanded(values => open ? values.filter(id => id !== entry.id) : [...values, entry.id])}>
      {open ? <ChevronDown size={16} /> : <ChevronRight size={16} />} ({entry.affected?.length} {t('assets')})
    </button>
  }

  function cells(entry: LogEntry): Record<Column, ReactNode> {
    const operator = operators[entry.operator]
    const expansionOutsideCode = entry.affected && !visible.includes('code')
    return {
      time: <span className="audit-log-time" title={entry.clientDate && entry.clientDate !== entry.at
        ? `${t('clientDate')}: ${formatTimestamp(entry.clientDate)}` : undefined}>{formatTimestamp(entry.at)}</span>,
      employeeName: <span title={`${t('account')}: ${operator.account}`}>{operator.employee}<small>{operator.account}</small></span>,
      source: <SourceBadge source={entry.source} t={t} />,
      action: t(entry.action),
      code: entry.affected ? expandButton(entry) : entry.asset && assetLink(entry.asset),
      name: entry.asset?.name,
      changes: entry.affected ? summaryLabel(entry, t) : entry.changes && <ChangeList changes={entry.changes} t={t} />,
      comment: <>{entry.note}{expansionOutsideCode && shownColumns.at(-1) === 'comment' && expandButton(entry)}</>,
    }
  }

  function handleExport() {
    if (!record) return
    const rows = filtered.map(entry => {
      const operator = operators[entry.operator]
      const data: Record<Column, string> = {
        time: formatTimestamp(entry.at),
        employeeName: `${operator.employee} (${operator.account})`,
        source: t(entry.source === 'import' ? 'importSource' : entry.source),
        action: t(entry.action),
        code: entry.asset?.code ?? (entry.affected ? `(${entry.affected.length} ${t('assets')})` : ''),
        name: entry.asset?.name ?? '',
        changes: entry.affected ? summaryLabel(entry, t) : entry.changes?.map(change =>
          `${t(change.field)}: ${valueLabel(change.before, t)} → ${valueLabel(change.after, t)}`).join('\n') ?? '',
        comment: entry.note ?? '',
      }
      return shownColumns.map(column => data[column])
    })
    exportOperationLog([shownColumns.map(t), ...rows], record.id)
  }

  return <section className="audit-page audit-log-page" aria-label={t('log')} data-no-translate>
    <header className="audit-log-heading">
      <button type="button" className="button audit-log-back" onClick={onBack}><ArrowLeft size={17} />{t('back')}</button>
      <div><h1>{t('log')}</h1>{record && <p>{t('session')}: <strong>{record.purpose}</strong></p>}</div>
    </header>
    {!accessible ? <div className="audit-card"><div className="audit-log-empty"><ClipboardList size={34} />
      <p>{t(record ? 'noAccess' : 'missing')}</p></div></div> : <div className="audit-card">
      <div className="audit-toolbar">
        <div className="audit-toolbar-left">
          <details className="audit-log-filter audit-log-period">
            <summary>{t(period)}<ChevronDown size={14} /></summary>
            <div className="audit-log-menu">
              {filterPresets.map(preset => <button type="button" key={preset} className="audit-log-text-button"
                aria-pressed={period === preset} onClick={event => {
                  if (preset === 'custom' && period !== 'custom') setCustom([from, to])
                  setPeriod(preset)
                  setPage(1)
                  if (preset !== 'custom') event.currentTarget.closest('details')!.open = false
                }}>{t(preset)}</button>)}
              {period === 'custom' && <div className="audit-log-date-range">
                {[t('from'), t('to')].map((label, index) => <label key={label}>{label}
                  <input type="date" value={custom[index]} onChange={event => {
                    setCustom(dates => dates.map((date, i) => i === index ? event.target.value : date))
                    setPage(1)
                  }} />
                </label>)}
              </div>}
            </div>
          </details>
          <MultiFilter label={t('employeeName')} options={staffOptions} values={staff} t={t}
            onChange={values => { setStaff(values); setPage(1) }} />
          <MultiFilter label={t('source')} options={sources.map(value => ({ value, label: t(value === 'import' ? 'importSource' : value) }))}
            values={channels} t={t} onChange={values => { setChannels(values); setPage(1) }} />
          <label className="audit-search"><Search size={15} /><input aria-label={t('search')} placeholder={t('search')}
            value={query} onChange={event => { setQuery(event.target.value); setPage(1) }} /></label>
          {from && to && <small className="audit-log-range">{from.split('-').reverse().join('/')} – {to.split('-').reverse().join('/')}</small>}
        </div>
        <div className="audit-toolbar-right">
          <button type="button" className="button" onClick={reload}><RotateCw size={15} />{t('reload')}</button>
          <button type="button" className="button" onClick={handleExport} disabled={loading || !filtered.length}><Download size={15} />{t('export')}</button>
          <details className="audit-log-filter audit-log-column-filter">
            <summary aria-label={t('columns')} title={t('columns')}><Columns3 size={16} /></summary>
            <div className="audit-log-menu">
              {columns.map(column => <label key={column}>
                <input type="checkbox" checked={visible.includes(column)} disabled={visible.length === 1 && visible.includes(column)}
                  onChange={event => setVisible(values => event.target.checked ? [...values, column] : values.filter(value => value !== column))} />
                {t(column)}
              </label>)}
            </div>
          </details>
        </div>
      </div>
      <div className="audit-table-wrap" aria-busy={loading}>
        <table className="audit-table audit-log-table">
          <thead><tr>{shownColumns.map(column => <th key={column} scope="col" data-column={column}
            aria-sort={column === 'time' ? ascending ? 'ascending' : 'descending' : undefined}>
            {column === 'time' ? <button type="button" className="audit-log-sort" onClick={() => { setAscending(value => !value); setPage(1) }}
              title={t(ascending ? 'descending' : 'ascending')}>{t(column)} {ascending ? <ArrowUp size={13} /> : <ArrowDown size={13} />}</button> : t(column)}
          </th>)}</tr></thead>
          <tbody>
            {loading ? Array.from({ length: 5 }, (_, index) => <tr key={index} aria-label={t('loading')}>
              {shownColumns.map(column => <td key={column}><div className="audit-log-skeleton" /></td>)}
            </tr>) : !filtered.length ? <tr><td colSpan={shownColumns.length}>
              <div className="audit-log-empty" role="status"><ClipboardList size={36} /><p>{t(entries.length ? 'emptyFilter' : 'empty')}</p></div>
            </td></tr> : filtered.slice(start, start + pageSize).map(entry => {
              const row = cells(entry)
              return <Fragment key={entry.id}>
                <tr className={entry.affected ? 'audit-log-summary' : undefined} data-entry-source={entry.source}>
                  {shownColumns.map(column => <td key={column} data-column={column}>
                    {row[column]}
                    {entry.affected && !visible.includes('code') && column === shownColumns.at(-1) && column !== 'comment' && expandButton(entry)}
                  </td>)}
                </tr>
                {entry.affected && expanded.includes(entry.id) && <tr id={'affected-' + entry.id} className="audit-log-affected">
                  <td colSpan={shownColumns.length}>
                    <table aria-label={t('expand')}><thead><tr><th scope="col">{t('code')}</th><th scope="col">{t('name')}</th><th scope="col">{t('changes')}</th></tr></thead>
                      <tbody>{entry.affected.map(detail => <tr key={detail.asset.id}><td>{assetLink(detail.asset)}</td><td>{detail.asset.name}</td>
                        <td><ChangeList changes={detail.changes} t={t} /></td></tr>)}</tbody>
                    </table>
                  </td>
                </tr>}
              </Fragment>
            })}
          </tbody>
        </table>
      </div>
      <footer className="audit-footer">
        <div>{t('total')}: <strong>{filtered.length}</strong></div>
        <div className="pagination-controls">
          <label className="page-size-select">{t('pageSize')}<select value={pageSize}
            onChange={event => { setPageSize(Number(event.target.value)); setPage(1) }}>
            {[20, 50, 100].map(size => <option key={size}>{size}</option>)}
          </select></label>
          <span className="page-range">{filtered.length ? start + 1 : 0} - {Math.min(start + pageSize, filtered.length)}</span>
          <div className="page-nav-btns">
            <button type="button" className="page-nav-btn" disabled={currentPage === 1} onClick={() => setPage(1)} aria-label={t('first')}><ChevronsLeft size={16} /></button>
            <button type="button" className="page-nav-btn" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)} aria-label={t('previous')}><ChevronLeft size={16} /></button>
            <button type="button" className="page-nav-btn" disabled={currentPage === lastPage} onClick={() => setPage(currentPage + 1)} aria-label={t('next')}><ChevronRight size={16} /></button>
            <button type="button" className="page-nav-btn" disabled={currentPage === lastPage} onClick={() => setPage(lastPage)} aria-label={t('last')}><ChevronsRight size={16} /></button>
          </div>
        </div>
      </footer>
    </div>}
    {asset && <AssetSnapshot asset={asset} onClose={() => setAsset(null)} t={t} />}
  </section>
}
