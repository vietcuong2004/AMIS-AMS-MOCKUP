import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import {
  ChevronDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight,
  Copy, Download, Filter, Pencil, Plus, RotateCw, Search, Settings, Trash2, Upload, X,
} from 'lucide-react'
import './location-dictionary.css'

export type LocationStatus = 'Đang theo dõi' | 'Ngừng theo dõi'

export interface LocationItem {
  id: string
  name: string
  code: string
  manageAsset: boolean
  manageSupply: boolean
  parentId: string | null
  parentLabel?: string
  managementUnit: string
  status: LocationStatus
  note?: string
}

type ColumnKey = 'name' | 'code' | 'manage' | 'parent' | 'managementUnit' | 'status'

const allColumns: { key: ColumnKey, label: string }[] = [
  { key: 'name', label: 'Tên vị trí' },
  { key: 'code', label: 'Mã vị trí' },
  { key: 'manage', label: 'Quản lý' },
  { key: 'parent', label: 'Thuộc' },
  { key: 'managementUnit', label: 'Đơn vị quản lý' },
  { key: 'status', label: 'Trạng thái' },
]

const defaultVisibleCols: Record<ColumnKey, boolean> = {
  name: true,
  code: true,
  manage: true,
  parent: true,
  managementUnit: true,
  status: true,
}

const unitOptions = [
  'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)',
  'Văn phòng Test Đồng bộ',
  'ĐƠN VỊ PDMANH 1 2 3 4 5 6 7',
  'CÔNG TY CỔ PHẦN GAS PHÚ THỌ',
  'Đơn vị cung cấp trâu gác bếp',
] as const

