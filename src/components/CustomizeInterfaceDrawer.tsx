import { useEffect, useMemo, useState } from 'react'
import { Check, GripVertical, Minus, Search, X } from 'lucide-react'
import { useI18n } from '../i18n/I18nContext'
import './customize-interface-drawer.css'

export interface InterfaceColumnConfig {
  key: string
  label: string
  width: number
  visible: boolean
  pinned: boolean
}

const STORAGE_KEY = 'amis-ams-interface-columns:v1'

const DEFAULT_COLUMNS: InterfaceColumnConfig[] = [
  { key: 'image', label: 'Hình ảnh', width: 80, visible: false, pinned: true },
  { key: 'code', label: 'Mã tài sản', width: 150, visible: true, pinned: true },
  { key: 'name', label: 'Tên tài sản', width: 300, visible: true, pinned: true },
  { key: 'typeCode', label: 'Mã loại tài sản', width: 150, visible: false, pinned: false },
  { key: 'typeName', label: 'Loại tài sản', width: 180, visible: true, pinned: false },
  { key: 'assetClassification', label: 'Phân loại tài sản', width: 150, visible: true, pinned: false },
  { key: 'groupName', label: 'Nhóm tài sản', width: 300, visible: false, pinned: false },
  { key: 'assetSet', label: 'Bộ tài sản', width: 180, visible: false, pinned: false },
  { key: 'quantity', label: 'Số lượng', width: 100, visible: true, pinned: false },
  { key: 'uom', label: 'Đơn vị tính', width: 80, visible: false, pinned: false },
  { key: 'unitPrice', label: 'Đơn giá', width: 125, visible: false, pinned: false },
  { key: 'value', label: 'Giá trị', width: 125, visible: true, pinned: false },
  { key: 'status', label: 'Tình trạng', width: 150, visible: true, pinned: false },
  { key: 'manager', label: 'Người quản lý', width: 160, visible: true, pinned: false },
  { key: 'unit', label: 'Đơn vị quản lý', width: 220, visible: true, pinned: false },
  { key: 'location', label: 'Vị trí tài sản', width: 160, visible: true, pinned: false },
  { key: 'purchaseDate', label: 'Ngày mua', width: 130, visible: true, pinned: false },
]

function loadSavedColumns(): InterfaceColumnConfig[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_COLUMNS.map(c => ({ ...c }))
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed) && parsed.length > 0) {
      const hasClassification = parsed.some((item: InterfaceColumnConfig) => item.key === 'assetClassification')
      if (!hasClassification) {
        const next = [...parsed]
        const typeIdx = next.findIndex((item: InterfaceColumnConfig) => item.key === 'typeName')
        const entry: InterfaceColumnConfig = { key: 'assetClassification', label: 'Phân loại tài sản', width: 150, visible: true, pinned: false }
        next.splice(typeIdx >= 0 ? typeIdx + 1 : next.length, 0, entry)
        return next
      }
      return parsed
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_COLUMNS.map(c => ({ ...c }))
}

interface CustomizeInterfaceDrawerProps {
  open: boolean
  onClose: () => void
  onSaved?: (message: string) => void
}

