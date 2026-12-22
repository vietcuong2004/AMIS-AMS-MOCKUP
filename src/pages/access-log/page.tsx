import { useEffect, useMemo, useState } from 'react'
import {
  ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Download, RotateCw, Search, X,
} from 'lucide-react'
import {
  ACCESS_LOG_ACTION_OPTIONS,
  initialAccessLogs,
  type AccessLogAssetChange,
  type AccessLogEntry,
} from './access-log-data'
import './access-log.css'

type DescLine =
  | { kind: 'asset'; label: string }
  | { kind: 'change'; field: string; oldValue: string; newValue: string }

function flattenAssetChanges(assetChanges: AccessLogAssetChange[]): DescLine[] {
  const lines: DescLine[] = []
  for (const item of assetChanges) {
    lines.push({ kind: 'asset', label: `${item.assetName} [${item.assetCode}]:` })
    for (const ch of item.changes) {
      lines.push({ kind: 'change', field: ch.field, oldValue: ch.oldValue, newValue: ch.newValue })
    }
  }
  return lines
}

function renderLines(lines: DescLine[]) {
  return lines.map((line, index) => {
    if (line.kind === 'asset') {
      return (
        <div key={index} className="al-desc-asset">
          {line.label}
        </div>
      )
    }
    return (
      <div key={index} className="al-desc-change">
        <span>{line.field}: </span>
        <span className="al-val-old">{line.oldValue}</span>
        <span> → </span>
        <span className="al-val-new">{line.newValue}</span>
      </div>
    )
  })
}

function buildDescriptionPreview(row: AccessLogEntry): string {
  if (row.assetChanges?.length) {
    return row.assetChanges
      .map(item =>
        `${item.assetName} [${item.assetCode}]: ` +
        item.changes.map(c => `${c.field}: ${c.oldValue} → ${c.newValue}`).join('; '),
      )
      .join('\n')
  }
  return row.plainDescription ?? '-'
}