const initialLocations: LocationItem[] = [
  { id: 'loc-1', name: '1', code: '1', manageAsset: false, manageSupply: false, parentId: null, managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', status: 'Ngừng theo dõi' },
  { id: 'loc-2', name: 'AN NAM', code: 'AN', manageAsset: true, manageSupply: false, parentId: null, parentLabel: 'An Long', managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', status: 'Đang theo dõi' },
  { id: 'loc-2-1', name: 'Tầng 1 - AN NAM', code: 'AN-T1', manageAsset: true, manageSupply: false, parentId: 'loc-2', managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', status: 'Đang theo dõi' },
  { id: 'loc-2-2', name: 'Phòng họp AN NAM', code: 'AN-PH', manageAsset: true, manageSupply: false, parentId: 'loc-2', managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', status: 'Đang theo dõi' },
  { id: 'loc-3', name: 'Miền Tây', code: 'MT', manageAsset: false, manageSupply: false, parentId: null, managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', status: 'Đang theo dõi' },
  { id: 'loc-3-1', name: 'Cần Thơ', code: 'MT-CT', manageAsset: true, manageSupply: true, parentId: 'loc-3', managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', status: 'Đang theo dõi' },
  { id: 'loc-4', name: 'Đài Bắc', code: 'DB', manageAsset: true, manageSupply: true, parentId: null, managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', status: 'Đang theo dõi' },
  { id: 'loc-5', name: 'Hà Nam', code: 'HN', manageAsset: true, manageSupply: true, parentId: null, managementUnit: 'Văn phòng Test Đồng bộ', status: 'Đang theo dõi' },
  { id: 'loc-6', name: 'Khu vực phía Bắc', code: 'S', manageAsset: false, manageSupply: false, parentId: null, managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', status: 'Đang theo dõi' },
  { id: 'loc-6-1', name: 'Chi nhánh Hà Nội', code: 'S-HN', manageAsset: true, manageSupply: true, parentId: 'loc-6', managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', status: 'Đang theo dõi' },
  { id: 'loc-7', name: 'Hưng Yên', code: 'HY', manageAsset: true, manageSupply: true, parentId: null, managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', status: 'Đang theo dõi' },
  { id: 'loc-8', name: 'Kho tổng công ty', code: 'KTCT', manageAsset: true, manageSupply: true, parentId: null, managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', status: 'Đang theo dõi' },
  { id: 'loc-9', name: 'Long An', code: 'LA', manageAsset: false, manageSupply: false, parentId: null, managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', status: 'Đang theo dõi' },
  { id: 'loc-10', name: 'sdfs', code: 'AN2', manageAsset: true, manageSupply: true, parentId: null, managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', status: 'Đang theo dõi' },
  { id: 'loc-11', name: 'Tầng 12', code: 'T12', manageAsset: true, manageSupply: true, parentId: null, managementUnit: 'ĐƠN VỊ PDMANH 1 2 3 4 5 6 7', status: 'Đang theo dõi' },
  { id: 'loc-12', name: 'tầng 3', code: 'T3', manageAsset: true, manageSupply: true, parentId: null, managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', status: 'Đang theo dõi' },
  { id: 'loc-13', name: 'Tầng 8', code: 'T8', manageAsset: true, manageSupply: true, parentId: null, managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', status: 'Đang theo dõi' },
  { id: 'loc-14', name: 'Tòa nhà E2', code: 'TNE', manageAsset: true, manageSupply: true, parentId: null, managementUnit: 'CÔNG TY CỔ PHẦN GAS PHÚ THỌ', status: 'Đang theo dõi' },
  { id: 'loc-15', name: 'Vị trí bếp lớn', code: 'VTBL', manageAsset: true, manageSupply: true, parentId: null, managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', status: 'Đang theo dõi' },
  { id: 'loc-15-1', name: 'Khu sơ chế', code: 'VTBL-SC', manageAsset: true, manageSupply: true, parentId: 'loc-15', managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', status: 'Đang theo dõi' },
  { id: 'loc-16', name: 'Vị trí mới', code: 'VTM', manageAsset: true, manageSupply: true, parentId: null, managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', status: 'Đang theo dõi' },
  { id: 'loc-17', name: 'Vị trí test kiểm kê', code: 'VTTKK', manageAsset: true, manageSupply: true, parentId: null, managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', status: 'Đang theo dõi' },
  { id: 'loc-18', name: 'Vị trí TS', code: 'VTT', manageAsset: true, manageSupply: true, parentId: null, managementUnit: 'CÔNG TY CỔ PHẦN GAS PHÚ THỌ', status: 'Đang theo dõi' },
  { id: 'loc-19', name: 'Vĩnh Phúc', code: 'VP', manageAsset: true, manageSupply: true, parentId: null, managementUnit: 'Đơn vị cung cấp trâu gác bếp', status: 'Đang theo dõi' },
]

function manageLabel(item: LocationItem) {
  if (item.manageAsset && item.manageSupply) return 'Tất cả'
  if (item.manageAsset) return 'Tài sản'
  if (item.manageSupply) return 'Vật tư'
  return ''
}

interface FormState {
  name: string
  code: string
  parentId: string
  manageAsset: boolean
  manageSupply: boolean
  managementUnit: string
  note: string
  inactive: boolean
}

const emptyForm: FormState = {
  name: '',
  code: '',
  parentId: '',
  manageAsset: true,
  manageSupply: true,
  managementUnit: unitOptions[0],
  note: '',
  inactive: false,
}

export function LocationDictionaryPage() {
  const [rows, setRows] = useState<LocationItem[]>(initialLocations)
  const [search, setSearch] = useState('')
  const [unitFilter, setUnitFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState<'all' | LocationStatus>('all')
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({})
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [pageSize, setPageSize] = useState(20)
  const [pageIndex, setPageIndex] = useState(1)
  const [visibleCols, setVisibleCols] = useState<Record<ColumnKey, boolean>>(defaultVisibleCols)

  const [addMenuOpen, setAddMenuOpen] = useState(false)
  const [filterOpen, setFilterOpen] = useState(false)
  const [colsOpen, setColsOpen] = useState(false)

  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [formError, setFormError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<LocationItem | null>(null)
  const [toast, setToast] = useState('')

  const addWrapRef = useRef<HTMLDivElement>(null)
  const toolbarRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 3200)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    function handleOutside(event: PointerEvent) {
      const target = event.target
      if (!(target instanceof Node)) return
      if (addMenuOpen && !addWrapRef.current?.contains(target)) setAddMenuOpen(false)
      if ((filterOpen || colsOpen) && !toolbarRef.current?.contains(target)) {
        setFilterOpen(false)
        setColsOpen(false)
      }
    }
    function handleEsc(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setAddMenuOpen(false)
      setFilterOpen(false)
      setColsOpen(false)
    }
    document.addEventListener('pointerdown', handleOutside)
    document.addEventListener('keydown', handleEsc)
    return () => {
      document.removeEventListener('pointerdown', handleOutside)
      document.removeEventListener('keydown', handleEsc)
    }
  }, [addMenuOpen, filterOpen, colsOpen])

  const byId = useMemo(() => new Map(rows.map(r => [r.id, r])), [rows])
  const childrenMap = useMemo(() => {
    const map = new Map<string, LocationItem[]>()
    for (const r of rows) {
      if (r.parentId) {
        const list = map.get(r.parentId) || []
        list.push(r)
        map.set(r.parentId, list)
      }
    }
    return map
  }, [rows])

  const allUnits = useMemo(
    () => Array.from(new Set([...unitOptions, ...rows.map(r => r.managementUnit)])),
    [rows],
  )

  const isFiltering = Boolean(search.trim()) || unitFilter !== 'all' || statusFilter !== 'all'

  // Build visible flat list respecting tree expansion when not filtering
  const displayRows = useMemo(() => {
    const q = search.trim().toLowerCase()
    const matches = (item: LocationItem) => {
      if (q && !item.name.toLowerCase().includes(q) && !item.code.toLowerCase().includes(q) && !item.managementUnit.toLowerCase().includes(q)) {
        return false
      }
      if (unitFilter !== 'all' && item.managementUnit !== unitFilter) return false
      if (statusFilter !== 'all' && item.status !== statusFilter) return false
      return true
    }

    if (isFiltering) {
      return rows.filter(matches).map(item => ({ item, depth: item.parentId ? 1 : 0, hasChildren: false }))
    }

    const result: { item: LocationItem, depth: number, hasChildren: boolean }[] = []
    function walk(parentId: string | null, depth: number) {
      const siblings = rows.filter(r => r.parentId === parentId)
      for (const item of siblings) {
        const kids = childrenMap.get(item.id) || []
        result.push({ item, depth, hasChildren: kids.length > 0 })
        if (kids.length > 0 && expandedIds[item.id]) {
          walk(item.id, depth + 1)
        }
      }
    }
    walk(null, 0)
    return result
  }, [rows, search, unitFilter, statusFilter, isFiltering, childrenMap, expandedIds])

  const totalPages = Math.max(1, Math.ceil(displayRows.length / pageSize))
  const safePage = Math.min(pageIndex, totalPages)
  const startIdx = (safePage - 1) * pageSize
  const pageRows = displayRows.slice(startIdx, startIdx + pageSize)
  const rangeStart = displayRows.length === 0 ? 0 : startIdx + 1
  const rangeEnd = Math.min(startIdx + pageSize, displayRows.length)

  const allPageSelected = pageRows.length > 0 && pageRows.every(r => selectedIds.includes(r.item.id))
  const shownCols = allColumns.filter(c => visibleCols[c.key])

  function toggleSelectAll() {
    if (allPageSelected) {
      setSelectedIds(curr => curr.filter(id => !pageRows.some(r => r.item.id === id)))
    } else {
      setSelectedIds(curr => Array.from(new Set([...curr, ...pageRows.map(r => r.item.id)])))
    }
  }

  function toggleRow(id: string) {
    setSelectedIds(curr => curr.includes(id) ? curr.filter(x => x !== id) : [...curr, id])
  }

  function openAdd() {
    setEditingId(null)
    setForm(emptyForm)
    setFormError('')
    setAddMenuOpen(false)
    setFormOpen(true)
  }

  function openEdit(item: LocationItem) {
    setEditingId(item.id)
    setForm({
      name: item.name,
      code: item.code,
      parentId: item.parentId || '',
      manageAsset: item.manageAsset,
      manageSupply: item.manageSupply,
      managementUnit: item.managementUnit,
      note: item.note || '',
      inactive: item.status === 'Ngừng theo dõi',
    })
    setFormError('')
    setFormOpen(true)
  }

  function duplicateItem(item: LocationItem) {
    const copy: LocationItem = {
      ...item,
      id: `loc-${Date.now()}`,
      name: `${item.name} (Bản sao)`,
      code: `${item.code}_COPY`,
    }
    setRows(curr => [copy, ...curr])
    setToast(`Đã nhân bản vị trí "${item.name}".`)
  }

  function handleSave(event: FormEvent, keepOpen = false) {
    event.preventDefault()
    const name = form.name.trim()
    const code = form.code.trim()
    if (!name) {
      setFormError('Tên vị trí không được để trống.')
      return
    }
    if (!code) {
      setFormError('Mã vị trí không được để trống.')
      return
    }
    if (!form.managementUnit.trim()) {
      setFormError('Đơn vị quản lý không được để trống.')
      return
    }
    const dup = rows.some(r => r.code.toLowerCase() === code.toLowerCase() && r.id !== editingId)
    if (dup) {
      setFormError(`Mã vị trí "${code}" đã tồn tại.`)
      return
    }

    if (editingId) {
      setRows(curr => curr.map(r => r.id === editingId ? {
        ...r,
        name,
        code,
        parentId: form.parentId || null,
        managementUnit: form.managementUnit,
        note: form.note.trim(),
        status: form.inactive ? 'Ngừng theo dõi' : 'Đang theo dõi',
      } : r))
      setToast(`Đã cập nhật vị trí "${name}".`)
      setFormOpen(false)
      return
    }

    const created: LocationItem = {
      id: `loc-${Date.now()}`,
      name,
      code,
      manageAsset: form.manageAsset,
      manageSupply: form.manageSupply,
      parentId: form.parentId || null,
      managementUnit: form.managementUnit,
      status: 'Đang theo dõi',
      note: form.note.trim(),
    }
    setRows(curr => [created, ...curr])
    if (created.parentId) {
      setExpandedIds(curr => ({ ...curr, [created.parentId as string]: true }))
    }
    setToast(`Đã thêm mới vị trí "${name}".`)
    if (keepOpen) {
      setForm(emptyForm)
      setFormError('')
    } else {
      setFormOpen(false)
    }
  }

  function handleConfirmDelete() {
    if (!deleteTarget) return
    setRows(curr => curr.filter(r => r.id !== deleteTarget.id && r.parentId !== deleteTarget.id))
    setSelectedIds(curr => curr.filter(id => id !== deleteTarget.id))
    setToast(`Đã xóa vị trí "${deleteTarget.name}".`)
    setDeleteTarget(null)
  }

  function handleBulkDelete() {
    const count = selectedIds.length
    setRows(curr => curr.filter(r => !selectedIds.includes(r.id)))
    setSelectedIds([])
    setToast(`Đã xóa ${count} vị trí tài sản đã chọn.`)
  }

  function handleExportCsv() {
    const headers = shownCols.map(c => c.label)
    const lines = [
      headers.join(','),
      ...displayRows.map(({ item }) => shownCols.map(c => {
        const val = c.key === 'manage'
          ? manageLabel(item)
          : c.key === 'parent'
          ? (item.parentId ? (byId.get(item.parentId)?.name || '-') : (item.parentLabel || '-'))
          : item[c.key]
        return `"${String(val ?? '').replace(/"/g, '""')}"`
      }).join(',')),
    ]
    const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'vi-tri-tai-san.csv'
    a.click()
    URL.revokeObjectURL(url)
    setToast(`Đã xuất ${displayRows.length} vị trí tài sản ra tệp CSV.`)
  }

  const extraFilterCount = (unitFilter !== 'all' ? 1 : 0) + (statusFilter !== 'all' ? 1 : 0)

  return (
    <section className="loc-page" aria-label="Vị trí tài sản">
      <div className="asset-type-head">
        <h1>Vị trí tài sản</h1>
        <div className="split-primary" ref={addWrapRef}>
          <button type="button" className="split-primary-main" onClick={openAdd}>
            <Plus size={16} />
            <span>Thêm mới</span>
          </button>
          <button
            type="button"
            className="split-primary-caret"
            aria-label="Mở rộng tùy chọn thêm mới"
            aria-expanded={addMenuOpen}
            onClick={() => setAddMenuOpen(v => !v)}
          >
            <ChevronDown size={15} />
          </button>
          {addMenuOpen && (
            <div className="split-primary-menu" role="menu">
              <button type="button" role="menuitem" onClick={openAdd}>
                <Plus size={14} />
                <span>Thêm vị trí</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setAddMenuOpen(false)
                  setToast('Chức năng Nhập khẩu danh mục vị trí tài sản từ Excel.')
                }}
              >
                <Upload size={14} />
                <span>Nhập khẩu</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="asset-type-card">
        <div className="asset-type-toolbar" ref={toolbarRef}>
          <div className="asset-type-toolbar-left">
            <label className="search-input loc-search">
              <Search size={15} />
              <input
                type="search"
                value={search}
                onChange={e => { setSearch(e.target.value); setPageIndex(1) }}
                placeholder="Tìm kiếm theo mã vị trí, tên vị trí, đơn vị quản lý"
                aria-label="Tìm kiếm vị trí tài sản"
              />
            </label>
            {selectedIds.length > 0 && (
              <div className="bulk-bar">
                <span>Đã chọn <strong>{selectedIds.length}</strong></span>
                <button type="button" className="bulk-clear-btn" onClick={() => setSelectedIds([])}>Bỏ chọn</button>
                <button type="button" className="bulk-delete-btn" onClick={handleBulkDelete}>
                  <Trash2 size={14} />
                  <span>Xóa</span>
                </button>
              </div>
            )}
          </div>

          <div className="asset-type-toolbar-right">
            <button
              type="button"
              className="tool-square-btn"
              title="Nạp lại"
              aria-label="Nạp lại"
              onClick={() => {
                setSearch('')
                setUnitFilter('all')
                setStatusFilter('all')
                setPageIndex(1)
                setToast('Đã nạp lại danh sách vị trí tài sản.')
              }}
            >
              <RotateCw size={15} />
            </button>
            <button
              type="button"
              className={'tool-square-btn' + (filterOpen || extraFilterCount > 0 ? ' active' : '')}
              title="Bộ lọc"
              aria-label="Bộ lọc"
              onClick={() => { setFilterOpen(v => !v); setColsOpen(false) }}
            >
              <Filter size={15} />
              {extraFilterCount > 0 && <span className="filter-dot" />}
            </button>
            <button
              type="button"
              className="tool-square-btn"
              title="Xuất khẩu"
              aria-label="Xuất khẩu"
              onClick={handleExportCsv}
            >
              <Download size={15} />
            </button>
            <button
              type="button"
              className={'tool-square-btn' + (colsOpen ? ' active' : '')}
              title="Tùy chỉnh cột"
              aria-label="Tùy chỉnh cột"
              onClick={() => { setColsOpen(v => !v); setFilterOpen(false) }}
            >
              <Settings size={15} />
            </button>
          </div>

          {filterOpen && (
            <div className="toolbar-popover" role="dialog" aria-label="Bộ lọc vị trí tài sản">
              <div className="toolbar-popover-head">
                <span>Bộ lọc</span>
                <button type="button" className="icon-button" onClick={() => setFilterOpen(false)} aria-label="Đóng">
                  <X size={16} />
                </button>
              </div>
              <div className="toolbar-popover-body">
                <label>
                  <span>Đơn vị quản lý</span>
                  <select value={unitFilter} onChange={e => { setUnitFilter(e.target.value); setPageIndex(1) }}>
                    <option value="all">Tất cả đơn vị</option>
                    {allUnits.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </label>
                <label>
                  <span>Trạng thái</span>
                  <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value as 'all' | LocationStatus); setPageIndex(1) }}>
                    <option value="all">Tất cả trạng thái</option>
                    <option value="Đang theo dõi">Đang theo dõi</option>
                    <option value="Ngừng theo dõi">Ngừng theo dõi</option>
                  </select>
                </label>
              </div>
              <div className="toolbar-popover-foot">
                <button type="button" className="button" onClick={() => { setUnitFilter('all'); setStatusFilter('all'); setPageIndex(1) }}>Đặt lại</button>
                <button type="button" className="button primary" onClick={() => setFilterOpen(false)}>Áp dụng</button>
              </div>
            </div>
          )}

          {colsOpen && (
            <div className="toolbar-popover" role="dialog" aria-label="Tùy chỉnh cột">
              <div className="toolbar-popover-head">
                <span>Tùy chỉnh cột</span>
                <button type="button" className="icon-button" onClick={() => setColsOpen(false)} aria-label="Đóng">
                  <X size={16} />
                </button>
              </div>
              <div className="toolbar-popover-body">
                {allColumns.map(col => (
                  <label key={col.key} className="col-toggle-row">
                    <input
                      type="checkbox"
                      checked={visibleCols[col.key]}
                      disabled={col.key === 'name'}
                      onChange={e => setVisibleCols(curr => ({ ...curr, [col.key]: e.target.checked }))}
                    />
                    <span>{col.label}</span>
                  </label>
                ))}
              </div>
              <div className="toolbar-popover-foot">
                <button type="button" className="button" onClick={() => setVisibleCols(defaultVisibleCols)}>Mặc định</button>
                <button type="button" className="button primary" onClick={() => setColsOpen(false)}>Lưu</button>
              </div>
            </div>
          )}
        </div>

        <div className="asset-type-table-wrap">
          <table className="loc-table">
            <thead>
              <tr>
                <th className="col-check">
                  <input type="checkbox" checked={allPageSelected} onChange={toggleSelectAll} aria-label="Chọn tất cả" />
                </th>
                {shownCols.map(col => <th key={col.key}>{col.label}</th>)}
                <th className="col-actions" aria-label="Thao tác" />
              </tr>
            </thead>
            <tbody>
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={shownCols.length + 2} className="empty-table-cell">
                    Không tìm thấy vị trí tài sản phù hợp.
                  </td>
                </tr>
              ) : (
                pageRows.map(({ item, depth, hasChildren }) => {
                  const isSelected = selectedIds.includes(item.id)
                  const isExpanded = Boolean(expandedIds[item.id])
                  const parentText = item.parentId ? (byId.get(item.parentId)?.name || '-') : (item.parentLabel || '-')
                  return (
                    <tr
                      key={item.id}
                      className={isSelected ? 'selected' : undefined}
                      onDoubleClick={() => openEdit(item)}
                    >
                      <td className="col-check">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleRow(item.id)}
                          aria-label={`Chọn ${item.name}`}
                        />
                      </td>
                      {visibleCols.name && (
                        <td title={item.name}>
                          <span className="loc-name-cell" style={{ paddingLeft: depth * 22 }}>
                            {hasChildren ? (
                              <button
                                type="button"
                                className="loc-tree-btn"
                                aria-expanded={isExpanded}
                                aria-label={isExpanded ? `Thu gọn ${item.name}` : `Mở rộng ${item.name}`}
                                onClick={() => setExpandedIds(curr => ({ ...curr, [item.id]: !curr[item.id] }))}
                              >
                                {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                              </button>
                            ) : (
                              <span className="loc-tree-spacer" />
                            )}
                            <span>{item.name}</span>
                          </span>
                        </td>
                      )}
                      {visibleCols.code && <td>{item.code}</td>}
                      {visibleCols.manage && <td>{manageLabel(item)}</td>}
                      {visibleCols.parent && <td>{parentText}</td>}
                      {visibleCols.managementUnit && <td title={item.managementUnit}>{item.managementUnit}</td>}
                      {visibleCols.status && (
                        <td>
                          <span className="loc-status-cell">
                            <span className={'loc-status-dot ' + (item.status === 'Đang theo dõi' ? 'active' : 'inactive')} />
                            <span className={'loc-status-text ' + (item.status === 'Đang theo dõi' ? 'active' : 'inactive')}>
                              {item.status}
                            </span>
                          </span>
                        </td>
                      )}
                      <td className="col-actions">
                        <div className="row-actions">
                          <button type="button" className="row-act-btn" title="Sửa" aria-label={`Sửa ${item.name}`} onClick={() => openEdit(item)}>
                            <Pencil size={13} />
                          </button>
                          <button type="button" className="row-act-btn" title="Nhân bản" aria-label={`Nhân bản ${item.name}`} onClick={() => duplicateItem(item)}>
                            <Copy size={13} />
                          </button>
                          <button type="button" className="row-act-btn danger" title="Xóa" aria-label={`Xóa ${item.name}`} onClick={() => setDeleteTarget(item)}>
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        <footer className="asset-type-footer">
          <div>Tổng số: <strong>{displayRows.length}</strong></div>
          <div className="pagination-controls">
            <label className="page-size-select">
              <span>Số dòng/trang</span>
              <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPageIndex(1) }}>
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

      {/* Add / Edit Location Dialog */}
      {formOpen && (
        <div className="dialog-backdrop" role="presentation" onClick={e => { if (e.target === e.currentTarget) setFormOpen(false) }}>
          <div className="dialog asset-type-dialog" role="dialog" aria-modal="true" aria-labelledby="loc-modal-title">
            <div className="dialog-header asset-type-dialog-head">
              <h2 id="loc-modal-title">{editingId ? 'Sửa vị trí tài sản' : 'Thêm mới vị trí'}</h2>
              <button type="button" className="icon-button" onClick={() => setFormOpen(false)} aria-label="Đóng">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={e => handleSave(e, false)}>
              <div className="asset-type-form-body">
                {formError && <div className="banner danger" role="alert">{formError}</div>}

                <div className="at-form-row">
                  <label htmlFor="loc-name">Tên vị trí <em className="req-star">*</em></label>
                  <input
                    id="loc-name"
                    className="at-input"
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    placeholder="VD: Phòng 301"
                    autoFocus
                  />
                </div>

                <div className="at-form-row">
                  <label htmlFor="loc-code">Mã vị trí <em className="req-star">*</em></label>
                  <input
                    id="loc-code"
                    className="at-input"
                    value={form.code}
                    onChange={e => setForm(f => ({ ...f, code: e.target.value }))}
                    placeholder="VD: P301"
                  />
                </div>

                <div className="at-form-row">
                  <label htmlFor="loc-parent">Thuộc</label>
                  <select
                    id="loc-parent"
                    className="at-input"
                    value={form.parentId}
                    onChange={e => setForm(f => ({ ...f, parentId: e.target.value }))}
                  >
                    <option value="">(Không thuộc vị trí cha)</option>
                    {rows.filter(r => r.id !== editingId && !r.parentId).map(r => (
                      <option key={r.id} value={r.id}>{r.code} - {r.name}</option>
                    ))}
                  </select>
                </div>

                <div className="at-form-row">
                  <span className="at-label">Quản lý</span>
                  <div className="loc-check-group">
                    <label className={'loc-check-item' + (editingId ? ' disabled' : '')}>
                      <input
                        type="checkbox"
                        checked={form.manageAsset}
                        disabled={Boolean(editingId)}
                        onChange={e => setForm(f => ({ ...f, manageAsset: e.target.checked }))}
                      />
                      <span>Tài sản</span>
                    </label>
                    <label className={'loc-check-item' + (editingId ? ' disabled' : '')}>
                      <input
                        type="checkbox"
                        checked={form.manageSupply}
                        disabled={Boolean(editingId)}
                        onChange={e => setForm(f => ({ ...f, manageSupply: e.target.checked }))}
                      />
                      <span>Vật tư</span>
                    </label>
                  </div>
                </div>

                <div className="at-form-row">
                  <label htmlFor="loc-unit">Đơn vị quản lý <em className="req-star">*</em></label>
                  <select
                    id="loc-unit"
                    className="at-input"
                    value={form.managementUnit}
                    onChange={e => setForm(f => ({ ...f, managementUnit: e.target.value }))}
                  >
                    {allUnits.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>

                <div className="at-form-row align-top">
                  <label htmlFor="loc-note">Ghi chú</label>
                  <textarea
                    id="loc-note"
                    className="at-textarea"
                    rows={3}
                    value={form.note}
                    onChange={e => setForm(f => ({ ...f, note: e.target.value }))}
                  />
                </div>

                {editingId && (
                  <div className="at-form-row">
                    <span />
                    <label className="loc-check-item">
                      <input
                        type="checkbox"
                        checked={form.inactive}
                        onChange={e => setForm(f => ({ ...f, inactive: e.target.checked }))}
                      />
                      <span>Ngừng theo dõi</span>
                    </label>
                  </div>
                )}
              </div>

              <div className="dialog-footer asset-type-dialog-foot">
                <button type="button" className="button at-cancel-btn" onClick={() => setFormOpen(false)}>Hủy</button>
                {!editingId && (
                  <button type="button" className="button" onClick={e => handleSave(e, true)}>
                    Lưu và thêm mới
                  </button>
                )}
                <button type="submit" className="button primary at-save-btn">Lưu</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Dialog */}
      {deleteTarget && (
        <div className="dialog-backdrop" role="presentation" onClick={e => { if (e.target === e.currentTarget) setDeleteTarget(null) }}>
          <div className="dialog" style={{ width: 'min(420px, calc(100% - 24px))' }} role="alertdialog" aria-modal="true" aria-labelledby="loc-del-title">
            <div className="dialog-header asset-type-dialog-head">
              <h2 id="loc-del-title">Xóa vị trí tài sản</h2>
              <button type="button" className="icon-button" onClick={() => setDeleteTarget(null)} aria-label="Đóng">
                <X size={20} />
              </button>
            </div>
            <div style={{ padding: '4px 24px 18px', fontSize: 13.5, color: '#344054', lineHeight: 1.5 }}>
              Bạn có chắc chắn muốn xóa vị trí <strong>{deleteTarget.name}</strong> ({deleteTarget.code}) không?
            </div>
            <div className="dialog-footer asset-type-dialog-foot">
              <button type="button" className="button at-cancel-btn" onClick={() => setDeleteTarget(null)}>Không</button>
              <button type="button" className="button primary" style={{ background: '#dc2626', borderColor: '#dc2626' }} onClick={handleConfirmDelete}>Có</button>
            </div>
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
