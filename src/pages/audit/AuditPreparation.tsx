import { Fragment, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import {
  ChevronDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Download, FileDown, FileUp, History, ListChecks, Plus,
  RotateCw, Search, Settings, Trash2,
} from 'lucide-react'
import { Dialog } from '../../components/Dialog'
import type { AssetRecord } from '../asset/asset-list-data'
import { initialAssetTypes } from '../asset-type/catalog-data'
import { assetGroupForType, assetsMatchingSchedule } from './audit-asset-scope'
import { useAuditCopy, type AuditCopyKey } from './audit-copy'
import type { AuditParticipant, AuditRecord } from './audit-data'
import { assetsForAudit, blankActual, references, type Actual, type Results } from './operation-log-data'
import { exportAuditAssets, exportAuditAssetsByGroup } from './operation-log-export'
import { ExportAuditAssetsDialog } from './ExportAuditAssetsDialog'
import { AuditProgress } from './AuditProgress'
import { hasAuditDifference } from './audit-differences'
import { AuditResultCell, resultColumns, type ResultColumn } from './AuditResultCell'
import { skipAuditStartGuide, StartAuditDialog } from './StartAuditDialog'

const participants: AuditParticipant[] = [
  { code: 'NV0000190124HY', name: 'Nguyễn Vân Anh ADMIN', unit: 'ĐƠN VỊ PDMANH 1 2 3 4 5 6 7', role: 'leader' },
  { code: 'NV0000240110HN', name: 'Huỳnh Văn Phong', unit: 'Phòng Hành chính Tổng hợp', role: 'member' },
  { code: 'NV0000220518HN', name: 'Đăng Thúy', unit: 'Phòng Công nghệ thông tin', role: 'member' },
]
const typeCodes = new Map(initialAssetTypes.map(type => [type.name, type.code]))
const assetSource = { all: 'all', inUse: 'inUseSource', unused: 'unusedSource' } as const
const emptyValue = '—'
const clean = (value: string) => value && value !== '-' ? value : emptyValue
const referenceCode = (field: keyof typeof references, name: string) =>
  references[field].find(item => item.name === name)?.code ?? emptyValue
const assetMatches = (asset: AssetRecord, query: string) => {
  const normalize = (value: string) => value.toLocaleLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/đ/g, 'd')
  return normalize(asset.code + ' ' + asset.name + ' ' + asset.assetType).includes(normalize(query.trim()))
}

type Column = { id: AuditCopyKey, display: (asset: AssetRecord) => string, result?: ResultColumn }
const baseColumns: Column[] = [
  { id: 'code', display: (asset: AssetRecord) => asset.code },
  { id: 'name', display: (asset: AssetRecord) => asset.name },
]

const generalColumns: Column[] = [
  { id: 'serial', display: asset => clean(asset.serialNo) },
  { id: 'assetType', display: asset => clean(asset.assetType) },
  { id: 'assetUnit', display: () => emptyValue },
  { id: 'assetSpecification', display: () => emptyValue },
  { id: 'managementUnit', display: asset => clean(asset.managementUnit) },
  { id: 'assetManager', display: asset => clean(asset.manager) },
]

const totals = {
  unused: (asset: AssetRecord) => asset.status === 'Chưa sử dụng' ? asset.quantity : 0,
  inUse: (asset: AssetRecord) => asset.status === 'Đang sử dụng' ? asset.quantity : 0,
  damaged: (asset: AssetRecord) => asset.status === 'Đã hỏng' ? asset.quantity : 0,
  disposal: (asset: AssetRecord) => asset.status === 'Đã thanh lý' ? asset.quantity : 0,
  totalQuantity: (asset: AssetRecord) => asset.quantity,
}
const bookColumns: Column[] = [
  ...(Object.keys(totals) as (keyof typeof totals)[]).map(id => ({ id, display: (asset: AssetRecord) => String(totals[id](asset)) })),
  { id: 'assetLocationCode', display: asset => referenceCode('location', asset.location) },
  { id: 'assetLocation', display: asset => clean(asset.location) },
  { id: 'allocation', display: asset => clean(asset.usageTarget) },
  { id: 'employeeCodeUsed', display: asset => referenceCode('employee', asset.employeeUser) },
  { id: 'employee', display: asset => clean(asset.employeeUser) },
  { id: 'departmentCode', display: asset => referenceCode('unit', asset.departmentUser) },
  { id: 'departmentUsed', display: asset => clean(asset.departmentUser) },
  { id: 'representativeCode', display: asset => referenceCode('representative', asset.representative) },
  { id: 'components', display: asset => clean(asset.attachedComponents) },
  { id: 'representative', display: asset => clean(asset.representative) },
]