export function AccessLogPage() {
  const [timeFilter, setTimeFilter] = useState('all')
  const [userFilter, setUserFilter] = useState('all')
  const [actionFilter, setActionFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [pageSize, setPageSize] = useState(20)
  const [pageIndex, setPageIndex] = useState(1)
  const [selectedLog, setSelectedLog] = useState<AccessLogEntry | null>(null)
  const [toast, setToast] = useState('')

  useEffect(() => {
    if (!selectedLog) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setSelectedLog(null)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [selectedLog])

  const userOptions = useMemo(
    () => [...new Set(initialAccessLogs.map(item => item.user))],
    [],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return initialAccessLogs.filter(row => {
      if (timeFilter === '18-12' && !row.time.startsWith('18/12/2026')) return false
      if (timeFilter === '16-12' && !row.time.startsWith('16/12/2026')) return false
      if (userFilter !== 'all' && row.user !== userFilter) return false
      if (actionFilter !== 'all' && row.actionFilterKey !== actionFilter) return false
      if (!q) return true
      return (
        row.user.toLowerCase().includes(q) ||
        row.action.toLowerCase().includes(q) ||
        row.reference.toLowerCase().includes(q) ||
        row.ip.toLowerCase().includes(q)
      )
    })
  }, [timeFilter, userFilter, actionFilter, query])

  const totalCount = filtered.length
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))
  const safePage = Math.min(pageIndex, totalPages)
  const pageRows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)
  const rangeStart = totalCount === 0 ? 0 : (safePage - 1) * pageSize + 1
  const rangeEnd = Math.min(totalCount, safePage * pageSize)

  const fullLines = selectedLog?.assetChanges ? flattenAssetChanges(selectedLog.assetChanges) : []
  const visibleLines = fullLines.slice(0, 5)
  const hasMoreLines = fullLines.length > 5
  const fullTooltipText = fullLines
    .map(l => (l.kind === 'asset' ? l.label : `    ${l.field}: ${l.oldValue} → ${l.newValue}`))
    .join('\n')

  return (
    <section className="access-log-page" aria-label="Nhật ký truy cập">
      <div className="access-log-head">
        <h1>Nhật ký truy cập</h1>
      </div>

      <div className="access-log-card">
        <div className="access-log-toolbar">
          <div className="access-log-filters">
            <div className="access-log-search">
              <Search size={15} />
              <input
                type="text"
                value={query}
                onChange={e => { setQuery(e.target.value); setPageIndex(1) }}
                placeholder="Tìm kiếm nhật ký truy cập"
                aria-label="Tìm kiếm nhật ký truy cập"
              />
            </div>

            <select
              className="access-log-select"
              value={timeFilter}
              onChange={e => { setTimeFilter(e.target.value); setPageIndex(1) }}
              aria-label="Thời gian"
            >
              <option value="all">Tất cả thời gian</option>
              <option value="18-12">18/12/2026</option>
              <option value="16-12">16/12/2026</option>
            </select>

            <select
              className="access-log-select"
              value={userFilter}
              onChange={e => { setUserFilter(e.target.value); setPageIndex(1) }}
              aria-label="Người dùng"
            >
              <option value="all">Tất cả người dùng</option>
              {userOptions.map(user => (
                <option key={user} value={user}>{user}</option>
              ))}
            </select>

            <select
              className="access-log-select"
              value={actionFilter}
              onChange={e => { setActionFilter(e.target.value); setPageIndex(1) }}
              aria-label="Hành động"
            >
              <option value="all">Tất cả hành động</option>
              {ACCESS_LOG_ACTION_OPTIONS.map(action => (
                <option key={action} value={action}>{action}</option>
              ))}
            </select>
          </div>

          <div className="access-log-toolbar-right">
            <button
              type="button"
              className="tool-square-btn"
              title="Tải lại"
              aria-label="Tải lại"
              onClick={() => setToast('Đã nạp lại nhật ký truy cập.')}
            >
              <RotateCw size={15} />
            </button>
            <button
              type="button"
              className="tool-square-btn"
              title="Xuất khẩu"
              aria-label="Xuất khẩu"
              onClick={() => setToast(`Đã xuất ${filtered.length} bản ghi nhật ký truy cập.`)}
            >
              <Download size={15} />
            </button>
          </div>
        </div>

        <div className="access-log-table-wrap">
          <table className="access-log-table">
            <thead>
              <tr>
                <th>Người dùng</th>
                <th className="center">Ngày giờ</th>
                <th>Hành động</th>
                <th>Tham chiếu</th>
                <th>Mô tả</th>
                <th>Địa chỉ IP</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="access-log-empty">
                    Không tìm thấy bản ghi nhật ký phù hợp.
                  </td>
                </tr>
              ) : (
                pageRows.map(row => {
                  const preview = buildDescriptionPreview(row)
                  return (
                    <tr
                      key={row.id}
                      className={selectedLog?.id === row.id ? 'selected' : undefined}
                      onClick={() => setSelectedLog(row)}
                    >
                      <td>{row.user}</td>
                      <td className="center">{row.time}</td>
                      <td>{row.action}</td>
                      <td>{row.reference}</td>
                      <td className="access-log-desc-cell" title={preview}>
                        <div className="access-log-desc-preview">{preview}</div>
                      </td>
                      <td>{row.ip}</td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        <footer className="access-log-footer">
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

      {selectedLog && (
        <div
          className="al-detail-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Chi tiết hành động"
          onClick={e => {
            if (e.target === e.currentTarget) setSelectedLog(null)
          }}
        >
          <div className="al-detail-dialog">
            <header className="al-detail-head">
              <h2>Chi tiết hành động</h2>
              <button
                type="button"
                className="icon-button"
                onClick={() => setSelectedLog(null)}
                aria-label="Đóng"
              >
                <X size={18} />
              </button>
            </header>

            <div className="al-detail-meta">
              <div className="al-detail-label">Người dùng:</div>
              <div className="al-detail-value">{selectedLog.user}</div>

              <div className="al-detail-label">Hành động:</div>
              <div className="al-detail-value">{selectedLog.action}</div>

              <div className="al-detail-label">Thời gian:</div>
              <div className="al-detail-value">{selectedLog.time}</div>

              <div className="al-detail-label">Tham chiếu:</div>
              <div className="al-detail-value">{selectedLog.reference}</div>

              <div className="al-detail-label">Địa chỉ IP:</div>
              <div className="al-detail-value">{selectedLog.ip}</div>
            </div>

            <div className="al-detail-desc-section">
              <div className="al-detail-desc-title">Mô tả</div>
              <div className="al-desc-box">
                {selectedLog.assetChanges ? (
                  <>
                    {renderLines(visibleLines)}
                    {hasMoreLines && (
                      <div className="al-desc-more-wrap" tabIndex={0} title={fullTooltipText}>
                        <span className="al-desc-more">...</span>
                        <div className="al-desc-tooltip" role="tooltip">
                          {renderLines(fullLines)}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div>{selectedLog.plainDescription}</div>
                )}
              </div>
            </div>

            <footer className="al-detail-foot">
              <button type="button" className="al-close-primary" onClick={() => setSelectedLog(null)}>
                Đóng
              </button>
            </footer>
          </div>
        </div>
      )}

      {toast && (
        <div className="toast" role="status">
          {toast}
          <button type="button" onClick={() => setToast('')} aria-label="Đóng thông báo">
            <X size={16} />
          </button>
        </div>
      )}
    </section>
  )
}
