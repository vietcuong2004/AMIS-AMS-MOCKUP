import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import {
  BarChart3, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight,
  Copy, Download, FileSpreadsheet, Filter, FolderTree, LayoutList, PanelLeft, Paperclip, Pencil,
  Plus, RotateCw, Search, Settings, Sparkles, Trash2, Upload, X,
} from 'lucide-react'
import {
  assetColumns,
  assetStatuses,
  baseAssetSummary,
  importMenuOptions,
  initialAssets,
} from './asset-list-data'
import type { AssetColumnKey, AssetRecord, AssetStatus } from './asset-list-data'
import { AssetDetailDialog } from './AssetDetailDialog'
import './asset-list.css'

type ViewMode = 'list' | 'detail' | 'group'

interface AssetFormState {
  code: string
  name: string
  assetType: string
  quantity: number
  value: number
  status: AssetStatus
  manager: string
  managementUnit: string
  location: string
  purchaseDate: string
  contractNo: string
  serialNo: string
  origin: string
  warrantyExpiry: string
  note: string
  batchCount: number
}

export interface AssetPageAction {
  key: number
  kind: 'add' | 'batch' | 'ai' | 'import'
}

interface AssetListPageProps {
  initialAction?: AssetPageAction | null
}

const defaultVisibleCols = assetColumns.reduce((acc, col) => {
  acc[col.key] = col.defaultVisible !== false
  return acc
}, {} as Record<AssetColumnKey, boolean>)

const sampleAssetTypes = [
  'Tài sản mới',
  'CNTT- Bàn phím',
  'Máy tính bàn (COM)',
  'Laptop văn phòng',
  'Ghế nhân viên',
  'Công cụ dụng cụ',
  'CAR',
] as const

const sampleUnits = [
  'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)',
  'ĐƠN VỊ PDMANH 1 2 3 4 5 6 7',
  'Phòng Hành chính Tổng hợp',
  'Phòng Công nghệ thông tin',
] as const

const sampleImportRows: Omit<AssetRecord, 'id'>[] = [
  {
    code: 'LAP-2026-01', name: 'Laptop Dell Latitude 5440', contractNo: 'HD-2026/018', assetType: 'Laptop văn phòng',
    quantity: 1, value: 24_500_000, status: 'Chưa sử dụng', manager: 'Nguyễn Vân Anh ADMIN',
    managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', location: 'Kho tổng công ty',
    receivedDate: '-', syncAccounting: '', syncStatus: 'Chưa đồng bộ', usageTarget: '-', employeeUser: '-',
    departmentUser: '-', workUnit: '-', representative: '-', firstUsedDate: '-', serialNo: 'DL5440-901A',
    attachedComponents: '', origin: 'Mua mới', purchaseDate: '16/12/2026', depreciationValue: '24.500.000',
    depreciationPeriod: '36 tháng', warrantyExpiry: '16/12/2028', attachments: '',
  },
  {
    code: 'LAP-2026-02', name: 'Laptop Dell Latitude 5440', contractNo: 'HD-2026/018', assetType: 'Laptop văn phòng',
    quantity: 1, value: 24_500_000, status: 'Chưa sử dụng', manager: 'Nguyễn Vân Anh ADMIN',
    managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', location: 'Kho tổng công ty',
    receivedDate: '-', syncAccounting: '', syncStatus: 'Chưa đồng bộ', usageTarget: '-', employeeUser: '-',
    departmentUser: '-', workUnit: '-', representative: '-', firstUsedDate: '-', serialNo: 'DL5440-902B',
    attachedComponents: '', origin: 'Mua mới', purchaseDate: '16/12/2026', depreciationValue: '24.500.000',
    depreciationPeriod: '36 tháng', warrantyExpiry: '16/12/2028', attachments: '',
  },
  {
    code: 'MON-2026-01', name: 'Màn hình Dell UltraSharp 27"', contractNo: 'HD-2026/019', assetType: 'Máy tính bàn (COM)',
    quantity: 1, value: 9_800_000, status: 'Chưa sử dụng', manager: 'Nguyễn Vân Anh ADMIN',
    managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)', location: 'Hà Nội',
    receivedDate: '-', syncAccounting: '', syncStatus: 'Chưa đồng bộ', usageTarget: '-', employeeUser: '-',
    departmentUser: '-', workUnit: '-', representative: '-', firstUsedDate: '-', serialNo: 'U2724D-4410',
    attachedComponents: '', origin: 'Mua mới', purchaseDate: '16/12/2026', depreciationValue: '9.800.000',
    depreciationPeriod: '36 tháng', warrantyExpiry: '16/12/2029', attachments: '',
  },
]

function formatMoney(value: number) {
  return value.toLocaleString('vi-VN')
}

function todayFormatted() {
  const now = new Date()
  const dd = String(now.getDate()).padStart(2, '0')
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  return `${dd}/${mm}/${now.getFullYear()}`
}

function statusClassName(status: AssetStatus) {
  switch (status) {
    case 'Chưa sử dụng': return 'al-status-unused'
    case 'Đang sử dụng': return 'al-status-inuse'
    case 'Đang sửa chữa': return 'al-status-repair'
    case 'Đang bảo dưỡng': return 'al-status-maint'
    case 'Đã hỏng': return 'al-status-broken'
    case 'Cho mượn nội bộ': return 'al-status-loan'
    case 'Đã thanh lý': return 'al-status-disposed'
  }
}

function emptyAssetForm(nextIndex: number): AssetFormState {
  return {
    code: `TS-${String(nextIndex).padStart(4, '0')}`,
    name: '',
    assetType: sampleAssetTypes[0],
    quantity: 1,
    value: 0,
    status: 'Chưa sử dụng',
    manager: 'Nguyễn Vân Anh ADMIN',
    managementUnit: sampleUnits[0],
    location: 'Kho tổng công ty',
    purchaseDate: todayFormatted(),
    contractNo: '-',
    serialNo: '-',
    origin: 'Mua mới',
    warrantyExpiry: '-',
    note: '',
    batchCount: 3,
  }
}