type Panel = 'quick' | 'reload' | 'columns' | 'people'
type WorkspaceTab = 'assets' | 'outside' | 'components' | 'members'
type ActiveCount = {
  results: Results
  completed: boolean
  selectedId: string | null
  editor: ReactNode
  edit: {
    drafts: Results
    onFocus: (assetId: string) => void
    onChange: (assetId: string, actual: Actual) => void
    onCancel: () => void
    onSave: () => void
  } | null
  onEdit: () => void
  onSelect: (asset: AssetRecord) => void
  onReload: () => void
  onExport: () => void
  onOpenLog?: () => void
  onReopen: () => void
  onAction: (action: 'import' | 'complete' | 'cancel') => void
}
const groupingOptions = {
  groupByType: (asset: AssetRecord) => {
    const code = typeCodes.get(asset.assetType)
    return code ? `${asset.assetType} (${code})` : clean(asset.assetType)
  },
  noGrouping: () => '',
  groupByLocation: (asset: AssetRecord) => clean(asset.location),
  groupByCategory: (asset: AssetRecord) => assetGroupForType(asset.assetType) ?? emptyValue,
  groupByDepartment: (asset: AssetRecord) => clean(asset.departmentUser),
  groupByUnit: (asset: AssetRecord) => clean(asset.managementUnit),
}
type Grouping = keyof typeof groupingOptions
const groupings = Object.keys(groupingOptions) as Grouping[]

