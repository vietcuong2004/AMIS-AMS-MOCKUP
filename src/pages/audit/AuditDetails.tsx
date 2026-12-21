import { useState, type FormEvent } from 'react'
import { ArrowLeft, Download, History, RotateCw } from 'lucide-react'
import type { AssetRecord } from '../asset/asset-list-data'
import { AuditPreparation } from './AuditPreparation'
import { AuditCompletionReport, ConfirmAuditCompletion } from './AuditCompletionDialog'
import { auditDifferences } from './audit-differences'
import type { AuditRecord } from './audit-data'
import { useAuditCopy, type AuditCopy, type AuditCopyKey } from './audit-copy'
import {
  assetsForAudit, blankActual, bookActual, changesBetween, countFields, references,
  type Actual, type AuditCommand, type AuditRole, type Results,
} from './operation-log-data'
import { exportOperationLog } from './operation-log-export'

function ActualFields({ value, onChange, t }: {
  value: Actual
  onChange: (actual: Actual) => void
  t: AuditCopy
}) {
  const referenceFields = ['location', 'employee', 'unit', 'representative'] as const
  return <div className="audit-result-fields">
    {countFields.map(field => <label key={field}>{t(field)}
      <input type="number" min={0} step={1} required value={value[field]}
        onChange={event => onChange({ ...value, [field]: event.target.valueAsNumber || 0 })} />
    </label>)}
    {referenceFields.map(field => <label key={field}>{t(field)}
      <select value={value[field]?.id ?? ''} onChange={event => onChange({
        ...value, [field]: references[field].find(item => item.id === event.target.value) ?? null,
      })}>
        <option value="">—</option>
        {references[field].map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select>
    </label>)}
    <label>{t('allocation')}<input value={value.allocation}
      onChange={event => onChange({ ...value, allocation: event.target.value })} /></label>
    <label>{t('quality')}<input value={value.quality}
      onChange={event => onChange({ ...value, quality: event.target.value })} /></label>
    <label className="audit-result-note">{t('note')}<textarea value={value.note} rows={2}
      onChange={event => onChange({ ...value, note: event.target.value })} /></label>
  </div>
}

export function AuditDetails({ record, visible, results, role, onClose, onOpenLog, onUpdate, onCommand }: {
  record: AuditRecord
  visible: boolean
  results: Results
  role: AuditRole
  onClose: () => void
  onOpenLog: () => void
  onUpdate: (record: AuditRecord) => void
  onCommand: (command: AuditCommand) => void
}) {
  const t = useAuditCopy()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [draft, setDraft] = useState(blankActual)
  const [editedResults, setEditedResults] = useState<Results | null>(null)
  const [action, setAction] = useState<'complete' | 'cancel' | 'import' | null>(null)
  const [showCompletion, setShowCompletion] = useState(false)
  const [reason, setReason] = useState('')
  const [importAssets, setImportAssets] = useState<string[]>([])
  const done = record.status === 'Đã kiểm kê'
  const cancelled = record.status === 'Đã hủy'
  const closed = done || cancelled
  const headers: AuditCopyKey[] = ['code', 'name', 'book', 'quantity', 'location', 'checked']
  const auditAssets = assetsForAudit(record)

  if (!visible) return null

  function selectedValues(id: string) {
    return results[id] ?? blankActual
  }

  function closeAction() {
    setAction(null)
    setReason('')
    setImportAssets([])
  }

  function submitAction(event: FormEvent) {
    event.preventDefault()
    if (action === 'cancel' && reason.trim()) onCommand({ type: action, reason: reason.trim() })
    if (action === 'import' && importAssets.length) onCommand({ type: action, assets: importAssets })
    closeAction()
    setSelectedId(null)
  }

  function exportResults() {
    exportOperationLog([headers.map(t), ...auditAssets.map(asset => {
      const actual = selectedValues(asset.id)
      return [asset.code, asset.name, String(asset.quantity), String(actual.quantity), actual.location?.name ?? '', t(done || actual.checked ? 'counted' : 'uncounted')]
    })], record.id)
  }

  function selectAsset(asset: AssetRecord) {
    setSelectedId(asset.id)
    if (!editedResults) {
      setDraft(results[asset.id] ?? (closed ? blankActual : { ...bookActual(asset), checked: false }))
      closeAction()
    }
  }

  function reloadResults() {
    setSelectedId(null)
    closeAction()
  }

  function endGridEdit() {
    setEditedResults(null)
    setSelectedId(null)
  }

  function saveGridEdit() {
    const changedRows: Results = {}
    for (const [assetId, actual] of Object.entries(editedResults ?? {})) {
      if (changesBetween(selectedValues(assetId), actual).length) changedRows[assetId] = { ...actual, checked: true }
    }
    if (Object.keys(changedRows).length) onCommand({ type: 'saveRows', results: changedRows })
    endGridEdit()
  }

  const mayOpenLog = role !== 'member' && record.schedule?.kind !== 'quantity'
  const editor = action === 'cancel' || action === 'import' ? <form className="audit-result-panel" onSubmit={submitAction}>
      <h3>{t(action)}</h3>
      {action === 'cancel' && <label className="audit-result-reason">{t('reason')}<textarea required maxLength={500}
        value={reason} onChange={event => setReason(event.target.value)} /></label>}
      {action === 'import' && <><p>{t('importHelp')}</p><div className="audit-import-assets">
        {auditAssets.map(asset => <label key={asset.id} className="audit-result-check">
          <input type="checkbox" checked={importAssets.includes(asset.id)} onChange={event => setImportAssets(values =>
            event.target.checked ? [...values, asset.id] : values.filter(id => id !== asset.id))} />{asset.code} · {asset.name}
        </label>)}
      </div></>}
      <div className="audit-result-actions">
        <button type="button" className="button" onClick={closeAction}>{t('close')}</button>
        <button type="submit" className="button primary" disabled={action === 'import' && !importAssets.length}>{t(action)}</button>
      </div>
    </form> : selectedId && <form className="audit-result-panel" onSubmit={event => {
      event.preventDefault()
      onCommand({ type: 'save', assetId: selectedId, actual: { ...draft, checked: true } })
      setSelectedId(null)
    }}>
      <h3>{t(closed ? 'assetDetail' : 'editor')} · {auditAssets.find(asset => asset.id === selectedId)?.code}</h3>
      <fieldset disabled={closed}>
        <ActualFields value={draft} onChange={setDraft} t={t} />
      </fieldset>
      <div className="audit-result-actions">
        <button type="button" className="button" onClick={() => setSelectedId(null)}>{t('close')}</button>
        {!closed && <button type="submit" className="button primary">{t('save')}</button>}
      </div>
    </form>

  if (!cancelled) {
    const withComponents = auditAssets.filter(asset => Number(asset.attachedComponents) > 0)
    return <>
      <AuditPreparation record={record} onClose={onClose} onUpdate={onUpdate} count={{
        results,
        completed: done,
        selectedId,
        editor: editedResults ? null : editor,
        edit: editedResults && {
          drafts: editedResults,
          onFocus: setSelectedId,
          onChange: (assetId, actual) => setEditedResults(current => current && { ...current, [assetId]: actual }),
          onCancel: endGridEdit,
          onSave: saveGridEdit,
        },
        onEdit: () => {
          closeAction()
          setSelectedId(null)
          setEditedResults({})
        },
        onSelect: selectAsset,
        onReload: reloadResults,
        onExport: exportResults,
        onOpenLog: mayOpenLog ? onOpenLog : undefined,
        onReopen: () => {
          reloadResults()
          onCommand({ type: 'reaudit' })
        },
        onAction: next => {
          closeAction()
          setSelectedId(null)
          setAction(next)
        },
      }} />
      {!done && action === 'complete' && <ConfirmAuditCompletion
        pending={auditAssets.filter(asset => !results[asset.id]?.checked).length}
        total={auditAssets.length}
        pendingComponents={withComponents.filter(asset => !results[asset.id]?.checked).length}
        totalWithComponents={withComponents.length}
        onClose={closeAction}
        onConfirm={matchBook => {
          closeAction()
          setShowCompletion(true)
          onCommand({ type: 'complete', matchBook })
        }} />}
      {done && showCompletion && <AuditCompletionReport differences={auditDifferences(auditAssets, results, true)}
        onClose={() => setShowCompletion(false)} />}
      {done && <section className="audit-print-sheet" data-no-translate>
        <h1>{record.purpose}</h1>
        <table>
          <thead><tr>{headers.map(key => <th key={key} scope="col">{t(key)}</th>)}</tr></thead>
          <tbody>{auditAssets.map(asset => {
            const actual = selectedValues(asset.id)
            return <tr key={asset.id}><td>{asset.code}</td><td>{asset.name}</td><td>{asset.quantity}</td>
              <td>{actual.quantity}</td><td>{actual.location?.name ?? '—'}</td><td>{t('counted')}</td></tr>
          })}</tbody>
        </table>
      </section>}
    </>
  }

  const content = <div className="audit-detail-content" data-no-translate>
    <div className="audit-toolbar">
      <div className="audit-toolbar-left">
        <button type="button" className="button" onClick={reloadResults}><RotateCw size={15} />{t('reload')}</button>
        <button type="button" className="button" onClick={exportResults}><Download size={15} />{t('export')}</button>
        {mayOpenLog && <button type="button" className="button audit-history-button" onClick={onOpenLog}><History size={16} />{t('log')}</button>}
      </div>
      <div className="audit-toolbar-right">
        <button type="button" className="button" onClick={() => onCommand({ type: 'reaudit' })}>{t('reaudit')}</button>
      </div>
    </div>
    <div className="audit-table-wrap audit-detail-grid">
      <table className="audit-table">
        <thead><tr>{headers.map(key => <th scope="col" key={key}>{t(key)}</th>)}</tr></thead>
        <tbody>{auditAssets.map(asset => {
          const actual = selectedValues(asset.id)
          return <tr key={asset.id}>
            <td><button type="button" className="audit-log-text-button code" onClick={() => selectAsset(asset)}>{asset.code}</button></td>
            <td>{asset.name}</td><td>{asset.quantity}</td><td>{actual.checked ? actual.quantity : '—'}</td>
            <td>{actual.location?.name ?? '—'}</td>
            <td><span className={`audit-status-pill ${actual.checked ? 'done' : 'pending'}`}>{t(actual.checked ? 'counted' : 'uncounted')}</span></td>
          </tr>
        })}</tbody>
      </table>
    </div>
    {editor}
  </div>
  return <section className="audit-page audit-detail-page" data-no-translate>
    <header className="audit-log-heading">
      <button type="button" className="button audit-log-back" onClick={onClose}><ArrowLeft size={17} />{t('back')}</button>
      <div><h1>{t('session')}</h1><p>{record.purpose}</p></div>
    </header>
    <div className="audit-tabs"><span className="audit-tab active">{t('cancelled')}</span></div>
    <div className="audit-card">{content}</div>
  </section>
}