export function CustomizeInterfaceDrawer({ open, onClose, onSaved }: CustomizeInterfaceDrawerProps) {
  const { syncHeaderLanguage } = useI18n()
  const [columns, setColumns] = useState<InterfaceColumnConfig[]>(loadSavedColumns)
  const [search, setSearch] = useState('')
  const [generalOpen, setGeneralOpen] = useState(true)
  const [customOpen, setCustomOpen] = useState(false)
  const [activeKey, setActiveKey] = useState<string>('typeCode')
  const [dragKey, setDragKey] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    setColumns(loadSavedColumns())
    setSearch('')
  }, [open])

  useEffect(() => {
    if (!open) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  const filteredColumns = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return columns
    return columns.filter(col => col.label.toLowerCase().includes(q))
  }, [columns, search])

  const allFilteredChecked = filteredColumns.length > 0 && filteredColumns.every(c => c.visible)
  const someFilteredChecked = filteredColumns.some(c => c.visible) && !allFilteredChecked

  if (!open) return null

  function toggleAllFiltered() {
    const nextVisible = !allFilteredChecked
    const filteredSet = new Set(filteredColumns.map(c => c.key))
    setColumns(curr => curr.map(c => (filteredSet.has(c.key) ? { ...c, visible: nextVisible } : c)))
  }

  function toggleVisible(key: string) {
    setColumns(curr => curr.map(c => (c.key === key ? { ...c, visible: !c.visible } : c)))
  }

  function togglePinned(key: string) {
    setColumns(curr => curr.map(c => (c.key === key ? { ...c, pinned: !c.pinned } : c)))
  }

  function changeWidth(key: string, val: string) {
    const parsed = Number(val)
    if (Number.isNaN(parsed)) return
    setColumns(curr => curr.map(c => (c.key === key ? { ...c, width: Math.max(40, Math.min(800, parsed)) } : c)))
  }

  function handleDrop(targetKey: string) {
    if (!dragKey || dragKey === targetKey) {
      setDragKey(null)
      return
    }
    setColumns(curr => {
      const fromIdx = curr.findIndex(c => c.key === dragKey)
      const toIdx = curr.findIndex(c => c.key === targetKey)
      if (fromIdx < 0 || toIdx < 0) return curr
      const copy = [...curr]
      const [moved] = copy.splice(fromIdx, 1)
      copy.splice(toIdx, 0, moved)
      return copy
    })
    setDragKey(null)
  }

  function handleResetDefault() {
    setColumns(DEFAULT_COLUMNS.map(c => ({ ...c })))
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore storage errors
    }
    syncHeaderLanguage()
  }

  function handleSave() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(columns))
    } catch {
      // ignore storage errors
    }
    onClose()
    onSaved?.('Đã lưu thiết lập tùy chỉnh giao diện.')
  }

  return (
    <div
      className="cid-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Tùy chỉnh giao diện"
      onClick={e => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <aside className="cid-drawer">
        <header className="cid-head">
          <h2>Tùy chỉnh giao diện</h2>
          <button type="button" className="cid-close-btn" onClick={onClose} aria-label="Đóng">
            <X size={18} />
          </button>
        </header>

        <div className="cid-body">
          <section>
            <button
              type="button"
              className={'cid-section-toggle' + (generalOpen ? ' open' : '')}
              aria-expanded={generalOpen}
              onClick={() => setGeneralOpen(o => !o)}
            >
              <span className="cid-caret" aria-hidden="true">{generalOpen ? '▼' : '▶'}</span>
              <span>Thông tin hiển thị chung</span>
            </button>

            {generalOpen && (
              <div>
                <div className="cid-search-box">
                  <Search size={15} />
                  <input
                    type="text"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Nhập tên cột để tìm kiếm"
                    aria-label="Nhập tên cột để tìm kiếm"
                  />
                </div>

                <div className="cid-table-wrap">
                  <table className="cid-table">
                    <thead data-translate-thead="true">
                      <tr>
                        <th style={{ width: 28 }} aria-label="Sắp xếp" />
                        <th className="center" style={{ width: 34 }}>
                          <button
                            type="button"
                            className={
                              'cid-checkbox' +
                              (allFilteredChecked ? ' checked' : someFilteredChecked ? ' indeterminate' : '')
                            }
                            onClick={toggleAllFiltered}
                            aria-label="Chọn hoặc bỏ chọn tất cả cột"
                          >
                            {allFilteredChecked ? <Check size={12} strokeWidth={3} /> : someFilteredChecked ? <Minus size={12} strokeWidth={3} /> : null}
                          </button>
                        </th>
                        <th>Tên cột</th>
                        <th className="num">Độ rộng</th>
                        <th className="center">Cố định cột</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredColumns.map(col => (
                        <tr
                          key={col.key}
                          draggable
                          onDragStart={() => setDragKey(col.key)}
                          onDragOver={e => e.preventDefault()}
                          onDrop={() => handleDrop(col.key)}
                          onDragEnd={() => setDragKey(null)}
                          onClick={() => setActiveKey(col.key)}
                          className={activeKey === col.key ? 'selected' : undefined}
                        >
                          <td className="cid-drag-cell" title="Kéo để sắp xếp thứ tự cột">
                            <GripVertical size={15} />
                          </td>
                          <td className="cid-check-cell">
                            <button
                              type="button"
                              className={'cid-checkbox' + (col.visible ? ' checked' : '')}
                              aria-pressed={col.visible}
                              aria-label={`Hiển thị cột ${col.label}`}
                              onClick={e => {
                                e.stopPropagation()
                                toggleVisible(col.key)
                              }}
                            >
                              {col.visible && <Check size={12} strokeWidth={3} />}
                            </button>
                          </td>
                          <td>{col.label}</td>
                          <td style={{ textAlign: 'right' }}>
                            <input
                              type="number"
                              className="cid-width-input"
                              value={col.width}
                              min={40}
                              max={800}
                              aria-label={`Độ rộng cột ${col.label}`}
                              onClick={e => e.stopPropagation()}
                              onChange={e => changeWidth(col.key, e.target.value)}
                            />
                          </td>
                          <td className="center">
                            <button
                              type="button"
                              className={'cid-checkbox' + (col.pinned ? ' checked' : '')}
                              aria-pressed={col.pinned}
                              aria-label={`Cố định cột ${col.label}`}
                              onClick={e => {
                                e.stopPropagation()
                                togglePinned(col.key)
                              }}
                            >
                              {col.pinned && <Check size={12} strokeWidth={3} />}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>

          <section>
            <button
              type="button"
              className={'cid-section-toggle' + (customOpen ? ' open' : '')}
              aria-expanded={customOpen}
              onClick={() => setCustomOpen(o => !o)}
            >
              <span className="cid-caret" aria-hidden="true">{customOpen ? '▼' : '▶'}</span>
              <span>Thông tin tùy chỉnh</span>
            </button>

            {customOpen && (
              <div className="cid-custom-empty">
                Chưa có trường thông tin tùy chỉnh nào được cấu hình cho màn hình này.
              </div>
            )}
          </section>
        </div>

        <footer className="cid-foot">
          <button type="button" className="cid-btn" onClick={onClose}>Hủy</button>
          <div className="cid-foot-right">
            <button type="button" className="cid-btn" onClick={handleResetDefault}>Lấy mẫu ngầm định</button>
            <button type="button" className="cid-btn primary" onClick={handleSave}>Lưu</button>
          </div>
        </footer>
      </aside>
    </div>
  )
}