export function AuditPreparation({ record, onClose, onUpdate, onStart, count }: {
  record: AuditRecord
  onClose: () => void
  onUpdate: (record: AuditRecord) => void
} & ({ onStart: (notifyEmployees?: boolean) => void, count?: never } | { count: ActiveCount, onStart?: never })) {
  const t = useAuditCopy()
  const [tab, setTab] = useState<WorkspaceTab>('assets')
  const [query, setQuery] = useState('')
  const [differencesOnly, setDifferencesOnly] = useState(false)
  const [pickerQuery, setPickerQuery] = useState('')
  const [panel, setPanel] = useState<Panel | null>(null)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [hidden, setHidden] = useState<AuditCopyKey[]>([])
  const [grouping, setGrouping] = useState<Grouping>('groupByType')
  const [collapsedGroups, setCollapsedGroups] = useState<string[]>([])
  const [selectedAsset, setSelectedAsset] = useState<AssetRecord | null>(null)
  const [showExport, setShowExport] = useState(false)
  const [startRequest, setStartRequest] = useState<{ notifyEmployees?: boolean } | null>(null)
  const editForm = useId()
  const grid = useRef<HTMLTableElement>(null)
  const edit = count?.edit
  const editing = !!edit
  const completed = count?.completed ?? false
  const statusLabel = completed ? 'counted' : count ? 'inProgress' : 'uncounted'

  useEffect(() => {
    if (editing) grid.current?.querySelector<HTMLElement>('.audit-grid-input')?.focus()
  }, [editing])

  const assets = assetsForAudit(record)
  const members = record.participants ?? participants.slice(0, 1)
  const componentAssets = count ? assets.filter(asset => Number(asset.attachedComponents) > 0) : []
  const tabs: { id: WorkspaceTab, label: AuditCopyKey, total: number }[] = [
    { id: 'assets', label: 'countAssets', total: assets.length },
    ...(count ? [
      { id: 'outside', label: 'outsideAssets', total: 0 },
      { id: 'components', label: 'countComponents', total: componentAssets.reduce((sum, asset) => sum + Number(asset.attachedComponents), 0) },
    ] as const : []),
    { id: 'members', label: 'participants', total: members.length },
  ]
  const filtered = assets.filter(asset => assetMatches(asset, query) &&
    (!completed || !differencesOnly || hasAuditDifference(asset, count?.results[asset.id])))
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const offset = (currentPage - 1) * pageSize

  const groupedAssets = new Map<string, AssetRecord[]>()
  for (const asset of filtered) {
    const groupName = groupingOptions[grouping](asset)
    const group = groupedAssets.get(groupName)
    if (group) group.push(asset)
    else groupedAssets.set(groupName, [asset])
  }
  const pageIds = new Set([...groupedAssets.values()].flat().slice(offset, offset + pageSize).map(asset => asset.id))
  const availableGeneral = count ? [...generalColumns, {
    id: 'checked' as const,
    display: (asset: AssetRecord) => t(completed || count.results[asset.id]?.checked ? 'counted' : 'uncounted'),
  }] : generalColumns
  const actualColumns: Column[] = count ? resultColumns.map(result => ({
    id: result.id, result,
    display: asset => result.value(count.results[asset.id] ?? blankActual) || emptyValue,
  })) : []
  const shownGeneral = editing ? [] : availableGeneral.filter(column => !hidden.includes(column.id))
  const shownBook = bookColumns.filter(column => !hidden.includes(column.id) && (!editing || column.id === 'components'))
  const shownActual = actualColumns.filter(column => !hidden.includes(column.id))
  const columns = [...baseColumns, ...shownGeneral, ...shownBook, ...shownActual]
  const candidateAssets = count ? assets : record.schedule ? assetsMatchingSchedule(record.schedule) :
    assetsForAudit({ ...record, preparedAssetIds: undefined })
  const quickResults = candidateAssets.filter(asset => assetMatches(asset, pickerQuery))
  const activeIds = new Set(assets.map(asset => asset.id))

  function changePanel(next: Panel) {
    setSelectedAsset(null)
    setPanel(current => current === next ? null : next)
    setPickerQuery('')
  }

  function updateAssets(ids: string[]) {
    if (selectedAsset && !ids.includes(selectedAsset.id)) setSelectedAsset(null)
    onUpdate({ ...record, preparedAssetIds: ids })
  }

  function exportRows(items: AssetRecord[]) {
    return [columns.map(column => t(column.result?.label ?? column.id)), ...items.map(asset => columns.map(column => column.display(asset)))]
  }

  function exportPreparedAssets(byGroup: boolean) {
    if (byGroup) {
      exportAuditAssetsByGroup([...groupedAssets].map(([name, items]) => ({ name, rows: exportRows(items) })), record.id)
    } else {
      exportAuditAssets(exportRows(filtered), record.id)
    }
  }

  function requestStart(notifyEmployees?: boolean) {
    if (!onStart) return
    if (skipAuditStartGuide()) onStart(notifyEmployees)
    else setStartRequest({ notifyEmployees })
  }

  function sumCell(column: Column, entries: AssetRecord[]) {
    if (column.result) {
      const field = column.result.numeric
      return field ? entries.reduce((sum, asset) => sum + (edit?.drafts[asset.id] ?? count?.results[asset.id] ?? blankActual)[field], 0) : null
    }
    if (column.id === 'components') return entries.reduce((sum, asset) => sum + (Number(asset.attachedComponents) || 0), 0)
    const calculate = totals[column.id as keyof typeof totals]
    return calculate ? entries.reduce((sum, asset) => sum + calculate(asset), 0) : null
  }

  const source = record.schedule?.source ?? 'all'
  const scope: [AuditCopyKey, string][] = [
    ['countUnit', record.unit], ['to', record.toDate], ['assetSource', t(assetSource[source])],
    ['selectAssets', String(assets.length)], ['assetLocation', record.location], ['assetGroup', record.assetGroup],
    ['assetType', record.assetType], ['countKind', t(record.schedule?.kind === 'quantity' ? 'quantityKind' : 'detailKind')],
  ]

  return <><Dialog title={record.purpose}
    className={`audit-workspace-dialog ${count ? 'audit-detail-dialog' : 'audit-preparation-dialog'}${completed ? ' audit-completed-dialog' : ''}`}
    onClose={onClose} closeLabel={t('close')}
    headerActions={<span className={`audit-status-pill ${completed ? 'done' : count ? 'doing' : 'pending'}`} data-no-translate>{t(statusLabel)}</span>}>
    <div className={`audit-preparation ${count ? 'audit-detail-content' : ''}`} data-no-translate>
      {count && <AuditProgress assets={assets} results={count.results} completed={completed} />}
      <div className="audit-card audit-preparation-card">
      <div className="audit-tabs" role="tablist" aria-label={t(count ? statusLabel : 'preparation')}>
        {tabs.map(({ id, label, total }) => <button key={id} type="button" id={`audit-preparation-${id}-tab`} role="tab"
          aria-controls="audit-preparation-content" aria-selected={tab === id} className={'audit-tab' + (tab === id ? ' active' : '')}
          onClick={() => { setTab(id); setPanel(null) }}>{t(label)} <span data-empty={total === 0}>{total}</span></button>)}
      </div>

      <details className="audit-preparation-scope">
        <summary aria-label={t('scopeDetails')} title={t('scopeDetails')}><ChevronDown size={15} /></summary>
        <dl>{scope.map(([key, value]) => <div key={key}><dt>{t(key)}</dt><dd>{value === 'Tất cả' ? t('all') : value}</dd></div>)}</dl>
      </details>

      <div className="audit-preparation-tab-panel" id="audit-preparation-content" role="tabpanel" aria-labelledby={`audit-preparation-${tab}-tab`}>
        {(tab === 'assets' || (tab === 'members' && !completed)) && <div className="audit-toolbar">
          {tab === 'assets' ? <>
            <div className="audit-toolbar-left">
              <label className="audit-search"><Search size={16} /><input value={query} aria-label={t('assetsSearch')} placeholder={t('assetsSearch')}
                onChange={event => { setQuery(event.target.value); setPage(1) }} /></label>
              <select className="audit-preparation-grouping" aria-label={t('groupBy')} value={grouping} onChange={event => {
                setGrouping(event.target.value as Grouping)
                setCollapsedGroups([])
                setPage(1)
              }}>
                {groupings.map(value => <option key={value} value={value}>{t(value)}</option>)}
              </select>
            </div>
            <div className="audit-toolbar-right">
              {!completed && <><button type="button" className="button audit-preparation-quick" aria-expanded={panel === 'quick'} onClick={() => changePanel('quick')}><ListChecks size={16} />{t('quickSelect')}</button>
              <button type="button" className="tool-square-btn" aria-label={t('refreshAssets')} title={t('refreshAssets')} aria-expanded={panel === 'reload'}
                onClick={() => {
                  if (count) {
                    setPanel(null)
                    count.onReload()
                  } else changePanel('reload')
                }}><RotateCw size={16} /></button>
              <button type="button" className="tool-square-btn" aria-label={t('exportAssets')} title={t('exportAssets')} onClick={() => setShowExport(true)}
                disabled={!filtered.length}><Download size={16} /></button></>}
              {count && <button type="button" className="tool-square-btn" aria-label={t('exportResults')} title={t('exportResults')}
                onClick={count.onExport}><FileDown size={16} /></button>}
              {count && !completed && <button type="button" className="tool-square-btn" aria-label={t('import')} title={t('import')}
                onClick={() => { setPanel(null); count.onAction('import') }}><FileUp size={16} /><span className="sr-only">{t('import')}</span></button>}
              <button type="button" className="tool-square-btn" aria-label={t('columns')} title={t('columns')} aria-expanded={panel === 'columns'}
                onClick={() => changePanel('columns')}><Settings size={16} /></button>
              {count?.onOpenLog && <button type="button" className="tool-square-btn audit-history-button" title={t('log')}
                aria-label={t('log')} onClick={count.onOpenLog}><History size={16} /><span className="sr-only">{t('log')}</span></button>}
            </div>
          </> : <button type="button" className="button" aria-expanded={panel === 'people'} onClick={() => changePanel('people')}><Plus size={16} />{t('addMember')}</button>}
        </div>}

        {panel === 'quick' && <div className="audit-preparation-panel">
          <div className="audit-preparation-panel-heading">
            <input aria-label={t('search')} placeholder={t('search')} value={pickerQuery} onChange={event => setPickerQuery(event.target.value)} />
            {!count && <button type="button" className="button" disabled={!quickResults.length}
              onClick={() => updateAssets([...new Set([...activeIds, ...quickResults.map(asset => asset.id)])])}>{t('selectMatching')}</button>}
          </div>
          <div className="audit-preparation-options">{quickResults.length ? quickResults.map(asset => count
            ? <button type="button" className="button" key={asset.id} onClick={() => { setPanel(null); count.onSelect(asset) }}>{asset.code} · {asset.name}</button>
            : <label key={asset.id}>
            <input type="checkbox" checked={activeIds.has(asset.id)} onChange={event => updateAssets(event.target.checked
              ? [...activeIds, asset.id] : [...activeIds].filter(id => id !== asset.id))} />{asset.code} · {asset.name}
          </label>) : <p>{t('noOptions')}</p>}</div>
        </div>}
        {panel === 'reload' && <div className="audit-preparation-panel audit-preparation-panel-heading">
          <span>{t('refreshAssetsConfirm')}</span>
          <button type="button" className="button" onClick={() => setPanel(null)}>{t('dismiss')}</button>
          <button type="button" className="button primary" onClick={() => {
            onUpdate({ ...record, preparedAssetIds: undefined })
            setPage(1)
            setPanel(null)
          }}>{t('update')}</button>
        </div>}
        {panel === 'columns' && <div className="audit-preparation-panel audit-preparation-options">
          {[...availableGeneral, ...bookColumns, ...actualColumns].map(column => <label key={column.id}>
            <input type="checkbox" checked={!hidden.includes(column.id)} onChange={event => setHidden(values => event.target.checked
              ? values.filter(value => value !== column.id) : [...values, column.id])} />{t(column.result?.label ?? column.id)}
          </label>)}
        </div>}
        {panel === 'people' && <div className="audit-preparation-panel audit-preparation-options">
          {participants.map(person => {
            const included = members.some(member => member.code === person.code)
            return <button type="button" className="button" key={person.code} disabled={included} onClick={() => {
              onUpdate({ ...record, participants: [...members, person] })
              setPanel(null)
            }}><Plus size={15} />{person.name}</button>
          })}
        </div>}
        {tab === 'assets' && selectedAsset && <div className="audit-preparation-panel audit-preparation-asset-preview">
          <div><strong>{selectedAsset.code} · {selectedAsset.name}</strong>
            <span>{selectedAsset.assetType} · {selectedAsset.managementUnit} · {clean(selectedAsset.location)}</span></div>
          <button type="button" className="button" onClick={() => setSelectedAsset(null)}>{t('close')}</button>
        </div>}

        {tab === 'assets' ? <>
          <div className="audit-table-wrap">
            <table ref={grid} className={`audit-table audit-preparation-grid ${count ? 'audit-count-grid' : ''}${editing ? ' audit-count-editing' : ''}`}>
              <thead>
                <tr>
                  {baseColumns.map(column => <th key={column.id} rowSpan={2} scope="col" data-column={column.id}>{t(column.id)}</th>)}
                  {!!shownGeneral.length && <th colSpan={shownGeneral.length} scope="colgroup">{t('generalInfo')}</th>}
                  {!!shownBook.length && <th colSpan={shownBook.length} scope="colgroup">{t('bookGroup')}</th>}
                  {!!shownActual.length && <th colSpan={shownActual.length} scope="colgroup">{t('actualGroup')}</th>}
                  {!count && <th rowSpan={2} scope="col">{t('actions')}</th>}
                </tr>
                <tr>{[...shownGeneral, ...shownBook, ...shownActual].map(column => <th key={column.id} scope="col" data-column={column.id}
                  data-result-number={column.result?.numeric ? true : undefined}>{t(column.result?.label ?? column.id)}</th>)}</tr>
              </thead>
              <tbody>
                {!filtered.length && <tr><td colSpan={columns.length + (count ? 0 : 1)} className="audit-empty">
                  {t(completed && differencesOnly && !query ? 'noAuditDiscrepancies' : 'noMatchingAssets')}
                </td></tr>}
                {[...groupedAssets].map(([groupName, group]) => {
                  const pageAssets = group.filter(asset => pageIds.has(asset.id))
                  const expanded = !collapsedGroups.includes(groupName)
                  return pageAssets.length > 0 && <Fragment key={groupName}>
                    {groupName && <tr className="audit-preparation-group"><th colSpan={2} scope="row">
                      <button type="button" className="audit-preparation-group-toggle" aria-expanded={expanded} onClick={() =>
                        setCollapsedGroups(values => expanded ? [...values, groupName] : values.filter(value => value !== groupName))}>
                        {expanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}{groupName}
                      </button>
                    </th>
                      {columns.slice(2).map(column => <td key={column.id} data-column={column.id}
                        data-result-number={column.result?.numeric ? true : undefined}>{sumCell(column, group)}</td>)}{!count && <td />}
                    </tr>}
                    {expanded && pageAssets.map(asset => <tr key={asset.id} data-selected={count?.selectedId === asset.id || undefined}>
                      {columns.map(column => {
                        const actual = edit?.drafts[asset.id] ?? count?.results[asset.id] ?? blankActual
                        const value = editing && column.result ? column.result.value(actual) || emptyValue : column.display(asset)
                        return <td key={column.id} data-column={column.id} data-result-number={column.result?.numeric ? true : undefined}>
                          {column.id === 'code' ? <button type="button" className="audit-log-text-button audit-preparation-value code"
                            aria-expanded={editing ? undefined : (count?.selectedId ?? selectedAsset?.id) === asset.id}
                            title={value} onClick={event => {
                              setPanel(null)
                              if (count) count.onSelect(asset)
                              else setSelectedAsset(item => item?.id === asset.id ? null : asset)
                              if (editing) event.currentTarget.closest('tr')?.querySelector<HTMLElement>('.audit-grid-input')?.focus()
                            }}>{value}</button> : edit && column.result?.field
                            ? <AuditResultCell field={column.result.field} actual={actual} form={editForm}
                              label={`${t(column.result.label ?? column.id)} · ${asset.code}`}
                              onFocus={() => edit.onFocus(asset.id)} onChange={next => edit.onChange(asset.id, next)} />
                            : <span className="audit-preparation-value" title={value}>{value}</span>}
                        </td>
                      })}
                      {!count && <td><button type="button" className="audit-row-btn danger" aria-label={t('removeAsset') + ' ' + asset.code}
                        onClick={() => updateAssets([...activeIds].filter(id => id !== asset.id))}><Trash2 size={15} /></button></td>}
                    </tr>)}
                  </Fragment>
                })}
              </tbody>
              {!!filtered.length && <tfoot><tr><th colSpan={2} scope="row">{t('totalSummary')}</th>
                {columns.slice(2).map(column => <td key={column.id} data-column={column.id}
                  data-result-number={column.result?.numeric ? true : undefined}>{sumCell(column, filtered)}</td>)}{!count && <td />}
              </tr></tfoot>}
            </table>
          </div>
          <div className="audit-footer">
            <div>{t('total')}: <strong>{filtered.length}</strong></div>
            <div className="pagination-controls">
              <label className="page-size-select">{t('pageSize')}<select value={pageSize} onChange={event => {
                setPageSize(Number(event.target.value))
                setPage(1)
              }}>{[20, 50, 100].map(size => <option key={size}>{size}</option>)}</select></label>
              <span className="page-range">{filtered.length ? offset + 1 : 0} - {Math.min(offset + pageSize, filtered.length)}</span>
              <div className="page-nav-btns">
                <button type="button" className="page-nav-btn" disabled={currentPage === 1} onClick={() => setPage(1)} aria-label={t('first')}><ChevronsLeft size={16} /></button>
                <button type="button" className="page-nav-btn" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)} aria-label={t('previous')}><ChevronLeft size={16} /></button>
                <button type="button" className="page-nav-btn" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)} aria-label={t('next')}><ChevronRight size={16} /></button>
                <button type="button" className="page-nav-btn" disabled={currentPage === pageCount} onClick={() => setPage(pageCount)} aria-label={t('last')}><ChevronsRight size={16} /></button>
              </div>
            </div>
          </div>
        </> : tab === 'outside' ? <p className="audit-empty audit-count-empty">{t('noOutsideAssets')}</p>
          : tab === 'components' ? <div className="audit-table-wrap">
            <table className="audit-table">
              <thead><tr>{(['code', 'name', 'components'] as const).map(id => <th key={id} scope="col">{t(id)}</th>)}</tr></thead>
              <tbody>{componentAssets.length ? componentAssets.map(asset => <tr key={asset.id}>
                <td>{asset.code}</td><td>{asset.name}</td><td>{asset.attachedComponents}</td>
              </tr>) : <tr><td colSpan={3} className="audit-empty">{t('noCountComponents')}</td></tr>}</tbody>
            </table>
          </div> : <div className="audit-table-wrap">
          <table className="audit-table audit-preparation-members">
            <thead><tr>{(['employeeCode', 'participantName', 'department', 'participantRole', 'actions'] as const)
              .map(id => <th key={id} scope="col">{t(id)}</th>)}</tr></thead>
            <tbody>{members.map(person => <tr key={person.code}>
              <td>{person.code}</td><td>{person.name}</td><td>{person.unit}</td><td>{t(person.role)}</td>
              <td>{!completed && person.role !== 'leader' && <button type="button" className="audit-row-btn danger" aria-label={t('removeMember') + ' ' + person.name}
                onClick={() => onUpdate({ ...record, participants: members.filter(member => member.code !== person.code) })}><Trash2 size={15} /></button>}</td>
            </tr>)}</tbody>
          </table>
        </div>}
      </div>
      {count?.editor}
      </div>
    </div>
    {completed && count ? <div className="dialog-actions audit-preparation-footer" data-no-translate>
      <div className="audit-preparation-start audit-completed-actions">
        <button type="button" className="button" onClick={() => window.print()}>{t('printAudit')}</button>
        <details>
          <summary className="button" aria-label={t('countActions')} title={t('countActions')}><ChevronDown size={16} /></summary>
          <div className="audit-preparation-start-options">
            <button type="button" className="button" onClick={event => {
              const menu = event.currentTarget.closest('details')
              if (menu) menu.open = false
              setDifferencesOnly(false)
              count.onReopen()
            }}>{t('reaudit')}</button>
          </div>
        </details>
      </div>
      <button type="button" className="button primary" aria-pressed={differencesOnly} onClick={() => {
        setTab('assets')
        setPage(1)
        setQuery('')
        setCollapsedGroups([])
        setPanel(null)
        setDifferencesOnly(current => !current)
      }}>{t(differencesOnly ? 'allAuditResults' : 'viewDiscrepancies')}</button>
    </div> : edit ? <form id={editForm} className="dialog-actions audit-preparation-footer audit-grid-edit-actions" data-no-translate
      onSubmit={event => { event.preventDefault(); edit.onSave() }}>
      <button type="button" className="button" onClick={edit.onCancel}>{t('dismiss')}</button>
      <button type="submit" className="button primary">{t('save')}</button>
    </form> : count ? <div className="dialog-actions audit-preparation-footer" data-no-translate>
      <div className="audit-preparation-start">
        <button type="button" className="button primary" onClick={() => {
          setTab('assets')
          setPanel(null)
          count.onEdit()
        }}>{t('enterResults')}</button>
        <details>
          <summary className="button primary" aria-label={t('countActions')} title={t('countActions')}><ChevronDown size={16} /></summary>
          <div className="audit-preparation-start-options">
            {(['complete', 'cancel'] as const).map(action => <button type="button" className="button" key={action}
              onClick={event => {
                const menu = event.currentTarget.closest('details')
                if (menu) menu.open = false
                count.onAction(action)
              }}>{t(action === 'cancel' ? 'cancelSchedule' : action)}</button>)}
          </div>
        </details>
      </div>
    </div> : <div className="dialog-actions audit-preparation-footer" data-no-translate>
      <button type="button" className="button" disabled={!filtered.length} onClick={() => setShowExport(true)}>{t('exportAssets')}</button>
      <div className="audit-preparation-start">
        <button type="button" className="button primary" disabled={!assets.length} onClick={() => requestStart()}>{t('startCount')}</button>
        {record.schedule && !!assets.length && <details>
          <summary className="button primary" aria-label={t('startOptions')} title={t('startOptions')}><ChevronDown size={16} /></summary>
          <div className="audit-preparation-start-options">
            <button type="button" className="button" onClick={event => {
              const menu = event.currentTarget.closest('details')
              if (menu) menu.open = false
              requestStart(true)
            }}>{t('startAndNotify')}</button>
          </div>
        </details>}
      </div>
    </div>}
  </Dialog>
    {showExport && <ExportAuditAssetsDialog onClose={() => setShowExport(false)} onExport={exportPreparedAssets} />}
    {onStart && startRequest && <StartAuditDialog onClose={() => setStartRequest(null)} onExport={() => exportAuditAssets(exportRows(assets), record.id)}
      onConfirm={() => {
        setStartRequest(null)
        onStart(startRequest.notifyEmployees)
      }} />}
  </>
}
