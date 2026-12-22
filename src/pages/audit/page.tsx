import { useMemo, useState } from 'react'
import {
  ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Download, Eye, Filter, History,
  Plus, RotateCw, Search, Settings, Trash2, X,
} from 'lucide-react'
import { initialAuditRecords, type AuditRecord, type AuditStatus } from './audit-data'
import { CustomizeInterfaceDrawer } from '../../components/CustomizeInterfaceDrawer'
import { AuditDetails } from './AuditDetails'
import { AuditPreparation } from './AuditPreparation'
import { OperationLog } from './OperationLog'
import { ScheduleAuditDialog } from './ScheduleAuditDialog'
import { useAuditCopy } from './audit-copy'
import { applyAuditCommand, operators, seedSession, type AuditCommand, type AuditRole, type AuditSession } from './operation-log-data'
import './audit.css'

type AuditTab = 'detail' | 'quantity' | 'summary'

export function AuditPage({ organization, logId, onOpenLog, onCloseLog }: {
  organization: string
  logId: string | null
  onOpenLog: (id: string) => void
  onCloseLog: () => void
}) {
  const t = useAuditCopy()
  const [records, setRecords] = useState<AuditRecord[]>(initialAuditRecords)
  const [sessions, setSessions] = useState<Record<string, AuditSession>>(() =>
    Object.fromEntries(initialAuditRecords.map(record => [record.id, seedSession(record)])))
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [role, setRole] = useState<AuditRole>('admin')
  const [activeTab, setActiveTab] = useState<AuditTab>('detail')
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | AuditStatus>('all')
  const [pageSize, setPageSize] = useState(20)
  const [pageIndex, setPageIndex] = useState(1)
  const [layoutOpen, setLayoutOpen] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [toast, setToast] = useState('')
  const selected = records.find(row => row.id === selectedId)
  const logRecord = records.find(row => row.id === logId)
  const showList = !logId && selected?.status !== 'Đã hủy'

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return records.filter(row => {
      if ((row.schedule?.kind === 'quantity') !== (activeTab === 'quantity')) return false
      if (statusFilter !== 'all' && row.status !== statusFilter) return false
      if (!q) return true
      return (
        row.purpose.toLowerCase().includes(q) ||
        row.unit.toLowerCase().includes(q) ||
        row.assetGroup.toLowerCase().includes(q) ||
        row.assetType.toLowerCase().includes(q)
      )
    })
  }, [activeTab, records, query, statusFilter])

  const totalCount = filtered.length
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))
  const safePage = Math.min(pageIndex, totalPages)
  const pageRows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)
  const rangeStart = totalCount === 0 ? 0 : (safePage - 1) * pageSize + 1
  const rangeEnd = Math.min(totalCount, safePage * pageSize)

  function handleCreate(record: AuditRecord) {
    setRecords(current => [record, ...current])
    setActiveTab(record.schedule?.kind ?? 'detail')
    setQuery('')
    setStatusFilter('all')
    setPageIndex(1)
    setCreateOpen(false)
    setSelectedId(record.id)
  }

  function handleDelete(row: AuditRecord) {
    setRecords(curr => curr.filter(item => item.id !== row.id))
    setToast(`Đã xóa lịch kiểm kê "${row.purpose}".`)
  }

  function handleAuditAction(record: AuditRecord, command: AuditCommand) {
    const next = applyAuditCommand(record, sessions[record.id] ?? seedSession(record), role, command)
    setSessions(current => ({ ...current, [record.id]: next.session }))
    replaceRecord(next.record)
  }

  function replaceRecord(record: AuditRecord) {
    setRecords(current => current.map(row => row.id === record.id ? record : row))
  }

  return <>
    {logId && <OperationLog key={`log-${logId}`} record={logRecord} entries={sessions[logId]?.entries ?? []} role={role} onBack={onCloseLog} />}
    {selected?.status === 'Chưa kiểm kê'
      ? !logId && <AuditPreparation key={selected.id} record={selected} onClose={() => setSelectedId(null)}
        onUpdate={replaceRecord} onStart={notifyEmployees => replaceRecord({
          ...selected,
          status: 'Đang kiểm kê',
          schedule: selected.schedule && { ...selected.schedule, notifyEmployees: notifyEmployees ?? selected.schedule.notifyEmployees },
        })} />
      : selected && <AuditDetails key={`detail-${selected.id}`} record={selected} visible={!logId} results={sessions[selected.id]?.results ?? {}}
        role={role} onClose={() => setSelectedId(null)} onOpenLog={() => onOpenLog(selected.id)}
        onUpdate={replaceRecord} onCommand={command => handleAuditAction(selected, command)} />}
    {showList && (
    <section className="audit-page" aria-label="Kiểm kê">
      <div className="audit-head">
        <h1>Kiểm kê</h1>
        <button type="button" className="audit-add-btn" onClick={() => setCreateOpen(true)}>
          <Plus size={16} />
          <span>Lập lịch kiểm kê</span>
        </button>
      </div>

      <div className="audit-tabs" role="tablist" aria-label="Phân loại kiểm kê">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'detail'}
          className={'audit-tab' + (activeTab === 'detail' ? ' active' : '')}
          onClick={() => setActiveTab('detail')}
        >
          Kiểm kê chi tiết
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'quantity'}
          className={'audit-tab' + (activeTab === 'quantity' ? ' active' : '')}
          onClick={() => setActiveTab('quantity')}
        >
          Kiểm kê số lượng
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'summary'}
          className={'audit-tab' + (activeTab === 'summary' ? ' active' : '')}
          onClick={() => setActiveTab('summary')}
        >
          Tổng hợp kiểm kê chi tiết
        </button>
      </div>

      <div className="audit-card">
        <div className="audit-toolbar">
          <div className="audit-toolbar-left">
            <div className="audit-search">
              <Search size={15} />
              <input
                type="text"
                value={query}
                onChange={e => { setQuery(e.target.value); setPageIndex(1) }}
                placeholder="Tìm kiếm nội dung kiểm kê"
                aria-label="Tìm kiếm nội dung kiểm kê"
              />
            </div>

            <select
              className="audit-status-filter"
              value={statusFilter}
              onChange={e => { setStatusFilter(e.target.value as 'all' | AuditStatus); setPageIndex(1) }}
              aria-label="Lọc trạng thái kiểm kê"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="Chưa kiểm kê">Chưa kiểm kê</option>
              <option value="Đang kiểm kê">Đang kiểm kê</option>
              <option value="Đã kiểm kê">Đã kiểm kê</option>
              <option value="Đã hủy" data-no-translate>{t('cancelled')}</option>
            </select>
            <label className="audit-role-picker" data-no-translate>{t('role')}
              <select className="audit-status-filter" value={role} onChange={event => setRole(event.target.value as AuditRole)}>
                {(Object.keys(operators) as AuditRole[]).map(value => <option key={value} value={value}>{t(value)}</option>)}
              </select>
            </label>
          </div>

          <div className="audit-toolbar-right">
            <button
              type="button"
              className="tool-square-btn"
              title="Tải lại"
              aria-label="Tải lại"
              onClick={() => setToast('Đã nạp lại danh sách kiểm kê.')}
            >
              <RotateCw size={15} />
            </button>
            <button
              type="button"
              className={'tool-square-btn' + (statusFilter !== 'all' ? ' active' : '')}
              title="Bộ lọc"
              aria-label="Bộ lọc"
              onClick={() => {
                setStatusFilter(curr => (curr === 'all' ? 'Đã kiểm kê' : 'all'))
                setPageIndex(1)
              }}
            >
              <Filter size={15} />
            </button>
            <button
              type="button"
              className="tool-square-btn"
              title="Xuất khẩu"
              aria-label="Xuất khẩu"
              onClick={() => setToast(`Đã xuất ${filtered.length} lịch kiểm kê.`)}
            >
              <Download size={15} />
            </button>
            <button
              type="button"
              className={'tool-square-btn' + (layoutOpen ? ' active' : '')}
              title="Thiết lập"
              aria-label="Thiết lập"
              onClick={() => setLayoutOpen(true)}
            >
              <Settings size={15} />
            </button>
          </div>
        </div>

        <div className="audit-table-wrap">
          <table className="audit-table">
            <thead>
              <tr>
                <th>Ngày tạo lịch</th>
                <th>Mục đích</th>
                <th>Đến ngày</th>
                <th>Đơn vị kiểm kê</th>
                <th>Vị trí tài sản</th>
                <th>Nhóm tài sản</th>
                <th>Loại tài sản</th>
                <th>Phân loại tài sản</th>
                <th>Trạng thái</th>
                <th>Tiến độ</th>
                {activeTab !== 'quantity' && <th>Trạng thái đồng bộ sang AMIS Kế toán</th>}
                <th aria-label="Thao tác" />
              </tr>
            </thead>
            <tbody>
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={activeTab === 'quantity' ? 11 : 12} className="audit-empty">
                    {activeTab === 'quantity' && !query && statusFilter === 'all' ? 'Chưa có dữ liệu kiểm kê số lượng.' : 'Không tìm thấy lịch kiểm kê phù hợp.'}
                  </td>
                </tr>
              ) : (
                pageRows.map(row => (
                  <tr key={row.id}>
                    <td>{row.createdDate}</td>
                    <td className="audit-purpose-cell" title={row.purpose}>
                      <button type="button" className="audit-log-text-button audit-purpose-link" onClick={() => setSelectedId(row.id)}>
                        {row.purpose}
                      </button>
                    </td>
                    <td>{row.toDate}</td>
                    <td className="audit-unit-cell" title={row.unit}>{row.unit}</td>
                    <td>{row.location}</td>
                    <td>{row.assetGroup}</td>
                    <td>{row.assetType}</td>
                    <td>{row.assetClassification ?? 'Tất cả'}</td>
                    <td>
                      <span
                        className={
                          'audit-status-pill ' +
                          (row.status === 'Đã kiểm kê'
                            ? 'done'
                            : row.status === 'Đang kiểm kê'
                            ? 'doing'
                            : 'pending')
                        }
                      >
                        {row.status}
                      </span>
                    </td>
                    <td>
                      <div className="audit-progress-cell">
                        <div className="audit-progress-track" aria-hidden="true">
                          <div className="audit-progress-fill" style={{ width: `${row.progress}%` }} />
                        </div>
                        <span>({row.progress}%)</span>
                      </div>
                    </td>
                    {activeTab !== 'quantity' && (
                      <td>
                        {row.syncStatus === 'Đồng bộ lỗi' ? (
                          <span className="audit-sync-error">{row.syncStatus}</span>
                        ) : (
                          row.syncStatus
                        )}
                      </td>
                    )}
                    <td>
                      <div className="audit-row-actions">
                        <button
                          type="button"
                          className="audit-row-btn"
                          title="Xem chi tiết"
                          aria-label={`Xem chi tiết ${row.purpose}`}
                          onClick={() => setSelectedId(row.id)}
                        >
                          <Eye size={15} />
                        </button>
                        {activeTab === 'summary' && role !== 'member' && <button type="button" className="audit-row-btn audit-history-button"
                          title={t('log')} aria-label={t('log')} data-no-translate onClick={() => onOpenLog(row.id)}>
                          <History size={15} />
                        </button>}
                        {activeTab !== 'summary' && <button
                          type="button"
                          className="audit-row-btn danger"
                          title="Xóa"
                          aria-label={`Xóa ${row.purpose}`}
                          onClick={() => handleDelete(row)}
                        >
                          <Trash2 size={15} />
                        </button>}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <footer className="audit-footer">
          <div>
            <span>Tổng số:</span>
            <strong>{totalCount}</strong>
          </div>

          <div className="pagination-controls">
            <label className="page-size-select">
              <span>Số dòng/trang</span>
              <select
                value={pageSize}
                onChange={e => { setPageSize(Number(e.target.value)); setPageIndex(1) }}
                aria-label="Số dòng trên trang"
              >
                <option value={20}>20</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </label>
            <span className="page-range">{rangeStart} - {rangeEnd}</span>
            <div className="page-nav-btns">
              <button type="button" className="page-nav-btn" disabled={safePage <= 1} onClick={() => setPageIndex(1)} aria-label="Trang đầu">
                <ChevronsLeft size={16} />
              </button>
              <button type="button" className="page-nav-btn" disabled={safePage <= 1} onClick={() => setPageIndex(p => Math.max(1, p - 1))} aria-label="Trang trước">
                <ChevronLeft size={16} />
              </button>
              <button type="button" className="page-nav-btn" disabled={safePage >= totalPages} onClick={() => setPageIndex(p => Math.min(totalPages, p + 1))} aria-label="Trang sau">
                <ChevronRight size={16} />
              </button>
              <button type="button" className="page-nav-btn" disabled={safePage >= totalPages} onClick={() => setPageIndex(totalPages)} aria-label="Trang cuối">
                <ChevronsRight size={16} />
              </button>
            </div>
          </div>
        </footer>
      </div>

      <CustomizeInterfaceDrawer open={layoutOpen} onClose={() => setLayoutOpen(false)} onSaved={setToast} />

      {createOpen && <ScheduleAuditDialog organization={organization} initialKind={activeTab === 'quantity' ? 'quantity' : 'detail'}
        onClose={() => setCreateOpen(false)} onSchedule={handleCreate} />}

      {toast && (
        <div className="toast" role="status">
          {toast}
          <button type="button" onClick={() => setToast('')} aria-label="Đóng thông báo">
            <X size={16} />
          </button>
        </div>
      )}
    </section>
    )}
  </>
}
