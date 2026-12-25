<script>
import { mapState } from 'vuex'
import {
  BarChart3,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Copy,
  Download,
  Ellipsis,
  FileSpreadsheet,
  Filter,
  FolderTree,
  LayoutList,
  PanelLeft,
  Paperclip,
  Pencil,
  RotateCw,
  Search,
  Settings,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-vue-next'
import {
  assetColumns,
  assetStatuses,
  baseAssetSummary,
  importMenuOptions,
  initialAssets,
} from './asset-list-data.js'
import AssetDetailDialog from './components/AssetDetailDialog.vue'
import CustomizeInterfaceDrawer from '@/components/CustomizeInterfaceDrawer.vue'
import messageBox from '@/commons/messageBox.js'
import './asset-list.css'

const defaultVisibleCols = assetColumns.reduce((acc, col) => {
  acc[col.key] = col.defaultVisible !== false
  return acc
}, {})

const sampleAssetTypes = [
  'Tài sản mới',
  'CNTT- Bàn phím',
  'Máy tính bàn (COM)',
  'Laptop văn phòng',
  'Ghế nhân viên',
  'Công cụ dụng cụ',
  'CAR',
]

const sampleUnits = [
  'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)',
  'ĐƠN VỊ PDMANH 1 2 3 4 5 6 7',
  'Phòng Hành chính Tổng hợp',
  'Phòng Công nghệ thông tin',
]

const sampleImportRows = [
  {
    code: 'LAP-2026-01',
    name: 'Laptop Dell Latitude 5440',
    contractNo: 'HD-2026/018',
    assetType: 'Laptop văn phòng',
    quantity: 1,
    value: 24500000,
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
    serialNo: 'DL5440-901A',
    attachedComponents: '',
    origin: 'Mua mới',
    purchaseDate: '16/12/2026',
    depreciationValue: '24.500.000',
    depreciationPeriod: '36 tháng',
    warrantyExpiry: '16/12/2028',
    attachments: '',
  },
  {
    code: 'LAP-2026-02',
    name: 'Laptop Dell Latitude 5440',
    contractNo: 'HD-2026/018',
    assetType: 'Laptop văn phòng',
    quantity: 1,
    value: 24500000,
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
    serialNo: 'DL5440-902B',
    attachedComponents: '',
    origin: 'Mua mới',
    purchaseDate: '16/12/2026',
    depreciationValue: '24.500.000',
    depreciationPeriod: '36 tháng',
    warrantyExpiry: '16/12/2028',
    attachments: '',
  },
  {
    code: 'MON-2026-01',
    name: 'Màn hình Dell UltraSharp 27"',
    contractNo: 'HD-2026/019',
    assetType: 'Máy tính bàn (COM)',
    quantity: 1,
    value: 9800000,
    status: 'Chưa sử dụng',
    manager: 'Nguyễn Vân Anh ADMIN',
    managementUnit: 'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)',
    location: 'Hà Nội',
    receivedDate: '-',
    syncAccounting: '',
    syncStatus: 'Chưa đồng bộ',
    usageTarget: '-',
    employeeUser: '-',
    departmentUser: '-',
    workUnit: '-',
    representative: '-',
    firstUsedDate: '-',
    serialNo: 'U2724D-4410',
    attachedComponents: '',
    origin: 'Mua mới',
    purchaseDate: '16/12/2026',
    depreciationValue: '9.800.000',
    depreciationPeriod: '36 tháng',
    warrantyExpiry: '16/12/2029',
    attachments: '',
  },
]

function formatMoney(value) {
  return value.toLocaleString('vi-VN')
}

function todayFormatted() {
  const now = new Date()
  const dd = String(now.getDate()).padStart(2, '0')
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  return `${dd}/${mm}/${now.getFullYear()}`
}

function statusClassName(status) {
  switch (status) {
    case 'Chưa sử dụng':
      return 'al-status-unused'
    case 'Đang sử dụng':
      return 'al-status-inuse'
    case 'Đang sửa chữa':
      return 'al-status-repair'
    case 'Đang bảo dưỡng':
      return 'al-status-maint'
    case 'Đã hỏng':
      return 'al-status-broken'
    case 'Cho mượn nội bộ':
      return 'al-status-loan'
    case 'Đã thanh lý':
      return 'al-status-disposed'
    default:
      return ''
  }
}

function emptyAssetForm(nextIndex) {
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

export default {
  name: 'AssetListPage',
  components: {
    BarChart3,
    Check,
    CheckCircle2,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    Copy,
    Download,
    Ellipsis,
    FileSpreadsheet,
    Filter,
    FolderTree,
    LayoutList,
    PanelLeft,
    Paperclip,
    Pencil,
    RotateCw,
    Search,
    Settings,
    Sparkles,
    Trash2,
    Upload,
    X,
    AssetDetailDialog,
    CustomizeInterfaceDrawer,
  },
  data() {
    return {
      assetStatuses,
      importMenuOptions,
      sampleImportRows,
      rows: initialAssets,
      viewMode: 'list',
      search: '',
      statusFilter: 'all',
      typeFilter: 'all',
      unitFilter: 'all',
      syncFilter: 'all',
      pageSize: 20,
      pageIndex: 1,
      selectedIds: [],
      activeId: initialAssets[0].id,
      collapsedGroups: {},
      importMenuOpen: false,
      addMenuOpen: false,
      filterOpen: false,
      colsOpen: false,
      statsOpen: false,
      visibleCols: { ...defaultVisibleCols },
      detailDialog: null,
      formOpen: false,
      editingId: null,
      batchMode: false,
      form: emptyAssetForm(4),
      formError: '',
      importOpen: false,
      importMode: importMenuOptions[0],
      importStep: 1,
      importFileName: 'Danh_sach_tai_san_mau.xlsx',
      aiOpen: false,
      aiPrompt: 'Mua mới 1 Laptop Dell Latitude 5440 giá 24.500.000đ cho Phòng Hành chính, vị trí Kho tổng công ty',
      aiExtracted: false,
      toast: '',
      toastTimer: null,
    }
  },
  computed: {
    ...mapState('app', ['assetAction']),
    assetTypeOptions() {
      return Array.from(new Set([...sampleAssetTypes, ...this.rows.map(r => r.assetType)]))
    },
    unitOptions() {
      return Array.from(new Set([...sampleUnits, ...this.rows.map(r => r.managementUnit)]))
    },
    filtered() {
      const q = this.search.trim().toLowerCase()
      return this.rows.filter(row => {
        if (q && !row.code.toLowerCase().includes(q) && !row.name.toLowerCase().includes(q) && !row.assetType.toLowerCase().includes(q)) {
          return false
        }
        if (this.statusFilter !== 'all' && row.status !== this.statusFilter) return false
        if (this.typeFilter !== 'all' && row.assetType !== this.typeFilter) return false
        if (this.unitFilter !== 'all' && row.managementUnit !== this.unitFilter) return false
        if (this.syncFilter !== 'all' && row.syncStatus !== this.syncFilter) return false
        return true
      })
    },
    hasActiveFilter() {
      return (
        Boolean(this.search.trim()) ||
        this.statusFilter !== 'all' ||
        this.typeFilter !== 'all' ||
        this.unitFilter !== 'all' ||
        this.syncFilter !== 'all'
      )
    },
    totalPages() {
      return Math.max(1, Math.ceil(this.filtered.length / this.pageSize))
    },
    safePage() {
      return Math.min(this.pageIndex, this.totalPages)
    },
    startIdx() {
      return (this.safePage - 1) * this.pageSize
    },
    pageRows() {
      return this.filtered.slice(this.startIdx, this.startIdx + this.pageSize)
    },
    rangeStart() {
      return this.filtered.length === 0 ? 0 : this.startIdx + 1
    },
    rangeEnd() {
      return Math.min(this.startIdx + this.pageSize, this.filtered.length)
    },
    allPageSelected() {
      return this.pageRows.length > 0 && this.pageRows.every(r => this.selectedIds.includes(r.id))
    },
    shownColumns() {
      return assetColumns.filter(col => this.visibleCols[col.key])
    },
    summary() {
      const deltaCount = this.rows.length - initialAssets.length
      const deltaQty = this.rows.reduce((s, r) => s + r.quantity, 0) - initialAssets.reduce((s, r) => s + r.quantity, 0)
      const deltaValue = this.rows.reduce((s, r) => s + r.value, 0) - initialAssets.reduce((s, r) => s + r.value, 0)
      if (this.hasActiveFilter) {
        const qty = this.filtered.reduce((s, r) => s + r.quantity, 0)
        const val = this.filtered.reduce((s, r) => s + r.value, 0)
        return {
          totalRecords: this.filtered.length,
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
    },
    statusCounts() {
      const counts = assetStatuses.reduce((acc, st) => {
        acc[st] = 0
        return acc
      }, {})
      for (const r of this.filtered) {
        counts[r.status] = (counts[r.status] || 0) + 1
      }
      return counts
    },
    groupedRows() {
      const map = new Map()
      for (const row of this.pageRows) {
        const list = map.get(row.assetType) || []
        list.push(row)
        map.set(row.assetType, list)
      }
      return Array.from(map.entries())
    },
    activeAsset() {
      return this.filtered.find(r => r.id === this.activeId) || this.filtered[0] || null
    },
    extraFilterCount() {
      return (this.typeFilter !== 'all' ? 1 : 0) + (this.unitFilter !== 'all' ? 1 : 0) + (this.syncFilter !== 'all' ? 1 : 0)
    },
    hasAnyMenuOpen() {
      return this.importMenuOpen || this.addMenuOpen || this.filterOpen || this.colsOpen || this.statsOpen
    },
  },
  watch: {
    toast(val) {
      window.clearTimeout(this.toastTimer)
      if (!val) return
      this.toastTimer = window.setTimeout(() => {
        this.toast = ''
      }, 3400)
    },
    assetAction: {
      immediate: true,
      handler(action) {
        if (!action) return
        if (action.kind === 'add') {
          this.openAdd(false)
        } else if (action.kind === 'batch') {
          this.openAdd(true)
        } else if (action.kind === 'ai') {
          this.addMenuOpen = false
          this.aiExtracted = false
          this.aiOpen = true
        } else if (action.kind === 'import') {
          this.openImport(importMenuOptions[0])
        }
      },
    },
    hasAnyMenuOpen(open) {
      document.removeEventListener('pointerdown', this.handleOutside)
      document.removeEventListener('keydown', this.handleEsc)
      if (open) {
        document.addEventListener('pointerdown', this.handleOutside)
        document.addEventListener('keydown', this.handleEsc)
      }
    },
  },
  beforeUnmount() {
    window.clearTimeout(this.toastTimer)
    document.removeEventListener('pointerdown', this.handleOutside)
    document.removeEventListener('keydown', this.handleEsc)
  },
  methods: {
    formatMoney,
    statusClassName,
    handleOutside(event) {
      const target = event.target
      if (!(target instanceof Node)) return
      if (this.importMenuOpen && !this.$refs.importWrapRef?.contains(target)) this.importMenuOpen = false
      if (this.addMenuOpen && !this.$refs.addWrapRef?.contains(target)) this.addMenuOpen = false
      if ((this.filterOpen || this.colsOpen) && !this.$refs.toolbarRef?.contains(target)) {
        this.filterOpen = false
        this.colsOpen = false
      }
      if (this.statsOpen && !this.$refs.footerRef?.contains(target)) this.statsOpen = false
    },
    handleEsc(event) {
      if (event.key !== 'Escape') return
      this.importMenuOpen = false
      this.addMenuOpen = false
      this.filterOpen = false
      this.colsOpen = false
      this.statsOpen = false
    },
    toggleSelectAll() {
      if (this.allPageSelected) {
        this.selectedIds = this.selectedIds.filter(id => !this.pageRows.some(r => r.id === id))
      } else {
        this.selectedIds = Array.from(new Set([...this.selectedIds, ...this.pageRows.map(r => r.id)]))
      }
    },
    toggleRow(id) {
      this.selectedIds = this.selectedIds.includes(id)
        ? this.selectedIds.filter(x => x !== id)
        : [...this.selectedIds, id]
    },
    openAdd(isBatch = false) {
      this.addMenuOpen = false
      if (!isBatch) {
        this.detailDialog = { mode: 'add', asset: null }
        return
      }
      this.editingId = null
      this.batchMode = true
      this.form = emptyAssetForm(this.rows.length + 1)
      this.formError = ''
      this.formOpen = true
    },
    openEdit(row) {
      this.detailDialog = { mode: 'edit', asset: row }
    },
    handleSaveDetailAsset(record, keepOpen) {
      if (this.detailDialog?.mode === 'edit') {
        this.rows = this.rows.map(r => (r.id === record.id ? record : r))
        this.toast = `Đã cập nhật tài sản "${record.name}" (${record.code}).`
        this.detailDialog = null
        return
      }
      this.rows = [record, ...this.rows]
      this.activeId = record.id
      this.pageIndex = 1
      this.toast = `Đã thêm mới tài sản "${record.name}" (${record.code}).`
      if (!keepOpen) {
        this.detailDialog = null
      }
    },
    duplicateRow(row) {
      const newId = `as-${Date.now()}`
      const copy = {
        ...row,
        id: newId,
        code: `${row.code}-COPY`,
        status: 'Chưa sử dụng',
      }
      this.rows = [copy, ...this.rows]
      this.activeId = newId
      this.toast = `Đã nhân bản tài sản ${row.code}.`
    },
    openImport(mode) {
      this.importMode = mode
      this.importStep = 1
      this.importFileName = 'Danh_sach_tai_san_mau.xlsx'
      this.importMenuOpen = false
      this.importOpen = true
    },
    handleSaveAsset(keepOpen = false) {
      const code = this.form.code.trim()
      const name = this.form.name.trim()
      if (!name) {
        this.formError = 'Vui lòng nhập Tên tài sản.'
        return
      }
      if (!code) {
        this.formError = 'Vui lòng nhập Mã tài sản.'
        return
      }
      const duplicate = this.rows.some(r => r.code.toLowerCase() === code.toLowerCase() && r.id !== this.editingId)
      if (duplicate) {
        this.formError = `Mã tài sản "${code}" đã tồn tại.`
        return
      }

      if (this.editingId) {
        this.rows = this.rows.map(r =>
          r.id === this.editingId
            ? {
                ...r,
                code,
                name,
                assetType: this.form.assetType,
                quantity: Math.max(1, Number(this.form.quantity) || 1),
                value: Math.max(0, Number(this.form.value) || 0),
                status: this.form.status,
                manager: this.form.manager.trim() || '-',
                managementUnit: this.form.managementUnit,
                location: this.form.location.trim() || '-',
                purchaseDate: this.form.purchaseDate.trim() || '-',
                contractNo: this.form.contractNo.trim() || '-',
                serialNo: this.form.serialNo.trim() || '-',
                origin: this.form.origin.trim() || '-',
                warrantyExpiry: this.form.warrantyExpiry.trim() || '-',
                note: this.form.note.trim(),
              }
            : r,
        )
        this.toast = `Đã cập nhật tài sản "${name}".`
        this.formOpen = false
        return
      }

      const count = this.batchMode ? Math.min(20, Math.max(2, Number(this.form.batchCount) || 2)) : 1
      const created = Array.from({ length: count }, (_, idx) => ({
        id: `as-${Date.now()}-${idx}`,
        code: count === 1 ? code : `${code}-${String(idx + 1).padStart(2, '0')}`,
        name,
        contractNo: this.form.contractNo.trim() || '-',
        assetType: this.form.assetType,
        quantity: Math.max(1, Number(this.form.quantity) || 1),
        value: Math.max(0, Number(this.form.value) || 0),
        status: this.form.status,
        manager: this.form.manager.trim() || 'Nguyễn Vân Anh ADMIN',
        managementUnit: this.form.managementUnit,
        location: this.form.location.trim() || '-',
        receivedDate: '-',
        syncAccounting: '',
        syncStatus: 'Chưa đồng bộ',
        usageTarget: '-',
        employeeUser: '-',
        departmentUser: '-',
        workUnit: '-',
        representative: '-',
        firstUsedDate: '-',
        serialNo: this.form.serialNo.trim() || '-',
        attachedComponents: '',
        origin: this.form.origin.trim() || '-',
        purchaseDate: this.form.purchaseDate.trim() || todayFormatted(),
        depreciationValue: this.form.value > 0 ? formatMoney(this.form.value) : '0',
        depreciationPeriod: '-',
        warrantyExpiry: this.form.warrantyExpiry.trim() || '-',
        attachments: '',
        note: this.form.note.trim(),
      }))

      this.rows = [...created, ...this.rows]
      this.activeId = created[0].id
      this.pageIndex = 1
      this.toast = count === 1 ? `Đã thêm tài sản "${name}" (${code}).` : `Đã thêm hàng loạt ${count} tài sản theo mã.`
      if (keepOpen) {
        this.form = emptyAssetForm(this.rows.length + count + 1)
        this.formError = ''
      } else {
        this.formOpen = false
      }
    },
    async confirmDeleteRow(target) {
      const ok = await messageBox.showDelete({
        title: 'Xóa tài sản',
        message: `Bạn có chắc chắn muốn xóa tài sản "${target.name}" (${target.code}) không?`,
      })
      if (!ok) return
      this.rows = this.rows.filter(r => r.id !== target.id)
      this.selectedIds = this.selectedIds.filter(id => id !== target.id)
      this.toast = `Đã xóa tài sản "${target.name}" (${target.code}).`
    },
    async handleBulkDelete() {
      const count = this.selectedIds.length
      if (!count) return
      const ok = await messageBox.showDelete({
        title: 'Xóa tài sản',
        message: `Bạn có chắc chắn muốn xóa ${count} tài sản đã chọn không?`,
      })
      if (!ok) return
      this.rows = this.rows.filter(r => !this.selectedIds.includes(r.id))
      this.selectedIds = []
      this.toast = `Đã xóa ${count} tài sản đã chọn.`
    },
    handleCompleteImport() {
      const stamp = Date.now()
      const imported = sampleImportRows.map((item, idx) => ({
        ...item,
        id: `imp-${stamp}-${idx}`,
      }))
      this.rows = [...imported, ...this.rows]
      this.activeId = imported[0].id
      this.pageIndex = 1
      this.importOpen = false
      this.toast = `Đã nhập khẩu thành công ${imported.length} tài sản từ ${this.importFileName}.`
    },
    handleSaveAiAsset() {
      const newId = `ai-${Date.now()}`
      const code = `AI-${String(this.rows.length + 1).padStart(4, '0')}`
      const created = {
        id: newId,
        code,
        name: 'Laptop Dell Latitude 5440',
        contractNo: 'HD-AI-2026/01',
        assetType: 'Laptop văn phòng',
        quantity: 1,
        value: 24500000,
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
        note: this.aiPrompt.trim(),
      }
      this.rows = [created, ...this.rows]
      this.activeId = newId
      this.pageIndex = 1
      this.aiOpen = false
      this.toast = `AI đã thêm mới tài sản "${created.name}" (${created.code}).`
    },
    handleExportCsv() {
      const headers = this.shownColumns.map(c => c.label)
      const csvRows = [
        headers.join(','),
        ...this.filtered.map(r => this.shownColumns.map(c => `"${String(r[c.key] ?? '').replace(/"/g, '""')}"`).join(',')),
      ]
      const blob = new Blob(['\ufeff' + csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'danh-sach-tai-san.csv'
      a.click()
      URL.revokeObjectURL(url)
      this.toast = `Đã xuất ${this.filtered.length} tài sản ra tệp CSV.`
    },
    onImportFileChange(e) {
      const file = e.target.files?.[0]
      if (file) this.importFileName = file.name
    },
    onSearchInput(e) {
      this.search = e.target.value
      this.pageIndex = 1
    },
    onStatusFilterChange(e) {
      this.statusFilter = e.target.value
      this.pageIndex = 1
    },
    onTypeFilterChange(e) {
      this.typeFilter = e.target.value
      this.pageIndex = 1
    },
    onUnitFilterChange(e) {
      this.unitFilter = e.target.value
      this.pageIndex = 1
    },
    onSyncFilterChange(e) {
      this.syncFilter = e.target.value
      this.pageIndex = 1
    },
    onPageSizeChange(e) {
      this.pageSize = Number(e.target.value)
      this.pageIndex = 1
    },
    resetToolbarFilters() {
      this.search = ''
      this.statusFilter = 'all'
      this.typeFilter = 'all'
      this.unitFilter = 'all'
      this.syncFilter = 'all'
      this.pageIndex = 1
      this.toast = 'Đã nạp lại danh sách tài sản.'
    },
    resetAdvancedFilters() {
      this.typeFilter = 'all'
      this.unitFilter = 'all'
      this.syncFilter = 'all'
      this.pageIndex = 1
    },
  },
}
</script>

<template>
  <section class="asset-list-page" aria-label="Tất cả tài sản">
    <div class="asset-list-head">
      <h1>Tất cả tài sản</h1>
      <div class="asset-list-head-right">
        <div class="al-view-tabs" role="tablist" aria-label="Chế độ xem tài sản">
          <button
            type="button"
            role="tab"
            :aria-selected="viewMode === 'list'"
            :class="'al-view-tab' + (viewMode === 'list' ? ' active' : '')"
            title="Xem dạng danh sách"
            aria-label="Xem dạng danh sách"
            @click="viewMode = 'list'"
          >
            <LayoutList :size="16" />
          </button>
          <button
            type="button"
            role="tab"
            :aria-selected="viewMode === 'detail'"
            :class="'al-view-tab' + (viewMode === 'detail' ? ' active' : '')"
            title="Xem dạng chi tiết"
            aria-label="Xem dạng chi tiết"
            @click="viewMode = 'detail'"
          >
            <PanelLeft :size="16" />
          </button>
          <button
            type="button"
            role="tab"
            :aria-selected="viewMode === 'group'"
            :class="'al-view-tab' + (viewMode === 'group' ? ' active' : '')"
            title="Xem dạng nhóm"
            aria-label="Xem dạng nhóm"
            @click="viewMode = 'group'"
          >
            <FolderTree :size="16" />
          </button>
        </div>

        <div ref="importWrapRef" :class="'al-split-outline' + (importMenuOpen ? ' open' : '')">
          <button type="button" class="al-split-outline-main" @click="openImport(importMenuOptions[0])">
            <Download :size="15" />
            <span>Nhập khẩu</span>
          </button>
          <button
            type="button"
            class="al-split-outline-caret"
            aria-label="Mở rộng tùy chọn nhập khẩu"
            :aria-expanded="importMenuOpen"
            @click="importMenuOpen = !importMenuOpen; addMenuOpen = false"
          >
            <ChevronDown :size="15" />
          </button>
          <div v-if="importMenuOpen" class="al-split-menu" role="menu">
            <button v-for="opt in importMenuOptions" :key="opt" type="button" role="menuitem" @click="openImport(opt)">
              <span>{{ opt }}</span>
            </button>
          </div>
        </div>

        <div ref="addWrapRef" class="al-split-ai">
          <button type="button" class="al-split-ai-main" :aria-expanded="addMenuOpen" @click="openAdd(false)">
            <span>Thêm tài sản</span>
            <span class="al-ai-badge">AI</span>
          </button>
          <button
            type="button"
            class="al-split-ai-caret"
            aria-label="Mở rộng tùy chọn thêm tài sản"
            :aria-expanded="addMenuOpen"
            @click="addMenuOpen = !addMenuOpen; importMenuOpen = false"
          >
            <ChevronDown :size="15" />
          </button>
          <div v-if="addMenuOpen" class="al-split-menu" role="menu">
            <button type="button" role="menuitem" class="al-menu-ai-item" @click="openAdd(true)">
              <Sparkles :size="16" class="al-menu-ai-icon" />
              <span>Thêm hàng loạt tài sản</span>
            </button>
            <button type="button" role="menuitem" @click="openAdd(false)">
              <Pencil :size="14" />
              <span>Tự nhập liệu</span>
            </button>
            <button
              type="button"
              role="menuitem"
              @click="addMenuOpen = false; aiExtracted = false; aiOpen = true"
            >
              <Sparkles :size="14" />
              <span>AI thêm mới tài sản</span>
            </button>
          </div>
        </div>

        <button
          type="button"
          class="al-more-btn"
          title="Khác"
          aria-label="Khác"
          @click="toast = 'Tùy chọn khác trên danh sách tài sản.'"
        >
          <Ellipsis :size="18" />
        </button>
      </div>
    </div>

    <div class="asset-list-card">
      <div ref="toolbarRef" class="asset-list-toolbar">
        <div class="asset-list-toolbar-left">
          <label class="search-input al-search-input">
            <Search :size="15" />
            <input
              type="search"
              :value="search"
              placeholder="Nhập tên, mã tài sản để tìm kiếm"
              aria-label="Tìm kiếm tài sản"
              @input="onSearchInput"
            />
          </label>

          <div class="al-status-filter">
            <select
              aria-label="Lọc theo tình trạng"
              :value="statusFilter"
              @change="onStatusFilterChange"
            >
              <option value="all">Tất cả tình trạng</option>
              <option v-for="st in assetStatuses" :key="st" :value="st">{{ st }}</option>
            </select>
            <ChevronDown :size="15" class="al-status-filter-caret" />
          </div>

          <div v-if="selectedIds.length > 0" class="bulk-bar">
            <span>Đã chọn <strong>{{ selectedIds.length }}</strong></span>
            <button type="button" class="bulk-clear-btn" @click="selectedIds = []">Bỏ chọn</button>
            <button type="button" class="bulk-delete-btn" @click="handleBulkDelete">
              <Trash2 :size="14" />
              <span>Xóa</span>
            </button>
          </div>
        </div>

        <div class="asset-list-toolbar-right">
          <button
            type="button"
            class="tool-square-btn"
            title="Nạp lại"
            aria-label="Nạp lại"
            @click="resetToolbarFilters"
          >
            <RotateCw :size="15" />
          </button>
          <button
            type="button"
            :class="'tool-square-btn' + (filterOpen || extraFilterCount > 0 ? ' active' : '')"
            title="Bộ lọc"
            aria-label="Bộ lọc"
            @click="filterOpen = !filterOpen; colsOpen = false"
          >
            <Filter :size="15" />
            <span v-if="extraFilterCount > 0" class="filter-dot" />
          </button>
          <button type="button" class="tool-square-btn" title="Xuất khẩu" aria-label="Xuất khẩu" @click="handleExportCsv">
            <Download :size="15" />
          </button>
          <button
            type="button"
            :class="'tool-square-btn' + (colsOpen ? ' active' : '')"
            title="Thiết lập"
            aria-label="Thiết lập"
            @click="colsOpen = !colsOpen; filterOpen = false"
          >
            <Settings :size="15" />
          </button>
        </div>

        <div v-if="filterOpen" class="toolbar-popover" role="dialog" aria-label="Bộ lọc nâng cao">
          <div class="toolbar-popover-head">
            <span>Bộ lọc nâng cao</span>
            <button type="button" class="icon-button" aria-label="Đóng bộ lọc" @click="filterOpen = false">
              <X :size="16" />
            </button>
          </div>
          <div class="toolbar-popover-body">
            <label>
              <span>Loại tài sản</span>
              <select :value="typeFilter" @change="onTypeFilterChange">
                <option value="all">Tất cả loại tài sản</option>
                <option v-for="t in assetTypeOptions" :key="t" :value="t">{{ t }}</option>
              </select>
            </label>
            <label>
              <span>Đơn vị quản lý</span>
              <select :value="unitFilter" @change="onUnitFilterChange">
                <option value="all">Tất cả đơn vị</option>
                <option v-for="u in unitOptions" :key="u" :value="u">{{ u }}</option>
              </select>
            </label>
            <label>
              <span>Trạng thái đồng bộ AMIS Kế toán</span>
              <select :value="syncFilter" @change="onSyncFilterChange">
                <option value="all">Tất cả</option>
                <option value="Chưa đồng bộ">Chưa đồng bộ</option>
                <option value="Đồng bộ lỗi">Đồng bộ lỗi</option>
                <option value="-">Không áp dụng (-)</option>
              </select>
            </label>
          </div>
          <div class="toolbar-popover-foot">
            <button type="button" class="button" @click="resetAdvancedFilters">
              Đặt lại
            </button>
            <button type="button" class="button primary" @click="filterOpen = false">Áp dụng</button>
          </div>
        </div>

        <CustomizeInterfaceDrawer :open="colsOpen" @close="colsOpen = false" @saved="msg => toast = msg" />
      </div>

      <div v-if="viewMode === 'list'" class="asset-list-table-wrap">
        <table class="asset-list-table">
          <thead>
            <tr>
              <th class="col-check">
                <input type="checkbox" :checked="allPageSelected" aria-label="Chọn tất cả tài sản trên trang" @change="toggleSelectAll" />
              </th>
              <th
                v-for="col in shownColumns"
                :key="col.key"
                :class="(col.numeric ? 'num' : '') + (col.key === 'code' ? ' col-sticky-code' : '')"
              >
                {{ col.label }}
              </th>
              <th class="col-actions" aria-label="Thao tác" />
            </tr>
          </thead>
          <tbody>
            <tr v-if="pageRows.length === 0">
              <td :colspan="shownColumns.length + 2" class="empty-table-cell">
                Không tìm thấy tài sản phù hợp với điều kiện lọc.
              </td>
            </tr>
            <tr
              v-for="row in pageRows"
              v-else
              :key="row.id"
              :class="selectedIds.includes(row.id) ? 'selected' : undefined"
              @click="activeId = row.id"
              @dblclick="openEdit(row)"
            >
              <td class="col-check" @click.stop>
                <input type="checkbox" :checked="selectedIds.includes(row.id)" :aria-label="`Chọn ${row.code}`" @change="toggleRow(row.id)" />
              </td>
              <td
                v-for="col in shownColumns"
                :key="col.key"
                :class="(col.numeric ? 'num' : '') + (col.key === 'code' ? ' col-sticky-code' : '')"
                :title="String(row[col.key] ?? '')"
              >
                <span v-if="col.key === 'code'" class="al-code-text">{{ row.code }}</span>
                <template v-else-if="col.key === 'value'">{{ formatMoney(row.value) }}</template>
                <span v-else-if="col.key === 'status'" :class="'al-status-pill ' + statusClassName(row.status)">
                  <span class="al-status-dot" />
                  {{ row.status }}
                </span>
                <template v-else-if="col.key === 'syncStatus'">
                  <span v-if="row.syncStatus === 'Đồng bộ lỗi'" class="al-sync-error">{{ row.syncStatus }}</span>
                  <span v-else-if="row.syncStatus === 'Chưa đồng bộ'" class="al-sync-pending">{{ row.syncStatus }}</span>
                  <template v-else>{{ row.syncStatus }}</template>
                </template>
                <template v-else-if="col.key === 'attachments'">
                  <span v-if="row.attachments" class="al-attach-badge"><Paperclip :size="13" />{{ row.attachments }}</span>
                </template>
                <template v-else>{{ row[col.key] }}</template>
              </td>
              <td class="col-actions" @click.stop>
                <div class="row-actions">
                  <button type="button" class="row-act-btn" title="Sửa" :aria-label="`Sửa ${row.code}`" @click="openEdit(row)">
                    <Pencil :size="13" />
                  </button>
                  <button type="button" class="row-act-btn" title="Nhân bản" :aria-label="`Nhân bản ${row.code}`" @click="duplicateRow(row)">
                    <Copy :size="13" />
                  </button>
                  <button type="button" class="row-act-btn danger" title="Xóa" :aria-label="`Xóa ${row.code}`" @click="confirmDeleteRow(row)">
                    <Trash2 :size="13" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-else-if="viewMode === 'detail'" class="al-detail-split">
        <div class="al-detail-list">
          <div v-if="pageRows.length === 0" class="empty-table-cell">Không tìm thấy tài sản phù hợp.</div>
          <button
            v-for="row in pageRows"
            v-else
            :key="row.id"
            type="button"
            :class="'al-detail-item' + (activeAsset?.id === row.id ? ' active' : '')"
            @click="activeId = row.id"
          >
            <div class="al-detail-item-top">
              <span class="al-detail-item-code">{{ row.code }}</span>
              <span :class="'al-status-pill ' + statusClassName(row.status)">
                <span class="al-status-dot" />
                {{ row.status }}
              </span>
            </div>
            <div class="al-detail-item-name">{{ row.name }}</div>
            <div class="al-detail-item-meta">
              <span>{{ row.assetType }}</span>
              <span>{{ row.location }}</span>
            </div>
          </button>
        </div>
        <div class="al-detail-pane">
          <template v-if="activeAsset">
            <div class="al-detail-pane-head">
              <div>
                <h2>{{ activeAsset.name }}</h2>
                <div class="al-detail-pane-sub">
                  <strong>{{ activeAsset.code }}</strong>
                  <span>•</span>
                  <span>{{ activeAsset.assetType }}</span>
                  <span :class="'al-status-pill ' + statusClassName(activeAsset.status)">
                    <span class="al-status-dot" />
                    {{ activeAsset.status }}
                  </span>
                </div>
              </div>
              <div :style="{ display: 'flex', gap: '8px' }">
                <button type="button" class="button" @click="openEdit(activeAsset)"><Pencil :size="14" /> Sửa</button>
                <button type="button" class="button" @click="confirmDeleteRow(activeAsset)"><Trash2 :size="14" /> Xóa</button>
              </div>
            </div>

            <div class="al-detail-section">
              <h3>Thông tin chung</h3>
              <div class="al-detail-grid">
                <div class="al-detail-field"><span>Mã tài sản</span><strong>{{ activeAsset.code }}</strong></div>
                <div class="al-detail-field"><span>Loại tài sản</span><strong>{{ activeAsset.assetType }}</strong></div>
                <div class="al-detail-field"><span>Số lượng</span><strong>{{ activeAsset.quantity }}</strong></div>
                <div class="al-detail-field"><span>Giá trị</span><strong>{{ formatMoney(activeAsset.value) }} ₫</strong></div>
                <div class="al-detail-field"><span>Số hợp đồng</span><strong>{{ activeAsset.contractNo }}</strong></div>
                <div class="al-detail-field"><span>Số serial</span><strong>{{ activeAsset.serialNo }}</strong></div>
                <div class="al-detail-field"><span>Ngày mua</span><strong>{{ activeAsset.purchaseDate }}</strong></div>
                <div class="al-detail-field"><span>Nguồn gốc</span><strong>{{ activeAsset.origin }}</strong></div>
              </div>
            </div>

            <div class="al-detail-section">
              <h3>Quản lý & Sử dụng</h3>
              <div class="al-detail-grid">
                <div class="al-detail-field"><span>Người quản lý</span><strong>{{ activeAsset.manager }}</strong></div>
                <div class="al-detail-field"><span>Đơn vị quản lý</span><strong>{{ activeAsset.managementUnit }}</strong></div>
                <div class="al-detail-field"><span>Vị trí tài sản</span><strong>{{ activeAsset.location }}</strong></div>
                <div class="al-detail-field"><span>Đối tượng sử dụng</span><strong>{{ activeAsset.usageTarget }}</strong></div>
                <div class="al-detail-field"><span>Nhân viên sử dụng</span><strong>{{ activeAsset.employeeUser }}</strong></div>
                <div class="al-detail-field"><span>Phòng ban sử dụng</span><strong>{{ activeAsset.departmentUser }}</strong></div>
                <div class="al-detail-field"><span>Ngày nhận</span><strong>{{ activeAsset.receivedDate }}</strong></div>
                <div class="al-detail-field"><span>Lần đầu sử dụng</span><strong>{{ activeAsset.firstUsedDate }}</strong></div>
              </div>
            </div>

            <div class="al-detail-section">
              <h3>Khấu hao, bảo hành & đồng bộ</h3>
              <div class="al-detail-grid">
                <div class="al-detail-field"><span>Giá trị tính khấu hao/phân bổ</span><strong>{{ activeAsset.depreciationValue }}</strong></div>
                <div class="al-detail-field"><span>Kỳ khấu hao/phân bổ</span><strong>{{ activeAsset.depreciationPeriod }}</strong></div>
                <div class="al-detail-field"><span>Hạn bảo hành</span><strong>{{ activeAsset.warrantyExpiry }}</strong></div>
                <div class="al-detail-field"><span>Trạng thái đồng bộ AMIS Kế toán</span><strong>{{ activeAsset.syncStatus }}</strong></div>
              </div>
            </div>
          </template>
          <div v-else class="empty-table-cell">Chọn một tài sản ở danh sách bên trái để xem chi tiết.</div>
        </div>
      </div>

      <div v-else class="asset-list-table-wrap">
        <table class="asset-list-table">
          <thead>
            <tr>
              <th class="col-check">
                <input type="checkbox" :checked="allPageSelected" aria-label="Chọn tất cả" @change="toggleSelectAll" />
              </th>
              <th class="col-sticky-code">Mã tài sản</th>
              <th>Tên tài sản</th>
              <th class="num">Số lượng</th>
              <th class="num">Giá trị</th>
              <th>Tình trạng</th>
              <th>Người quản lý</th>
              <th>Đơn vị quản lý</th>
              <th>Vị trí tài sản</th>
              <th>Ngày mua</th>
              <th class="col-actions" aria-label="Thao tác" />
            </tr>
          </thead>
          <tbody>
            <tr v-if="groupedRows.length === 0">
              <td :colspan="11" class="empty-table-cell">Không có dữ liệu phù hợp.</td>
            </tr>
            <template v-for="[groupName, items] in groupedRows" v-else :key="`grp-${groupName}`">
              <tr class="al-group-row">
                <td :colspan="11">
                  <button
                    type="button"
                    class="al-group-toggle"
                    @click="collapsedGroups = { ...collapsedGroups, [groupName]: !collapsedGroups[groupName] }"
                  >
                    <ChevronRight v-if="collapsedGroups[groupName]" :size="15" />
                    <ChevronDown v-else :size="15" />
                    <span>Loại tài sản: {{ groupName }}</span>
                    <span class="al-group-count">{{ items.length }}</span>
                  </button>
                </td>
              </tr>
              <template v-if="!collapsedGroups[groupName]">
                <tr
                  v-for="row in items"
                  :key="row.id"
                  :class="selectedIds.includes(row.id) ? 'selected' : undefined"
                  @dblclick="openEdit(row)"
                >
                  <td class="col-check">
                    <input type="checkbox" :checked="selectedIds.includes(row.id)" :aria-label="`Chọn ${row.code}`" @change="toggleRow(row.id)" />
                  </td>
                  <td class="col-sticky-code"><span class="al-code-text">{{ row.code }}</span></td>
                  <td>{{ row.name }}</td>
                  <td class="num">{{ row.quantity }}</td>
                  <td class="num">{{ formatMoney(row.value) }}</td>
                  <td>
                    <span :class="'al-status-pill ' + statusClassName(row.status)">
                      <span class="al-status-dot" />
                      {{ row.status }}
                    </span>
                  </td>
                  <td>{{ row.manager }}</td>
                  <td :title="row.managementUnit">{{ row.managementUnit }}</td>
                  <td>{{ row.location }}</td>
                  <td>{{ row.purchaseDate }}</td>
                  <td class="col-actions">
                    <div class="row-actions">
                      <button type="button" class="row-act-btn" title="Sửa" @click="openEdit(row)"><Pencil :size="13" /></button>
                      <button type="button" class="row-act-btn" title="Nhân bản" @click="duplicateRow(row)"><Copy :size="13" /></button>
                      <button type="button" class="row-act-btn danger" title="Xóa" @click="confirmDeleteRow(row)"><Trash2 :size="13" /></button>
                    </div>
                  </td>
                </tr>
              </template>
            </template>
          </tbody>
        </table>
      </div>

      <footer ref="footerRef" class="asset-list-footer">
        <div class="al-summary-strip">
          <div class="al-summary-block">
            <span>Tổng số bản ghi<strong>{{ formatMoney(summary.totalRecords) }}</strong></span>
          </div>
          <span class="al-summary-divider" aria-hidden="true" />
          <div class="al-summary-block">
            <span>Tổng TS<strong>{{ formatMoney(summary.totalAssets) }}</strong></span>
            <span>Tổng GTCL<strong>{{ formatMoney(summary.totalResidualValue) }}</strong></span>
          </div>
          <span class="al-summary-divider" aria-hidden="true" />
          <div class="al-summary-block">
            <span>Giá trị TS<strong>{{ formatMoney(summary.totalAssetValue) }}</strong></span>
            <span>Tổng giá trị HMLK<strong>{{ formatMoney(summary.totalAccumulatedDepreciation) }}</strong></span>
          </div>
          <span class="al-summary-divider" aria-hidden="true" />
          <button type="button" class="al-status-stats-btn" :aria-expanded="statsOpen" @click="statsOpen = !statsOpen">
            <BarChart3 :size="15" />
            <span>Thống kê theo tình trạng</span>
          </button>
        </div>

        <div v-if="statsOpen" class="al-stats-popover" role="dialog" aria-label="Thống kê theo tình trạng">
          <div class="toolbar-popover-head">
            <span>Thống kê theo tình trạng</span>
            <button type="button" class="icon-button" aria-label="Đóng" @click="statsOpen = false">
              <X :size="16" />
            </button>
          </div>
          <div>
            <div v-for="st in assetStatuses" :key="st" class="al-stats-row">
              <span :class="'al-status-pill ' + statusClassName(st)">
                <span class="al-status-dot" />
                {{ st }}
              </span>
              <strong>{{ statusCounts[st] }}</strong>
            </div>
          </div>
        </div>

        <div class="pagination-controls">
          <label class="page-size-select">
            <span>Số dòng/trang</span>
            <select :value="pageSize" aria-label="Số dòng trên trang" @change="onPageSizeChange">
              <option :value="20">20</option>
              <option :value="50">50</option>
              <option :value="100">100</option>
            </select>
          </label>
          <span class="page-range">{{ rangeStart }} - {{ rangeEnd }}</span>
          <div class="page-nav-btns">
            <button type="button" class="page-nav-btn" :disabled="safePage <= 1" aria-label="Trang đầu" @click="pageIndex = 1">
              <ChevronsLeft :size="16" />
            </button>
            <button type="button" class="page-nav-btn" :disabled="safePage <= 1" aria-label="Trang trước" @click="pageIndex = Math.max(1, pageIndex - 1)">
              <ChevronLeft :size="16" />
            </button>
            <button type="button" class="page-nav-btn" :disabled="safePage >= totalPages" aria-label="Trang sau" @click="pageIndex = Math.min(totalPages, pageIndex + 1)">
              <ChevronRight :size="16" />
            </button>
            <button type="button" class="page-nav-btn" :disabled="safePage >= totalPages" aria-label="Trang cuối" @click="pageIndex = totalPages">
              <ChevronsRight :size="16" />
            </button>
          </div>
        </div>
      </footer>
    </div>

    <AssetDetailDialog
      v-if="detailDialog"
      :mode="detailDialog.mode"
      :initial-asset="detailDialog.asset"
      :next-code="`TS-${String(rows.length + 1).padStart(4, '0')}`"
      :asset-type-options="assetTypeOptions"
      :existing-codes="rows.filter(r => r.id !== detailDialog?.asset?.id).map(r => r.code)"
      @save="handleSaveDetailAsset"
      @close="detailDialog = null"
    />

    <div v-if="formOpen" class="dialog-backdrop" role="presentation" @click="e => { if (e.target === e.currentTarget) formOpen = false }">
      <div class="dialog al-asset-dialog" role="dialog" aria-modal="true" aria-labelledby="al-asset-modal-title">
        <div class="dialog-header asset-type-dialog-head">
          <h2 id="al-asset-modal-title">
            {{ editingId ? 'Sửa thông tin tài sản' : batchMode ? 'Thêm hàng loạt tài sản theo mã' : 'Thêm tài sản' }}
          </h2>
          <button type="button" class="icon-button" aria-label="Đóng" @click="formOpen = false">
            <X :size="20" />
          </button>
        </div>
        <form @submit.prevent="handleSaveAsset(false)">
          <div class="asset-type-form-body">
            <div v-if="formError" class="banner danger" role="alert">{{ formError }}</div>
            <div class="al-form-grid">
              <div class="al-form-field">
                <label for="al-name">Tên tài sản <em class="req-star">*</em></label>
                <input id="al-name" v-model="form.name" class="at-input" placeholder="VD: Laptop Dell Latitude 5440" autofocus />
              </div>
              <div class="al-form-field">
                <label for="al-code">
                  {{ batchMode ? 'Tiền tố mã tài sản' : 'Mã tài sản' }} <em class="req-star">*</em>
                </label>
                <input id="al-code" v-model="form.code" class="at-input" placeholder="VD: TS-0021" />
              </div>

              <div class="al-form-field">
                <label for="al-type">Loại tài sản <em class="req-star">*</em></label>
                <select id="al-type" v-model="form.assetType" class="al-form-select">
                  <option v-for="t in assetTypeOptions" :key="t" :value="t">{{ t }}</option>
                </select>
              </div>
              <div class="al-form-field">
                <label for="al-status">Tình trạng</label>
                <select id="al-status" v-model="form.status" class="al-form-select">
                  <option v-for="st in assetStatuses" :key="st" :value="st">{{ st }}</option>
                </select>
              </div>

              <div v-if="batchMode" class="al-form-field">
                <label for="al-batch-count">Số lượng mã cần sinh</label>
                <input id="al-batch-count" v-model.number="form.batchCount" type="number" :min="2" :max="20" class="at-input" />
              </div>

              <div class="al-form-field">
                <label for="al-qty">Số lượng</label>
                <input id="al-qty" v-model.number="form.quantity" type="number" :min="1" class="at-input" />
              </div>
              <div class="al-form-field">
                <label for="al-value">Giá trị (VNĐ)</label>
                <input id="al-value" v-model.number="form.value" type="number" :min="0" :step="100000" class="at-input" />
              </div>

              <div class="al-form-field">
                <label for="al-unit">Đơn vị quản lý</label>
                <select id="al-unit" v-model="form.managementUnit" class="al-form-select">
                  <option v-for="u in unitOptions" :key="u" :value="u">{{ u }}</option>
                </select>
              </div>
              <div class="al-form-field">
                <label for="al-manager">Người quản lý</label>
                <input id="al-manager" v-model="form.manager" class="at-input" />
              </div>

              <div class="al-form-field">
                <label for="al-loc">Vị trí tài sản</label>
                <input id="al-loc" v-model="form.location" class="at-input" placeholder="VD: Kho tổng công ty" />
              </div>
              <div class="al-form-field">
                <label for="al-pdate">Ngày mua</label>
                <input id="al-pdate" v-model="form.purchaseDate" class="at-input" placeholder="dd/mm/yyyy" />
              </div>

              <div class="al-form-field">
                <label for="al-serial">Số serial</label>
                <input id="al-serial" v-model="form.serialNo" class="at-input" />
              </div>
              <div class="al-form-field">
                <label for="al-contract">Số hợp đồng</label>
                <input id="al-contract" v-model="form.contractNo" class="at-input" />
              </div>

              <div class="al-form-field span-2">
                <label for="al-note">Ghi chú</label>
                <textarea id="al-note" v-model="form.note" class="at-textarea" rows="2" placeholder="Nhập thông tin bổ sung về tài sản..." />
              </div>
            </div>
          </div>

          <div class="dialog-footer asset-type-dialog-foot">
            <button type="button" class="button at-cancel-btn" @click="formOpen = false">Hủy</button>
            <button v-if="!editingId" type="button" class="button" @click="handleSaveAsset(true)">Lưu và thêm mới</button>
            <button type="submit" class="button primary at-save-btn">Lưu</button>
          </div>
        </form>
      </div>
    </div>

    <div v-if="importOpen" class="dialog-backdrop" role="presentation" @click="e => { if (e.target === e.currentTarget) importOpen = false }">
      <div class="dialog al-import-dialog" role="dialog" aria-modal="true" aria-labelledby="al-import-title">
        <div class="dialog-header asset-type-dialog-head">
          <h2 id="al-import-title">{{ importMode }}</h2>
          <button type="button" class="icon-button" aria-label="Đóng" @click="importOpen = false">
            <X :size="20" />
          </button>
        </div>

        <div class="al-wizard-steps" aria-label="Các bước nhập khẩu">
          <div
            v-for="item in [
              { step: 1, label: 'Tải lên tệp' },
              { step: 2, label: 'Ghép trường' },
              { step: 3, label: 'Kiểm tra dữ liệu' },
              { step: 4, label: 'Kết quả' },
            ]"
            :key="item.step"
            :class="'al-wizard-step' + (importStep === item.step ? ' active' : importStep > item.step ? ' done' : '')"
          >
            <span class="al-wizard-num">
              <Check v-if="importStep > item.step" :size="13" />
              <template v-else>{{ item.step }}</template>
            </span>
            <span>{{ item.label }}</span>
          </div>
        </div>

        <div class="al-wizard-body">
          <template v-if="importStep === 1">
            <div :style="{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }">
              <span :style="{ fontSize: '13.5px', color: '#344054' }">
                Chọn tệp Excel (.xlsx, .xls) chứa danh sách tài sản cần nhập khẩu.
              </span>
              <button type="button" class="button" @click="toast = 'Đã tải tệp mẫu Danh_sach_tai_san_mau.xlsx'">
                <Download :size="14" /> Tải tệp mẫu
              </button>
            </div>

            <div class="al-dropzone" @click="$refs.fileInputRef?.click()">
              <div class="al-dropzone-icon"><Upload :size="22" /></div>
              <div class="al-dropzone-title">Kéo và thả tệp vào đây hoặc bấm để chọn tệp</div>
              <div class="al-dropzone-sub">Hỗ trợ định dạng .xlsx, .xls (tối đa 5MB)</div>
              <div v-if="importFileName" class="al-file-pill">
                <FileSpreadsheet :size="15" />
                <span>{{ importFileName }}</span>
              </div>
              <input ref="fileInputRef" type="file" accept=".xlsx,.xls,.csv" :style="{ display: 'none' }" @change="onImportFileChange" />
            </div>
          </template>

          <template v-else-if="importStep === 2">
            <p :style="{ fontSize: '13.5px', color: '#344054' }">
              Hệ thống đã tự động ghép các cột từ tệp <strong>{{ importFileName }}</strong> với trường thông tin trên AMIS Tài sản:
            </p>
            <table class="al-mini-table">
              <thead>
                <tr>
                  <th>Cột trên phần mềm</th>
                  <th>Cột trên tệp Excel</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="[sysCol, excelCol] in [
                    ['Mã tài sản (*)', 'Ma_tai_san'],
                    ['Tên tài sản (*)', 'Ten_tai_san'],
                    ['Loại tài sản (*)', 'Loai_tai_san'],
                    ['Số lượng', 'So_luong'],
                    ['Giá trị', 'Gia_tri'],
                    ['Vị trí tài sản', 'Vi_tri'],
                  ]"
                  :key="sysCol"
                >
                  <td>{{ sysCol }}</td>
                  <td><code>{{ excelCol }}</code></td>
                  <td :style="{ color: '#0b8454', fontWeight: 600 }">Đã ghép</td>
                </tr>
              </tbody>
            </table>
          </template>

          <template v-else-if="importStep === 3">
            <div class="bulk-bar" :style="{ justifyContent: 'space-between', width: '100%' }">
              <span>Tổng số dòng kiểm tra: <strong>3</strong></span>
              <span :style="{ color: '#0b8454', fontWeight: 650 }">Hợp lệ: 3 • Không hợp lệ: 0</span>
            </div>
            <table class="al-mini-table">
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
                <tr v-for="item in sampleImportRows" :key="item.code">
                  <td><strong>{{ item.code }}</strong></td>
                  <td>{{ item.name }}</td>
                  <td>{{ item.assetType }}</td>
                  <td>{{ formatMoney(item.value) }}</td>
                  <td :style="{ color: '#0b8454', fontWeight: 600 }">Hợp lệ</td>
                </tr>
              </tbody>
            </table>
          </template>

          <div v-else class="al-result-box">
            <CheckCircle2 :size="38" color="#0e9a62" />
            <h3>Sẵn sàng hoàn tất nhập khẩu</h3>
            <p :style="{ fontSize: '13.5px', color: '#344054' }">
              <strong>3 tài sản hợp lệ</strong> từ tệp <code>{{ importFileName }}</code> sẽ được thêm vào danh sách <strong>Tất cả tài sản</strong> với tình trạng <em>Chưa sử dụng</em>.
            </p>
          </div>
        </div>

        <div class="dialog-footer asset-type-dialog-foot">
          <button type="button" class="button at-cancel-btn" @click="importOpen = false">Hủy</button>
          <button v-if="importStep > 1" type="button" class="button" @click="importStep = importStep - 1">
            Quay lại
          </button>
          <button v-if="importStep < 4" type="button" class="button primary" @click="importStep = importStep + 1">
            Tiếp tục
          </button>
          <button v-else type="button" class="button primary" @click="handleCompleteImport">
            Hoàn thành nhập khẩu
          </button>
        </div>
      </div>
    </div>

    <div v-if="aiOpen" class="dialog-backdrop" role="presentation" @click="e => { if (e.target === e.currentTarget) aiOpen = false }">
      <div class="dialog al-asset-dialog" role="dialog" aria-modal="true" aria-labelledby="al-ai-title">
        <div class="dialog-header asset-type-dialog-head">
          <h2 id="al-ai-title" :style="{ display: 'inline-flex', alignItems: 'center', gap: '8px' }">
            <Sparkles :size="19" color="#0e9a62" />
            <span>AI thêm mới tài sản</span>
          </h2>
          <button type="button" class="icon-button" aria-label="Đóng" @click="aiOpen = false">
            <X :size="20" />
          </button>
        </div>
        <div class="asset-type-form-body">
          <div class="al-form-field">
            <label for="al-ai-prompt">Nhập mô tả tài sản hoặc tải hóa đơn/chứng từ để AI tự động trích xuất</label>
            <textarea
              id="al-ai-prompt"
              v-model="aiPrompt"
              class="at-textarea"
              rows="3"
              placeholder="VD: Mua 1 Laptop Dell Latitude 5440 giá 24.500.000đ cho Phòng CNTT..."
            />
          </div>

          <div :style="{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }">
            <span :style="{ fontSize: '12.5px', color: '#667085' }">
              Trợ lý MISA AVA tự động nhận diện Tên, Loại tài sản, Giá trị, Đơn vị & Vị trí.
            </span>
            <button type="button" class="button primary" @click="aiExtracted = true">
              <Sparkles :size="14" /> Trích xuất bằng AI
            </button>
          </div>

          <table v-if="aiExtracted" class="al-mini-table">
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
        </div>
        <div class="dialog-footer asset-type-dialog-foot">
          <button type="button" class="button at-cancel-btn" @click="aiOpen = false">Hủy</button>
          <button type="button" class="button primary" :disabled="!aiExtracted" @click="handleSaveAiAsset">
            Lưu tài sản
          </button>
        </div>
      </div>
    </div>

    <div v-if="toast" class="toast" role="status">
      {{ toast }}
      <button type="button" aria-label="Đóng thông báo" @click="toast = ''">
        <X :size="16" />
      </button>
    </div>
  </section>
</template>