export function AssetListPage({ initialAction }: AssetListPageProps) {
  const [rows, setRows] = useState<AssetRecord[]>(initialAssets)
  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | AssetStatus>('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [unitFilter, setUnitFilter] = useState('all')
  const [syncFilter, setSyncFilter] = useState('all')
  const [pageSize, setPageSize] = useState(20)
  const [pageIndex, setPageIndex] = useState(1)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [activeId, setActiveId] = useState<string>(initialAssets[0].id)
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({})

  const [importMenuOpen, setImportMenuOpen] = useState(false)
  const [addMenuOpen, setAddMenuOpen] = useState(false)
  const [filterOpen, setFilterOpen] = useState(false)
  const [colsOpen, setColsOpen] = useState(false)
  const [statsOpen, setStatsOpen] = useState(false)
  const [visibleCols, setVisibleCols] = useState<Record<AssetColumnKey, boolean>>(defaultVisibleCols)

  // Full-screen Add / Edit Asset dialog (Tự nhập liệu)
  const [detailDialog, setDetailDialog] = useState<{ mode: 'add' | 'edit', asset?: AssetRecord | null } | null>(null)

  // Batch Add dialog
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [batchMode, setBatchMode] = useState(false)
  const [form, setForm] = useState<AssetFormState>(() => emptyAssetForm(4))
  const [formError, setFormError] = useState('')

  // Import wizard dialog
  const [importOpen, setImportOpen] = useState(false)
  const [importMode, setImportMode] = useState<string>(importMenuOptions[0])
  const [importStep, setImportStep] = useState<1 | 2 | 3 | 4>(1)
  const [importFileName, setImportFileName] = useState('Danh_sach_tai_san_mau.xlsx')

  // AI Create Asset dialog
  const [aiOpen, setAiOpen] = useState(false)
  const [aiPrompt, setAiPrompt] = useState('Mua mới 1 Laptop Dell Latitude 5440 giá 24.500.000đ cho Phòng Hành chính, vị trí Kho tổng công ty')
  const [aiExtracted, setAiExtracted] = useState(false)

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState<AssetRecord | null>(null)
  const [toast, setToast] = useState('')

  const importWrapRef = useRef<HTMLDivElement>(null)
  const addWrapRef = useRef<HTMLDivElement>(null)
  const toolbarRef = useRef<HTMLDivElement>(null)
  const footerRef = useRef<HTMLElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(''), 3400)
    return () => window.clearTimeout(t)
  }, [toast])

  useEffect(() => {
    if (!initialAction) return
    if (initialAction.kind === 'add') {
      openAdd(false)
    } else if (initialAction.kind === 'batch') {
      openAdd(true)
    } else if (initialAction.kind === 'ai') {
      setAddMenuOpen(false)
      setAiExtracted(false)
      setAiOpen(true)
    } else if (initialAction.kind === 'import') {
      openImport(importMenuOptions[0])
    }
  }, [initialAction])

  useEffect(() => {
    function handleOutside(event: PointerEvent) {
      const target = event.target
      if (!(target instanceof Node)) return
      if (importMenuOpen && !importWrapRef.current?.contains(target)) setImportMenuOpen(false)
      if (addMenuOpen && !addWrapRef.current?.contains(target)) setAddMenuOpen(false)
      if ((filterOpen || colsOpen) && !toolbarRef.current?.contains(target)) {
        setFilterOpen(false)
        setColsOpen(false)
      }
      if (statsOpen && !footerRef.current?.contains(target)) setStatsOpen(false)
    }
    function handleEsc(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setImportMenuOpen(false)
      setAddMenuOpen(false)
      setFilterOpen(false)
      setColsOpen(false)
      setStatsOpen(false)
    }
    document.addEventListener('pointerdown', handleOutside)
    document.addEventListener('keydown', handleEsc)
    return () => {
      document.removeEventListener('pointerdown', handleOutside)
      document.removeEventListener('keydown', handleEsc)
    }
  }, [importMenuOpen, addMenuOpen, filterOpen, colsOpen, statsOpen])

  const assetTypeOptions = useMemo(
    () => Array.from(new Set([...sampleAssetTypes, ...rows.map(r => r.assetType)])),
    [rows],
  )
  const unitOptions = useMemo(
    () => Array.from(new Set([...sampleUnits, ...rows.map(r => r.managementUnit)])),
    [rows],
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return rows.filter(row => {
      if (q && !row.code.toLowerCase().includes(q) && !row.name.toLowerCase().includes(q) && !row.assetType.toLowerCase().includes(q)) {
        return false
      }
      if (statusFilter !== 'all' && row.status !== statusFilter) return false
      if (typeFilter !== 'all' && row.assetType !== typeFilter) return false
      if (unitFilter !== 'all' && row.managementUnit !== unitFilter) return false
      if (syncFilter !== 'all' && row.syncStatus !== syncFilter) return false
      return true
    })
  }, [rows, search, statusFilter, typeFilter, unitFilter, syncFilter])

  const hasActiveFilter = Boolean(search.trim()) || statusFilter !== 'all' || typeFilter !== 'all' || unitFilter !== 'all' || syncFilter !== 'all'
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(pageIndex, totalPages)
  const startIdx = (safePage - 1) * pageSize
  const pageRows = filtered.slice(startIdx, startIdx + pageSize)
  const rangeStart = filtered.length === 0 ? 0 : startIdx + 1
  const rangeEnd = Math.min(startIdx + pageSize, filtered.length)

  const allPageSelected = pageRows.length > 0 && pageRows.every(r => selectedIds.includes(r.id))
  const shownColumns = useMemo(() => assetColumns.filter(col => visibleCols[col.key]), [visibleCols])

  // Summary metrics match draft/AMIS Tài sản.html baseline + live deltas when unfiltered
  const summary = useMemo(() => {
    const deltaCount = rows.length - initialAssets.length
    const deltaQty = rows.reduce((s, r) => s + r.quantity, 0) - initialAssets.reduce((s, r) => s + r.quantity, 0)
    const deltaValue = rows.reduce((s, r) => s + r.value, 0) - initialAssets.reduce((s, r) => s + r.value, 0)
    if (hasActiveFilter) {
      const qty = filtered.reduce((s, r) => s + r.quantity, 0)
      const val = filtered.reduce((s, r) => s + r.value, 0)
      return {
        totalRecords: filtered.length,
        totalAssets: qty,
        totalResidualValue: val,
        totalAssetValue: val,
        totalAccumulatedDepreciation: 0,
      }
    }
    return {
      totalRecords: baseAssetSummary.totalRecords + deltaCount,
      totalAssets: baseAssetSummary.totalAssets + deltaQty,
      totalResidualValue: baseAssetSummary.totalResidualValue + deltaValue,
      totalAssetValue: baseAssetSummary.totalAssetValue + deltaValue,
      totalAccumulatedDepreciation: baseAssetSummary.totalAccumulatedDepreciation,
    }
  }, [rows, filtered, hasActiveFilter])

  const statusCounts = useMemo(() => {
    const counts = assetStatuses.reduce((acc, st) => {
      acc[st] = 0
      return acc
    }, {} as Record<AssetStatus, number>)
    for (const r of filtered) {
      counts[r.status] = (counts[r.status] || 0) + 1
    }
    return counts
  }, [filtered])

  const groupedRows = useMemo(() => {
    const map = new Map<string, AssetRecord[]>()
    for (const row of pageRows) {
      const list = map.get(row.assetType) || []
      list.push(row)
      map.set(row.assetType, list)
    }
    return Array.from(map.entries())
  }, [pageRows])

  const activeAsset = useMemo(
    () => filtered.find(r => r.id === activeId) || filtered[0] || null,
    [filtered, activeId],
  )

  function toggleSelectAll() {
    if (allPageSelected) {
      setSelectedIds(curr => curr.filter(id => !pageRows.some(r => r.id === id)))
    } else {
      setSelectedIds(curr => Array.from(new Set([...curr, ...pageRows.map(r => r.id)])))
    }
  }

  function toggleRow(id: string) {
    setSelectedIds(curr => curr.includes(id) ? curr.filter(x => x !== id) : [...curr, id])
  }

  function openAdd(isBatch = false) {
    setAddMenuOpen(false)
    if (!isBatch) {
      setDetailDialog({ mode: 'add', asset: null })
      return
    }
    setEditingId(null)
    setBatchMode(true)
    setForm(emptyAssetForm(rows.length + 1))
    setFormError('')
    setFormOpen(true)
  }

  function openEdit(row: AssetRecord) {
    setDetailDialog({ mode: 'edit', asset: row })
  }

  function handleSaveDetailAsset(record: AssetRecord, keepOpen: boolean) {
    if (detailDialog?.mode === 'edit') {
      setRows(curr => curr.map(r => r.id === record.id ? record : r))
      setToast(`Đã cập nhật tài sản "${record.name}" (${record.code}).`)
      setDetailDialog(null)
      return
    }
    setRows(curr => [record, ...curr])
    setActiveId(record.id)
    setPageIndex(1)
    setToast(`Đã thêm mới tài sản "${record.name}" (${record.code}).`)
    if (!keepOpen) {
      setDetailDialog(null)
    }
  }

  function duplicateRow(row: AssetRecord) {
    const newId = `as-${Date.now()}`
    const copy: AssetRecord = {
      ...row,
      id: newId,
      code: `${row.code}-COPY`,
      status: 'Chưa sử dụng',
    }
    setRows(curr => [copy, ...curr])
    setActiveId(newId)
    setToast(`Đã nhân bản tài sản ${row.code}.`)
  }

  function openImport(mode: string) {
    setImportMode(mode)
    setImportStep(1)
    setImportFileName('Danh_sach_tai_san_mau.xlsx')
    setImportMenuOpen(false)
    setImportOpen(true)
  }

  function handleSaveAsset(event: FormEvent, keepOpen = false) {
    event.preventDefault()
    const code = form.code.trim()
    const name = form.name.trim()
    if (!name) {
      setFormError('Vui lòng nhập Tên tài sản.')
      return
    }
    if (!code) {
      setFormError('Vui lòng nhập Mã tài sản.')
      return
    }
    const duplicate = rows.some(r => r.code.toLowerCase() === code.toLowerCase() && r.id !== editingId)
    if (duplicate) {
      setFormError(`Mã tài sản "${code}" đã tồn tại.`)
      return
    }

    if (editingId) {
      setRows(curr => curr.map(r => r.id === editingId ? {
        ...r,
        code,
        name,
        assetType: form.assetType,
        quantity: Math.max(1, Number(form.quantity) || 1),
        value: Math.max(0, Number(form.value) || 0),
        status: form.status,
        manager: form.manager.trim() || '-',
        managementUnit: form.managementUnit,
        location: form.location.trim() || '-',
        purchaseDate: form.purchaseDate.trim() || '-',
        contractNo: form.contractNo.trim() || '-',
        serialNo: form.serialNo.trim() || '-',
        origin: form.origin.trim() || '-',
        warrantyExpiry: form.warrantyExpiry.trim() || '-',
        note: form.note.trim(),
      } : r))
      setToast(`Đã cập nhật tài sản "${name}".`)
      setFormOpen(false)
      return
    }

    const count = batchMode ? Math.min(20, Math.max(2, Number(form.batchCount) || 2)) : 1
    const created: AssetRecord[] = Array.from({ length: count }, (_, idx) => ({
      id: `as-${Date.now()}-${idx}`,
      code: count === 1 ? code : `${code}-${String(idx + 1).padStart(2, '0')}`,
      name,
      contractNo: form.contractNo.trim() || '-',
      assetType: form.assetType,
      quantity: Math.max(1, Number(form.quantity) || 1),
      value: Math.max(0, Number(form.value) || 0),
      status: form.status,
      manager: form.manager.trim() || 'Nguyễn Vân Anh ADMIN',
      managementUnit: form.managementUnit,
      location: form.location.trim() || '-',
      receivedDate: '-',
      syncAccounting: '',
      syncStatus: 'Chưa đồng bộ',
      usageTarget: '-',
      employeeUser: '-',
      departmentUser: '-',
      workUnit: '-',
      representative: '-',
      firstUsedDate: '-',
      serialNo: form.serialNo.trim() || '-',
      attachedComponents: '',
      origin: form.origin.trim() || '-',
      purchaseDate: form.purchaseDate.trim() || todayFormatted(),
      depreciationValue: form.value > 0 ? formatMoney(form.value) : '0',
      depreciationPeriod: '-',
      warrantyExpiry: form.warrantyExpiry.trim() || '-',
      attachments: '',
      note: form.note.trim(),
    }))

    setRows(curr => [...created, ...curr])
    setActiveId(created[0].id)
    setPageIndex(1)
    setToast(count === 1 ? `Đã thêm tài sản "${name}" (${code}).` : `Đã thêm hàng loạt ${count} tài sản theo mã.`)
    if (keepOpen) {
      setForm(emptyAssetForm(rows.length + count + 1))
      setFormError('')
    } else {
      setFormOpen(false)
    }
  }

  function handleConfirmDelete() {
    if (!deleteTarget) return
    setRows(curr => curr.filter(r => r.id !== deleteTarget.id))
    setSelectedIds(curr => curr.filter(id => id !== deleteTarget.id))
    setToast(`Đã xóa tài sản "${deleteTarget.name}" (${deleteTarget.code}).`)
    setDeleteTarget(null)
  }

  function handleBulkDelete() {
    const count = selectedIds.length
    setRows(curr => curr.filter(r => !selectedIds.includes(r.id)))
    setSelectedIds([])
    setToast(`Đã xóa ${count} tài sản đã chọn.`)
  }

  function handleCompleteImport() {
    const stamp = Date.now()
    const imported: AssetRecord[] = sampleImportRows.map((item, idx) => ({
      ...item,
      id: `imp-${stamp}-${idx}`,
    }))
    setRows(curr => [...imported, ...curr])
    setActiveId(imported[0].id)
    setPageIndex(1)
    setImportOpen(false)
    setToast(`Đã nhập khẩu thành công ${imported.length} tài sản từ ${importFileName}.`)
  }

  function handleSaveAiAsset() {
    const newId = `ai-${Date.now()}`
    const code = `AI-${String(rows.length + 1).padStart(4, '0')}`
    const created: AssetRecord = {
      id: newId,
      code,
      name: 'Laptop Dell Latitude 5440',
      contractNo: 'HD-AI-2026/01',
      assetType: 'Laptop văn phòng',
      quantity: 1,
      value: 24_500_000,
      status: 'Chưa sử dụng',
      manager: 'Nguyễn Vân Anh ADMIN',
      managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)',
      location: 'Kho tổng công ty',
      receivedDate: '-',
      syncAccounting: '',
      syncStatus: 'Chưa đồng bộ',
      usageTarget: '-',
      employeeUser: '-',
      departmentUser: '-',
      workUnit: '-',
      representative: '-',
      firstUsedDate: '-',
      serialNo: 'AI-DL5440-01',
      attachedComponents: '',
      origin: 'Mua mới (AI trích xuất)',
      purchaseDate: todayFormatted(),
      depreciationValue: '24.500.000',
      depreciationPeriod: '36 tháng',
      warrantyExpiry: '16/12/2028',
      attachments: '',
      note: aiPrompt.trim(),
    }
    setRows(curr => [created, ...curr])
    setActiveId(newId)
    setPageIndex(1)
    setAiOpen(false)
    setToast(`AI đã thêm mới tài sản "${created.name}" (${created.code}).`)
  }

  function handleExportCsv() {
    const headers = shownColumns.map(c => c.label)
    const csvRows = [
      headers.join(','),
      ...filtered.map(r => shownColumns.map(c => `"${String(r[c.key] ?? '').replace(/"/g, '""')}"`).join(',')),
    ]
    const blob = new Blob(['\ufeff' + csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'danh-sach-tai-san.csv'
    a.click()
    URL.revokeObjectURL(url)
    setToast(`Đã xuất ${filtered.length} tài sản ra tệp CSV.`)
  }

  function renderCell(row: AssetRecord, key: AssetColumnKey) {
    if (key === 'code') {
      return <span className="al-code-text">{row.code}</span>
    }
    if (key === 'value') {
      return formatMoney(row.value)
    }
    if (key === 'status') {
      return (
        <span className={'al-status-pill ' + statusClassName(row.status)}>
          <span className="al-status-dot" />
          {row.status}
        </span>
      )
    }
    if (key === 'syncStatus') {
      if (row.syncStatus === 'Đồng bộ lỗi') return <span className="al-sync-error">{row.syncStatus}</span>
      if (row.syncStatus === 'Chưa đồng bộ') return <span className="al-sync-pending">{row.syncStatus}</span>
      return row.syncStatus
    }
    if (key === 'attachments') {
      return row.attachments
        ? <span className="al-attach-badge"><Paperclip size={13} />{row.attachments}</span>
        : ''
    }
    return row[key]
  }

  const extraFilterCount = (typeFilter !== 'all' ? 1 : 0) + (unitFilter !== 'all' ? 1 : 0) + (syncFilter !== 'all' ? 1 : 0)

  return (
    <section className="asset-list-page" aria-label="Tất cả tài sản">
      <div className="asset-list-head">
        <h1>Tất cả tài sản</h1>
        <div className="asset-list-head-right">
          <div className="al-view-tabs" role="tablist" aria-label="Chế độ xem tài sản">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'list'}
              className={'al-view-tab' + (viewMode === 'list' ? ' active' : '')}
              title="Xem dạng danh sách"
              aria-label="Xem dạng danh sách"
              onClick={() => setViewMode('list')}
            >
              <LayoutList size={16} />
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'detail'}
              className={'al-view-tab' + (viewMode === 'detail' ? ' active' : '')}
              title="Xem dạng chi tiết"
              aria-label="Xem dạng chi tiết"
              onClick={() => setViewMode('detail')}
            >
              <PanelLeft size={16} />
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'group'}
              className={'al-view-tab' + (viewMode === 'group' ? ' active' : '')}
              title="Xem dạng nhóm"
              aria-label="Xem dạng nhóm"
              onClick={() => setViewMode('group')}
            >
              <FolderTree size={16} />
            </button>
          </div>

          <div className="al-split-outline" ref={importWrapRef}>
            <button type="button" className="al-split-outline-main" onClick={() => openImport(importMenuOptions[0])}>
              <Upload size={15} />
              <span>Nhập khẩu</span>
            </button>
            <button
              type="button"
              className="al-split-outline-caret"
              aria-label="Mở rộng tùy chọn nhập khẩu"
              aria-expanded={importMenuOpen}
              onClick={() => { setImportMenuOpen(v => !v); setAddMenuOpen(false) }}
            >
              <ChevronDown size={15} />
            </button>
            {importMenuOpen && (
              <div className="al-split-menu" role="menu">
                {importMenuOptions.map(opt => (
                  <button key={opt} type="button" role="menuitem" onClick={() => openImport(opt)}>
                    <FileSpreadsheet size={14} />
                    <span>{opt}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="split-primary" ref={addWrapRef}>
            <button
              type="button"
              className="split-primary-main"
              aria-expanded={addMenuOpen}
              onClick={() => { setAddMenuOpen(v => !v); setImportMenuOpen(false) }}
            >
              <Plus size={16} />
              <span>Thêm tài sản</span>
            </button>
            <button
              type="button"
              className="split-primary-caret"
              aria-label="Mở rộng tùy chọn thêm tài sản"
              aria-expanded={addMenuOpen}
              onClick={() => { setAddMenuOpen(v => !v); setImportMenuOpen(false) }}
            >
              <ChevronDown size={15} />
            </button>
            {addMenuOpen && (
              <div className="al-split-menu" role="menu">
                <button type="button" role="menuitem" onClick={() => openAdd(false)}>
                  <Pencil size={14} />
                  <span>Tự nhập liệu</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setAddMenuOpen(false)
                    setAiExtracted(false)
                    setAiOpen(true)
                  }}
                >
                  <Sparkles size={14} />
                  <span>AI thêm mới tài sản</span>
                </button>
                <button type="button" role="menuitem" onClick={() => openAdd(true)}>
                  <Plus size={14} />
                  <span>Thêm hàng loạt tài sản theo mã</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="asset-list-card">
        <div className="asset-list-toolbar" ref={toolbarRef}>
          <div className="asset-list-toolbar-left">
            <label className="search-input al-search-input">
              <Search size={15} />
              <input
                type="search"
                value={search}
                onChange={e => { setSearch(e.target.value); setPageIndex(1) }}
                placeholder="Nhập tên, mã tài sản để tìm kiếm"
                aria-label="Tìm kiếm tài sản"
              />
            </label>

            <div className="al-status-filter">
              <select
                aria-label="Lọc theo tình trạng"
                value={statusFilter}
                onChange={e => { setStatusFilter(e.target.value as 'all' | AssetStatus); setPageIndex(1) }}
              >
                <option value="all">Tất cả tình trạng</option>
                {assetStatuses.map(st => <option key={st} value={st}>{st}</option>)}
              </select>
              <ChevronDown size={15} className="al-status-filter-caret" />
            </div>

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

          <div className="asset-list-toolbar-right">
            <button
              type="button"
              className="tool-square-btn"
              title="Nạp lại"
              aria-label="Nạp lại"
              onClick={() => {
                setSearch('')
                setStatusFilter('all')
                setTypeFilter('all')
                setUnitFilter('all')
                setSyncFilter('all')
                setPageIndex(1)
                setToast('Đã nạp lại danh sách tài sản.')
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
            <div className="toolbar-popover" role="dialog" aria-label="Bộ lọc nâng cao">
              <div className="toolbar-popover-head">
                <span>Bộ lọc nâng cao</span>
                <button type="button" className="icon-button" onClick={() => setFilterOpen(false)} aria-label="Đóng bộ lọc">
                  <X size={16} />
                </button>
              </div>
              <div className="toolbar-popover-body">
                <label>
                  <span>Loại tài sản</span>
                  <select value={typeFilter} onChange={e => { setTypeFilter(e.target.value); setPageIndex(1) }}>
                    <option value="all">Tất cả loại tài sản</option>
                    {assetTypeOptions.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </label>
                <label>
                  <span>Đơn vị quản lý</span>
                  <select value={unitFilter} onChange={e => { setUnitFilter(e.target.value); setPageIndex(1) }}>
                    <option value="all">Tất cả đơn vị</option>
                    {unitOptions.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </label>
                <label>
                  <span>Trạng thái đồng bộ AMIS Kế toán</span>
                  <select value={syncFilter} onChange={e => { setSyncFilter(e.target.value); setPageIndex(1) }}>
                    <option value="all">Tất cả</option>
                    <option value="Chưa đồng bộ">Chưa đồng bộ</option>
                    <option value="Đồng bộ lỗi">Đồng bộ lỗi</option>
                    <option value="-">Không áp dụng (-)</option>
                  </select>
                </label>
              </div>
              <div className="toolbar-popover-foot">
                <button
                  type="button"
                  className="button"
                  onClick={() => {
                    setTypeFilter('all')
                    setUnitFilter('all')
                    setSyncFilter('all')
                    setPageIndex(1)
                  }}
                >
                  Đặt lại
                </button>
                <button type="button" className="button primary" onClick={() => setFilterOpen(false)}>Áp dụng</button>
              </div>
            </div>
          )}

          {colsOpen && (
            <div className="toolbar-popover al-cols-popover" role="dialog" aria-label="Tùy chỉnh cột hiển thị">
              <div className="toolbar-popover-head">
                <span>Tùy chỉnh cột ({shownColumns.length}/{assetColumns.length})</span>
                <button type="button" className="icon-button" onClick={() => setColsOpen(false)} aria-label="Đóng">
                  <X size={16} />
                </button>
              </div>
              <div className="toolbar-popover-body">
                <div className="al-cols-list">
                  {assetColumns.map(col => (
                    <label key={col.key} className="col-toggle-row">
                      <input
                        type="checkbox"
                        checked={visibleCols[col.key]}
                        disabled={col.key === 'code'}
                        onChange={e => setVisibleCols(curr => ({ ...curr, [col.key]: e.target.checked }))}
                      />
                      <span>{col.label}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="toolbar-popover-foot">
                <button type="button" className="button" onClick={() => setVisibleCols(defaultVisibleCols)}>Mặc định</button>
                <button type="button" className="button primary" onClick={() => setColsOpen(false)}>Lưu</button>
              </div>
            </div>
          )}
        </div>

        {/* View Mode 1: Full List Table */}
        {viewMode === 'list' && (
          <div className="asset-list-table-wrap">
            <table className="asset-list-table">
              <thead>
                <tr>
                  <th className="col-check">
                    <input
                      type="checkbox"
                      checked={allPageSelected}
                      onChange={toggleSelectAll}
                      aria-label="Chọn tất cả tài sản trên trang"
                    />
                  </th>
                  {shownColumns.map(col => (
                    <th
                      key={col.key}
                      className={(col.numeric ? 'num' : '') + (col.key === 'code' ? ' col-sticky-code' : '')}
                    >
                      {col.label}
                    </th>
                  ))}
                  <th className="col-actions" aria-label="Thao tác" />
                </tr>
              </thead>
              <tbody>
                {pageRows.length === 0 ? (
                  <tr>
                    <td colSpan={shownColumns.length + 2} className="empty-table-cell">
                      Không tìm thấy tài sản phù hợp với điều kiện lọc.
                    </td>
                  </tr>
                ) : (
                  pageRows.map(row => {
                    const isSelected = selectedIds.includes(row.id)
                    return (
                      <tr
                        key={row.id}
                        className={isSelected ? 'selected' : undefined}
                        onClick={() => setActiveId(row.id)}
                        onDoubleClick={() => openEdit(row)}
                      >
                        <td className="col-check" onClick={e => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleRow(row.id)}
                            aria-label={`Chọn ${row.code}`}
                          />
                        </td>
                        {shownColumns.map(col => (
                          <td
                            key={col.key}
                            className={(col.numeric ? 'num' : '') + (col.key === 'code' ? ' col-sticky-code' : '')}
                            title={String(row[col.key] ?? '')}
                          >
                            {renderCell(row, col.key)}
                          </td>
                        ))}
                        <td className="col-actions" onClick={e => e.stopPropagation()}>
                          <div className="row-actions">
                            <button type="button" className="row-act-btn" title="Sửa" aria-label={`Sửa ${row.code}`} onClick={() => openEdit(row)}>
                              <Pencil size={13} />
                            </button>
                            <button type="button" className="row-act-btn" title="Nhân bản" aria-label={`Nhân bản ${row.code}`} onClick={() => duplicateRow(row)}>
                              <Copy size={13} />
                            </button>
                            <button type="button" className="row-act-btn danger" title="Xóa" aria-label={`Xóa ${row.code}`} onClick={() => setDeleteTarget(row)}>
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
        )}

        {/* View Mode 2: Master-Detail Split View */}
        {viewMode === 'detail' && (
          <div className="al-detail-split">
            <div className="al-detail-list">
              {pageRows.length === 0 ? (
                <div className="empty-table-cell">Không tìm thấy tài sản phù hợp.</div>
              ) : (
                pageRows.map(row => (
                  <button
                    key={row.id}
                    type="button"
                    className={'al-detail-item' + (activeAsset?.id === row.id ? ' active' : '')}
                    onClick={() => setActiveId(row.id)}
                  >
                    <div className="al-detail-item-top">
                      <span className="al-detail-item-code">{row.code}</span>
                      <span className={'al-status-pill ' + statusClassName(row.status)}>
                        <span className="al-status-dot" />
                        {row.status}
                      </span>
                    </div>
                    <div className="al-detail-item-name">{row.name}</div>
                    <div className="al-detail-item-meta">
                      <span>{row.assetType}</span>
                      <span>{row.location}</span>
                    </div>
                  </button>
                ))
              )}
            </div>
            <div className="al-detail-pane">
              {activeAsset ? (
                <>
                  <div className="al-detail-pane-head">
                    <div>
                      <h2>{activeAsset.name}</h2>
                      <div className="al-detail-pane-sub">
                        <strong>{activeAsset.code}</strong>
                        <span>•</span>
                        <span>{activeAsset.assetType}</span>
                        <span className={'al-status-pill ' + statusClassName(activeAsset.status)}>
                          <span className="al-status-dot" />
                          {activeAsset.status}
                        </span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button type="button" className="button" onClick={() => openEdit(activeAsset)}>
                        <Pencil size={14} /> Sửa
                      </button>
                      <button type="button" className="button" onClick={() => setDeleteTarget(activeAsset)}>
                        <Trash2 size={14} /> Xóa
                      </button>
                    </div>
                  </div>

                  <div className="al-detail-section">
                    <h3>Thông tin chung</h3>
                    <div className="al-detail-grid">
                      <div className="al-detail-field"><span>Mã tài sản</span><strong>{activeAsset.code}</strong></div>
                      <div className="al-detail-field"><span>Loại tài sản</span><strong>{activeAsset.assetType}</strong></div>
                      <div className="al-detail-field"><span>Số lượng</span><strong>{activeAsset.quantity}</strong></div>
                      <div className="al-detail-field"><span>Giá trị</span><strong>{formatMoney(activeAsset.value)} ₫</strong></div>
                      <div className="al-detail-field"><span>Số hợp đồng</span><strong>{activeAsset.contractNo}</strong></div>
                      <div className="al-detail-field"><span>Số serial</span><strong>{activeAsset.serialNo}</strong></div>
                      <div className="al-detail-field"><span>Ngày mua</span><strong>{activeAsset.purchaseDate}</strong></div>
                      <div className="al-detail-field"><span>Nguồn gốc</span><strong>{activeAsset.origin}</strong></div>
                    </div>
                  </div>

                  <div className="al-detail-section">
                    <h3>Quản lý & Sử dụng</h3>
                    <div className="al-detail-grid">
                      <div className="al-detail-field"><span>Người quản lý</span><strong>{activeAsset.manager}</strong></div>
                      <div className="al-detail-field"><span>Đơn vị quản lý</span><strong>{activeAsset.managementUnit}</strong></div>
                      <div className="al-detail-field"><span>Vị trí tài sản</span><strong>{activeAsset.location}</strong></div>
                      <div className="al-detail-field"><span>Đối tượng sử dụng</span><strong>{activeAsset.usageTarget}</strong></div>
                      <div className="al-detail-field"><span>Nhân viên sử dụng</span><strong>{activeAsset.employeeUser}</strong></div>
                      <div className="al-detail-field"><span>Phòng ban sử dụng</span><strong>{activeAsset.departmentUser}</strong></div>
                      <div className="al-detail-field"><span>Ngày nhận</span><strong>{activeAsset.receivedDate}</strong></div>
                      <div className="al-detail-field"><span>Lần đầu sử dụng</span><strong>{activeAsset.firstUsedDate}</strong></div>
                    </div>
                  </div>

                  <div className="al-detail-section">
                    <h3>Khấu hao, bảo hành & đồng bộ</h3>
                    <div className="al-detail-grid">
                      <div className="al-detail-field"><span>Giá trị tính khấu hao/phân bổ</span><strong>{activeAsset.depreciationValue}</strong></div>
                      <div className="al-detail-field"><span>Kỳ khấu hao/phân bổ</span><strong>{activeAsset.depreciationPeriod}</strong></div>
                      <div className="al-detail-field"><span>Hạn bảo hành</span><strong>{activeAsset.warrantyExpiry}</strong></div>
                      <div className="al-detail-field"><span>Trạng thái đồng bộ AMIS Kế toán</span><strong>{activeAsset.syncStatus}</strong></div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="empty-table-cell">Chọn một tài sản ở danh sách bên trái để xem chi tiết.</div>
              )}
            </div>
          </div>
        )}

        {/* View Mode 3: Grouped by Asset Type */}
        {viewMode === 'group' && (
          <div className="asset-list-table-wrap">
            <table className="asset-list-table">
              <thead>
                <tr>
                  <th className="col-check">
                    <input type="checkbox" checked={allPageSelected} onChange={toggleSelectAll} aria-label="Chọn tất cả" />
                  </th>
                  <th className="col-sticky-code">Mã tài sản</th>
                  <th>Tên tài sản</th>
                  <th className="num">Số lượng</th>
                  <th className="num">Giá trị</th>
                  <th>Tình trạng</th>
                  <th>Người quản lý</th>
                  <th>Đơn vị quản lý</th>
                  <th>Vị trí tài sản</th>
                  <th>Ngày mua</th>
                  <th className="col-actions" aria-label="Thao tác" />
                </tr>
              </thead>
              <tbody>
                {groupedRows.length === 0 ? (
                  <tr><td colSpan={11} className="empty-table-cell">Không có dữ liệu phù hợp.</td></tr>
                ) : (
                  groupedRows.map(([groupName, items]) => {
                    const collapsed = Boolean(collapsedGroups[groupName])
                    return (
                      <Fragment key={`grp-${groupName}`}>
                        <tr className="al-group-row">
                          <td colSpan={11}>
                            <button
                              type="button"
                              className="al-group-toggle"
                              onClick={() => setCollapsedGroups(curr => ({ ...curr, [groupName]: !curr[groupName] }))}
                            >
                              {collapsed ? <ChevronRight size={15} /> : <ChevronDown size={15} />}
                              <span>Loại tài sản: {groupName}</span>
                              <span className="al-group-count">{items.length}</span>
                            </button>
                          </td>
                        </tr>
                        {!collapsed && items.map(row => {
                          const isSelected = selectedIds.includes(row.id)
                          return (
                            <tr key={row.id} className={isSelected ? 'selected' : undefined} onDoubleClick={() => openEdit(row)}>
                              <td className="col-check">
                                <input type="checkbox" checked={isSelected} onChange={() => toggleRow(row.id)} aria-label={`Chọn ${row.code}`} />
                              </td>
                              <td className="col-sticky-code"><span className="al-code-text">{row.code}</span></td>
                              <td>{row.name}</td>
                              <td className="num">{row.quantity}</td>
                              <td className="num">{formatMoney(row.value)}</td>
                              <td>{renderCell(row, 'status')}</td>
                              <td>{row.manager}</td>
                              <td title={row.managementUnit}>{row.managementUnit}</td>
                              <td>{row.location}</td>
                              <td>{row.purchaseDate}</td>
                              <td className="col-actions">
                                <div className="row-actions">
                                  <button type="button" className="row-act-btn" title="Sửa" onClick={() => openEdit(row)}><Pencil size={13} /></button>
                                  <button type="button" className="row-act-btn" title="Nhân bản" onClick={() => duplicateRow(row)}><Copy size={13} /></button>
                                  <button type="button" className="row-act-btn danger" title="Xóa" onClick={() => setDeleteTarget(row)}><Trash2 size={13} /></button>
                                </div>
                              </td>
                            </tr>
                          )
                        })}
                      </Fragment>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* AMIS Pagination Summary Footer */}
        <footer className="asset-list-footer" ref={footerRef}>
          <div className="al-summary-strip">
            <div className="al-summary-block">
              <span>Tổng số bản ghi<strong>{formatMoney(summary.totalRecords)}</strong></span>
            </div>
            <span className="al-summary-divider" aria-hidden="true" />
            <div className="al-summary-block">
              <span>Tổng TS<strong>{formatMoney(summary.totalAssets)}</strong></span>
              <span>Tổng GTCL<strong>{formatMoney(summary.totalResidualValue)}</strong></span>
            </div>
            <span className="al-summary-divider" aria-hidden="true" />
            <div className="al-summary-block">
              <span>Giá trị TS<strong>{formatMoney(summary.totalAssetValue)}</strong></span>
              <span>Tổng giá trị HMLK<strong>{formatMoney(summary.totalAccumulatedDepreciation)}</strong></span>
            </div>
            <span className="al-summary-divider" aria-hidden="true" />
            <button
              type="button"
              className="al-status-stats-btn"
              aria-expanded={statsOpen}
              onClick={() => setStatsOpen(v => !v)}
            >
              <BarChart3 size={15} />
              <span>Thống kê theo tình trạng</span>
            </button>
          </div>

          {statsOpen && (
            <div className="al-stats-popover" role="dialog" aria-label="Thống kê theo tình trạng">
              <div className="toolbar-popover-head">
                <span>Thống kê theo tình trạng</span>
                <button type="button" className="icon-button" onClick={() => setStatsOpen(false)} aria-label="Đóng">
                  <X size={16} />
                </button>
              </div>
              <div>
                {assetStatuses.map(st => (
                  <div key={st} className="al-stats-row">
                    <span className={'al-status-pill ' + statusClassName(st)}>
                      <span className="al-status-dot" />
                      {st}
                    </span>
                    <strong>{statusCounts[st]}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}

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

      {/* Full-screen Thêm mới / Sửa tài sản dialog (Tự nhập liệu) */}
      {detailDialog && (
        <AssetDetailDialog
          mode={detailDialog.mode}
          initialAsset={detailDialog.asset}
          nextCode={`TS-${String(rows.length + 1).padStart(4, '0')}`}
          assetTypeOptions={assetTypeOptions}
          existingCodes={rows.filter(r => r.id !== detailDialog.asset?.id).map(r => r.code)}
          onSave={handleSaveDetailAsset}
          onClose={() => setDetailDialog(null)}
        />
      )}

      {/* Batch Add Asset Modal */}
      {formOpen && (
        <div className="dialog-backdrop" role="presentation" onClick={e => { if (e.target === e.currentTarget) setFormOpen(false) }}>
          <div className="dialog al-asset-dialog" role="dialog" aria-modal="true" aria-labelledby="al-asset-modal-title">
            <div className="dialog-header asset-type-dialog-head">
              <h2 id="al-asset-modal-title">
                {editingId ? 'Sửa thông tin tài sản' : batchMode ? 'Thêm hàng loạt tài sản theo mã' : 'Thêm tài sản'}
              </h2>
              <button type="button" className="icon-button" onClick={() => setFormOpen(false)} aria-label="Đóng">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={e => handleSaveAsset(e, false)}>
              <div className="asset-type-form-body">
                {formError && <div className="banner danger" role="alert">{formError}</div>}
                <div className="al-form-grid">
                  <div className="al-form-field">
                    <label htmlFor="al-name">Tên tài sản <em className="req-star">*</em></label>
                    <input
                      id="al-name"
                      className="at-input"
                      value={form.name}
                      onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                      placeholder="VD: Laptop Dell Latitude 5440"
                      autoFocus
                    />
                  </div>
                  <div className="al-form-field">
                    <label htmlFor="al-code">
                      {batchMode ? 'Tiền tố mã tài sản' : 'Mã tài sản'} <em className="req-star">*</em>
                    </label>
                    <input
                      id="al-code"
                      className="at-input"
                      value={form.code}
                      onChange={e => setForm(f => ({ ...f, code: e.target.value }))}
                      placeholder="VD: TS-0021"
                    />
                  </div>

                  <div className="al-form-field">
                    <label htmlFor="al-type">Loại tài sản <em className="req-star">*</em></label>
                    <select
                      id="al-type"
                      className="al-form-select"
                      value={form.assetType}
                      onChange={e => setForm(f => ({ ...f, assetType: e.target.value }))}
                    >
                      {assetTypeOptions.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div className="al-form-field">
                    <label htmlFor="al-status">Tình trạng</label>
                    <select
                      id="al-status"
                      className="al-form-select"
                      value={form.status}
                      onChange={e => setForm(f => ({ ...f, status: e.target.value as AssetStatus }))}
                    >
                      {assetStatuses.map(st => <option key={st} value={st}>{st}</option>)}
                    </select>
                  </div>

                  {batchMode && (
                    <div className="al-form-field">
                      <label htmlFor="al-batch-count">Số lượng mã cần sinh</label>
                      <input
                        id="al-batch-count"
                        type="number"
                        min={2}
                        max={20}
                        className="at-input"
                        value={form.batchCount}
                        onChange={e => setForm(f => ({ ...f, batchCount: Number(e.target.value) }))}
                      />
                    </div>
                  )}

                  <div className="al-form-field">
                    <label htmlFor="al-qty">Số lượng</label>
                    <input
                      id="al-qty"
                      type="number"
                      min={1}
                      className="at-input"
                      value={form.quantity}
                      onChange={e => setForm(f => ({ ...f, quantity: Number(e.target.value) }))}
                    />
                  </div>
                  <div className="al-form-field">
                    <label htmlFor="al-value">Giá trị (VNĐ)</label>
                    <input
                      id="al-value"
                      type="number"
                      min={0}
                      step={100000}
                      className="at-input"
                      value={form.value}
                      onChange={e => setForm(f => ({ ...f, value: Number(e.target.value) }))}
                    />
                  </div>

                  <div className="al-form-field">
                    <label htmlFor="al-unit">Đơn vị quản lý</label>
                    <select
                      id="al-unit"
                      className="al-form-select"
                      value={form.managementUnit}
                      onChange={e => setForm(f => ({ ...f, managementUnit: e.target.value }))}
                    >
                      {unitOptions.map(u => <option key={u} value={u}>{u}</option>)}
                    </select>
                  </div>
                  <div className="al-form-field">
                    <label htmlFor="al-manager">Người quản lý</label>
                    <input
                      id="al-manager"
                      className="at-input"
                      value={form.manager}
                      onChange={e => setForm(f => ({ ...f, manager: e.target.value }))}
                    />
                  </div>

                  <div className="al-form-field">
                    <label htmlFor="al-loc">Vị trí tài sản</label>
                    <input
                      id="al-loc"
                      className="at-input"
                      value={form.location}
                      onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                      placeholder="VD: Kho tổng công ty"
                    />
                  </div>
                  <div className="al-form-field">
                    <label htmlFor="al-pdate">Ngày mua</label>
                    <input
                      id="al-pdate"
                      className="at-input"
                      value={form.purchaseDate}
                      onChange={e => setForm(f => ({ ...f, purchaseDate: e.target.value }))}
                      placeholder="dd/mm/yyyy"
                    />
                  </div>

                  <div className="al-form-field">
                    <label htmlFor="al-serial">Số serial</label>
                    <input
                      id="al-serial"
                      className="at-input"
                      value={form.serialNo}
                      onChange={e => setForm(f => ({ ...f, serialNo: e.target.value }))}
                    />
                  </div>
                  <div className="al-form-field">
                    <label htmlFor="al-contract">Số hợp đồng</label>
                    <input
                      id="al-contract"
                      className="at-input"
                      value={form.contractNo}
                      onChange={e => setForm(f => ({ ...f, contractNo: e.target.value }))}
                    />
                  </div>

                  <div className="al-form-field span-2">
                    <label htmlFor="al-note">Ghi chú</label>
                    <textarea
                      id="al-note"
                      className="at-textarea"
                      rows={2}
                      value={form.note}
                      onChange={e => setForm(f => ({ ...f, note: e.target.value }))}
                      placeholder="Nhập thông tin bổ sung về tài sản..."
                    />
                  </div>
                </div>
              </div>

              <div className="dialog-footer asset-type-dialog-foot">
                <button type="button" className="button at-cancel-btn" onClick={() => setFormOpen(false)}>Hủy</button>
                {!editingId && (
                  <button type="button" className="button" onClick={e => handleSaveAsset(e, true)}>
                    Lưu và thêm mới
                  </button>
                )}
                <button type="submit" className="button primary at-save-btn">Lưu</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4-Step Import Wizard Modal */}
      {importOpen && (
        <div className="dialog-backdrop" role="presentation" onClick={e => { if (e.target === e.currentTarget) setImportOpen(false) }}>
          <div className="dialog al-import-dialog" role="dialog" aria-modal="true" aria-labelledby="al-import-title">
            <div className="dialog-header asset-type-dialog-head">
              <h2 id="al-import-title">{importMode}</h2>
              <button type="button" className="icon-button" onClick={() => setImportOpen(false)} aria-label="Đóng">
                <X size={20} />
              </button>
            </div>

            <div className="al-wizard-steps" aria-label="Các bước nhập khẩu">
              {[
                { step: 1, label: 'Tải lên tệp' },
                { step: 2, label: 'Ghép trường' },
                { step: 3, label: 'Kiểm tra dữ liệu' },
                { step: 4, label: 'Kết quả' },
              ].map(item => (
                <div
                  key={item.step}
                  className={'al-wizard-step' + (importStep === item.step ? ' active' : importStep > item.step ? ' done' : '')}
                >
                  <span className="al-wizard-num">
                    {importStep > item.step ? <Check size={13} /> : item.step}
                  </span>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>

            <div className="al-wizard-body">
              {importStep === 1 && (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 13.5, color: '#344054' }}>
                      Chọn tệp Excel (.xlsx, .xls) chứa danh sách tài sản cần nhập khẩu.
                    </span>
                    <button
                      type="button"
                      className="button"
                      onClick={() => setToast('Đã tải tệp mẫu Danh_sach_tai_san_mau.xlsx')}
                    >
                      <Download size={14} /> Tải tệp mẫu
                    </button>
                  </div>

                  <div className="al-dropzone" onClick={() => fileInputRef.current?.click()}>
                    <div className="al-dropzone-icon"><Upload size={22} /></div>
                    <div className="al-dropzone-title">Kéo và thả tệp vào đây hoặc bấm để chọn tệp</div>
                    <div className="al-dropzone-sub">Hỗ trợ định dạng .xlsx, .xls (tối đa 5MB)</div>
                    {importFileName && (
                      <div className="al-file-pill">
                        <FileSpreadsheet size={15} />
                        <span>{importFileName}</span>
                      </div>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".xlsx,.xls,.csv"
                      style={{ display: 'none' }}
                      onChange={e => {
                        const file = e.target.files?.[0]
                        if (file) setImportFileName(file.name)
                      }}
                    />
                  </div>
                </>
              )}

              {importStep === 2 && (
                <>
                  <p style={{ fontSize: 13.5, color: '#344054' }}>
                    Hệ thống đã tự động ghép các cột từ tệp <strong>{importFileName}</strong> với trường thông tin trên AMIS Tài sản:
                  </p>
                  <table className="al-mini-table">
                    <thead>
                      <tr>
                        <th>Cột trên phần mềm</th>
                        <th>Cột trên tệp Excel</th>
                        <th>Trạng thái</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        ['Mã tài sản (*)', 'Ma_tai_san'],
                        ['Tên tài sản (*)', 'Ten_tai_san'],
                        ['Loại tài sản (*)', 'Loai_tai_san'],
                        ['Số lượng', 'So_luong'],
                        ['Giá trị', 'Gia_tri'],
                        ['Vị trí tài sản', 'Vi_tri'],
                      ].map(([sysCol, excelCol]) => (
                        <tr key={sysCol}>
                          <td>{sysCol}</td>
                          <td><code>{excelCol}</code></td>
                          <td style={{ color: '#0b8454', fontWeight: 600 }}>Đã ghép</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              )}

              {importStep === 3 && (
                <>
                  <div className="bulk-bar" style={{ justifyContent: 'space-between', width: '100%' }}>
                    <span>Tổng số dòng kiểm tra: <strong>3</strong></span>
                    <span style={{ color: '#0b8454', fontWeight: 650 }}>Hợp lệ: 3 • Không hợp lệ: 0</span>
                  </div>
                  <table className="al-mini-table">
                    <thead>
                      <tr>
                        <th>Mã tài sản</th>
                        <th>Tên tài sản</th>
                        <th>Loại tài sản</th>
                        <th>Giá trị</th>
                        <th>Kết quả</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sampleImportRows.map(item => (
                        <tr key={item.code}>
                          <td><strong>{item.code}</strong></td>
                          <td>{item.name}</td>
                          <td>{item.assetType}</td>
                          <td>{formatMoney(item.value)}</td>
                          <td style={{ color: '#0b8454', fontWeight: 600 }}>Hợp lệ</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              )}

              {importStep === 4 && (
                <div className="al-result-box">
                  <CheckCircle2 size={38} color="#0e9a62" />
                  <h3>Sẵn sàng hoàn tất nhập khẩu</h3>
                  <p style={{ fontSize: 13.5, color: '#344054' }}>
                    <strong>3 tài sản hợp lệ</strong> từ tệp <code>{importFileName}</code> sẽ được thêm vào danh sách <strong>Tất cả tài sản</strong> với tình trạng <em>Chưa sử dụng</em>.
                  </p>
                </div>
              )}
            </div>

            <div className="dialog-footer asset-type-dialog-foot">
              <button type="button" className="button at-cancel-btn" onClick={() => setImportOpen(false)}>Hủy</button>
              {importStep > 1 && (
                <button type="button" className="button" onClick={() => setImportStep(s => (s - 1) as 1 | 2 | 3 | 4)}>
                  Quay lại
                </button>
              )}
              {importStep < 4 ? (
                <button type="button" className="button primary" onClick={() => setImportStep(s => (s + 1) as 1 | 2 | 3 | 4)}>
                  Tiếp tục
                </button>
              ) : (
                <button type="button" className="button primary" onClick={handleCompleteImport}>
                  Hoàn thành nhập khẩu
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* AI Create Asset Modal */}
      {aiOpen && (
        <div className="dialog-backdrop" role="presentation" onClick={e => { if (e.target === e.currentTarget) setAiOpen(false) }}>
          <div className="dialog al-asset-dialog" role="dialog" aria-modal="true" aria-labelledby="al-ai-title">
            <div className="dialog-header asset-type-dialog-head">
              <h2 id="al-ai-title" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <Sparkles size={19} color="#0e9a62" />
                <span>AI thêm mới tài sản</span>
              </h2>
              <button type="button" className="icon-button" onClick={() => setAiOpen(false)} aria-label="Đóng">
                <X size={20} />
              </button>
            </div>
            <div className="asset-type-form-body">
              <div className="al-form-field">
                <label htmlFor="al-ai-prompt">Nhập mô tả tài sản hoặc tải hóa đơn/chứng từ để AI tự động trích xuất</label>
                <textarea
                  id="al-ai-prompt"
                  className="at-textarea"
                  rows={3}
                  value={aiPrompt}
                  onChange={e => setAiPrompt(e.target.value)}
                  placeholder="VD: Mua 1 Laptop Dell Latitude 5440 giá 24.500.000đ cho Phòng CNTT..."
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 12.5, color: '#667085' }}>
                  Trợ lý MISA AVA tự động nhận diện Tên, Loại tài sản, Giá trị, Đơn vị & Vị trí.
                </span>
                <button
                  type="button"
                  className="button primary"
                  onClick={() => setAiExtracted(true)}
                >
                  <Sparkles size={14} /> Trích xuất bằng AI
                </button>
              </div>

              {aiExtracted && (
                <table className="al-mini-table">
                  <thead>
                    <tr>
                      <th>Trường thông tin</th>
                      <th>Giá trị AI đề xuất</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr><td>Tên tài sản</td><td><strong>Laptop Dell Latitude 5440</strong></td></tr>
                    <tr><td>Loại tài sản</td><td>Laptop văn phòng</td></tr>
                    <tr><td>Số lượng / Giá trị</td><td>1 • 24.500.000 ₫</td></tr>
                    <tr><td>Đơn vị quản lý</td><td>Công Ty Thương mại Dịch vụ Đông Phong (Test G1)</td></tr>
                    <tr><td>Vị trí tài sản</td><td>Kho tổng công ty</td></tr>
                    <tr><td>Tình trạng</td><td>Chưa sử dụng</td></tr>
                  </tbody>
                </table>
              )}
            </div>
            <div className="dialog-footer asset-type-dialog-foot">
              <button type="button" className="button at-cancel-btn" onClick={() => setAiOpen(false)}>Hủy</button>
              <button
                type="button"
                className="button primary"
                disabled={!aiExtracted}
                onClick={handleSaveAiAsset}
              >
                Lưu tài sản
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Dialog */}
      {deleteTarget && (
        <div className="dialog-backdrop" role="presentation" onClick={e => { if (e.target === e.currentTarget) setDeleteTarget(null) }}>
          <div className="dialog" style={{ width: 'min(420px, calc(100% - 24px))' }} role="alertdialog" aria-modal="true" aria-labelledby="al-del-title">
            <div className="dialog-header asset-type-dialog-head">
              <h2 id="al-del-title">Xóa tài sản</h2>
              <button type="button" className="icon-button" onClick={() => setDeleteTarget(null)} aria-label="Đóng">
                <X size={20} />
              </button>
            </div>
            <div style={{ padding: '4px 24px 18px', fontSize: 13.5, color: '#344054', lineHeight: 1.5 }}>
              Bạn có chắc chắn muốn xóa tài sản <strong>{deleteTarget.name}</strong> ({deleteTarget.code}) không?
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
