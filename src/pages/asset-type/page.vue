<template>
  <div class="asset-type-page">
    <div class="asset-type-head">
      <h1>Loại tài sản</h1>
      <div class="split-primary">
        <button
          type="button"
          class="split-primary-main"
          @click="addMenuOpen = false; dialogState = { mode: 'create' }"
        >
          <Plus :size="16" />
          <span>Thêm loại tài sản</span>
        </button>
        <button
          type="button"
          class="split-primary-caret"
          aria-label="Thêm tùy chọn"
          :aria-expanded="addMenuOpen"
          @click="addMenuOpen = !addMenuOpen"
        >
          <ChevronDown :size="15" />
        </button>
        <div v-if="addMenuOpen" class="split-primary-menu">
          <button
            type="button"
            @click="addMenuOpen = false; notice = 'Chức năng nhập khẩu loại tài sản từ Excel sẵn sàng.'"
          >
            <Upload :size="14" />
            <span>Nhập khẩu từ Excel</span>
          </button>
        </div>
      </div>
    </div>

    <section class="asset-type-card" aria-label="Danh sách loại tài sản">
      <div class="asset-type-toolbar">
        <div class="asset-type-toolbar-left">
          <label class="search asset-type-search">
            <Search :size="15" />
            <input
              type="search"
              :value="search"
              placeholder="Nhập mã, tên loại tài sản để tìm kiếm"
              aria-label="Tìm kiếm loại tài sản"
              @input="search = $event.target.value; page = 1"
            />
            <button v-if="search" type="button" aria-label="Xóa tìm kiếm" @click="search = ''; page = 1">
              <X :size="14" />
            </button>
          </label>

          <div v-if="selectedIds.size > 0" class="bulk-bar">
            <span>Đã chọn <strong>{{ selectedIds.size }}</strong></span>
            <button type="button" class="bulk-clear-btn" @click="selectedIds = new Set()">Bỏ chọn</button>
            <button
              type="button"
              class="bulk-delete-btn"
              @click="confirmDelete(rows.filter(r => selectedIds.has(r.id)))"
            >
              <Trash2 :size="13" />
              <span>Xóa</span>
            </button>
          </div>
        </div>

        <div class="asset-type-toolbar-right">
          <button
            type="button"
            class="tool-square-btn"
            title="Nạp lại dữ liệu"
            aria-label="Nạp lại dữ liệu"
            @click="notice = 'Đã nạp lại danh sách Loại tài sản.'"
          >
            <RotateCw :size="15" />
          </button>

          <button
            type="button"
            :class="'tool-square-btn' + (filterOpen || hasActiveFilter ? ' active' : '')"
            title="Bộ lọc"
            aria-label="Bộ lọc"
            :aria-expanded="filterOpen"
            @click="filterOpen = !filterOpen; columnsOpen = false"
          >
            <Filter :size="15" />
            <span v-if="hasActiveFilter" class="filter-dot" />
          </button>

          <button
            type="button"
            class="tool-square-btn"
            title="Xuất khẩu"
            aria-label="Xuất khẩu"
            @click="exportCsv"
          >
            <Download :size="15" />
          </button>

          <button
            type="button"
            :class="'tool-square-btn' + (columnsOpen ? ' active' : '')"
            title="Tùy chỉnh cột"
            aria-label="Tùy chỉnh cột"
            :aria-expanded="columnsOpen"
            @click="columnsOpen = !columnsOpen; filterOpen = false"
          >
            <Settings :size="15" />
          </button>
        </div>

        <div v-if="filterOpen" class="toolbar-popover">
          <div class="toolbar-popover-head">
            <span>Lọc loại tài sản</span>
            <button type="button" class="icon-button" aria-label="Đóng" @click="filterOpen = false">
              <X :size="16" />
            </button>
          </div>
          <div class="toolbar-popover-body">
            <label>
              <span>Nhóm tài sản</span>
              <select :value="groupFilter" @change="groupFilter = $event.target.value; page = 1">
                <option value="all">Tất cả</option>
                <option v-for="opt in groups" :key="opt.id" :value="opt.name">{{ opt.name }}</option>
              </select>
            </label>
            <label>
              <span>Cách quản lý</span>
              <select :value="modeFilter" @change="modeFilter = $event.target.value; page = 1">
                <option value="all">Tất cả</option>
                <option value="Quản lý theo mã">Quản lý theo mã</option>
                <option value="Quản lý theo số lượng">Quản lý theo số lượng</option>
              </select>
            </label>
            <label>
              <span>Trạng thái</span>
              <select :value="statusFilter" @change="statusFilter = $event.target.value; page = 1">
                <option value="all">Tất cả</option>
                <option value="Đang theo dõi">Đang theo dõi</option>
                <option value="Ngừng sử dụng">Ngừng sử dụng</option>
              </select>
            </label>
          </div>
          <div class="toolbar-popover-foot">
            <button
              type="button"
              class="button"
              @click="groupFilter = 'all'; modeFilter = 'all'; statusFilter = 'all'; page = 1"
            >
              Bỏ lọc
            </button>
            <button type="button" class="button primary" @click="filterOpen = false">Áp dụng</button>
          </div>
        </div>

        <div v-if="columnsOpen" class="toolbar-popover">
          <div class="toolbar-popover-head">
            <span>Tùy chỉnh cột hiển thị</span>
            <button type="button" class="icon-button" aria-label="Đóng" @click="columnsOpen = false">
              <X :size="16" />
            </button>
          </div>
          <div class="toolbar-popover-body">
            <label v-for="col in allColumns" :key="col.key" class="col-toggle-row">
              <input
                type="checkbox"
                :checked="visibleCols[col.key]"
                :disabled="col.key === 'code' || col.key === 'name'"
                @change="visibleCols = { ...visibleCols, [col.key]: !visibleCols[col.key] }"
              />
              <span>{{ col.label }}</span>
            </label>
          </div>
        </div>
      </div>

      <div class="asset-type-table-wrap">
        <table class="asset-type-table">
          <thead>
            <tr>
              <th class="col-check">
                <input
                  type="checkbox"
                  :checked="allPageSelected"
                  aria-label="Chọn tất cả dòng trên trang"
                  @change="toggleSelectAllPage"
                />
              </th>
              <th v-for="col in activeColumns" :key="col.key" :class="col.numeric ? 'num' : undefined">
                {{ col.label }}
              </th>
              <th class="col-actions" aria-label="Thao tác" />
            </tr>
          </thead>
          <tbody>
            <tr v-if="pageRows.length === 0">
              <td :colspan="activeColumns.length + 2" class="empty-table-cell">
                Không tìm thấy loại tài sản phù hợp.
              </td>
            </tr>
            <tr
              v-for="row in pageRows"
              v-else
              :key="row.id"
              :class="activeRowId === row.id || selectedIds.has(row.id) ? 'selected' : undefined"
              @click="activeRowId = row.id"
            >
              <td class="col-check" @click.stop>
                <input
                  type="checkbox"
                  :checked="selectedIds.has(row.id)"
                  :aria-label="`Chọn ${row.name}`"
                  @change="toggleRowSelect(row.id)"
                />
              </td>
              <td
                v-for="col in activeColumns"
                :key="col.key"
                :class="(col.numeric ? 'num' : '') + (col.key === 'status' && row.status === 'Ngừng sử dụng' ? ' status-inactive' : '')"
                :title="String(row[col.key])"
              >
                {{ row[col.key] }}
              </td>
              <td class="col-actions" @click.stop>
                <div class="row-actions">
                  <button
                    type="button"
                    class="row-act-btn"
                    title="Sửa"
                    :aria-label="`Sửa ${row.name}`"
                    @click="dialogState = { mode: 'edit', row }"
                  >
                    <Pencil :size="13" />
                  </button>
                  <button
                    type="button"
                    class="row-act-btn"
                    title="Nhân bản"
                    :aria-label="`Nhân bản ${row.name}`"
                    @click="dialogState = { mode: 'duplicate', row }"
                  >
                    <Copy :size="13" />
                  </button>
                  <button
                    type="button"
                    class="row-act-btn danger"
                    title="Xóa"
                    :aria-label="`Xóa ${row.name}`"
                    @click="confirmDelete([row])"
                  >
                    <Trash2 :size="13" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <footer class="asset-type-footer">
        <div class="data-annotation">
          Tổng số: <strong>{{ filteredRows.length }}</strong>
        </div>
        <div class="pagination-controls">
          <label class="page-size-select">
            <span>Số dòng/trang</span>
            <select :value="pageSize" @change="pageSize = Number($event.target.value); page = 1">
              <option :value="10">10</option>
              <option :value="20">20</option>
              <option :value="50">50</option>
              <option :value="100">100</option>
            </select>
          </label>
          <span class="page-range">{{ rangeStart }} - {{ rangeEnd }}</span>
          <div class="page-nav-btns">
            <button type="button" class="page-nav-btn" :disabled="safePage <= 1" aria-label="Trang đầu" @click="page = 1">
              <ChevronsLeft :size="15" />
            </button>
            <button type="button" class="page-nav-btn" :disabled="safePage <= 1" aria-label="Trang trước" @click="page = Math.max(1, page - 1)">
              <ChevronLeft :size="15" />
            </button>
            <button type="button" class="page-nav-btn" :disabled="safePage >= totalPages" aria-label="Trang sau" @click="page = Math.min(totalPages, page + 1)">
              <ChevronRight :size="15" />
            </button>
            <button type="button" class="page-nav-btn" :disabled="safePage >= totalPages" aria-label="Trang cuối" @click="page = totalPages">
              <ChevronsRight :size="15" />
            </button>
          </div>
        </div>
      </footer>
    </section>

    <AssetTypeDialog
      v-if="dialogState"
      :mode="dialogState.mode"
      :initial="dialogState.row"
      :groups="groups"
      :existing-codes="existingCodes"
      @create-group="handleCreateGroup"
      @save="handleSave"
      @close="dialogState = null"
    />

    <div v-if="notice" class="toast" role="status">
      <span>{{ notice }}</span>
      <button type="button" aria-label="Đóng thông báo" @click="notice = ''"><X :size="15" /></button>
    </div>
  </div>
</template>

<script>
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Copy,
  Download,
  Filter,
  Pencil,
  Plus,
  RotateCw,
  Search,
  Settings,
  Trash2,
  Upload,
  X,
} from 'lucide-vue-next'
import messageBox from '@/commons/messageBox'
import AssetTypeDialog from './components/AssetTypeDialog.vue'
import { initialAssetGroups, initialAssetTypes } from './catalog-data'
import '@/assets/styles/catalog.css'
import './asset-type.css'

const ALL_COLUMNS = [
  { key: 'code', label: 'Mã loại tài sản' },
  { key: 'name', label: 'Tên loại tài sản' },
  { key: 'group', label: 'Nhóm tài sản' },
  { key: 'managementMode', label: 'Cách quản lý' },
  { key: 'quantity', label: 'Số lượng', numeric: true },
  { key: 'unused', label: 'Chưa sử dụng', numeric: true },
  { key: 'inUse', label: 'Đang sử dụng', numeric: true },
  { key: 'repairMaintenance', label: 'Sửa chữa bảo dưỡng', numeric: true },
  { key: 'lostDisposed', label: 'Mất, hủy, thanh lý', numeric: true },
  { key: 'broken', label: 'Hỏng', numeric: true },
  { key: 'status', label: 'Trạng thái' },
]

export default {
  name: 'AssetTypePage',
  components: {
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    Copy,
    Download,
    Filter,
    Pencil,
    Plus,
    RotateCw,
    Search,
    Settings,
    Trash2,
    Upload,
    X,
    AssetTypeDialog,
  },
  data() {
    return {
      allColumns: ALL_COLUMNS,
      rows: initialAssetTypes,
      groups: initialAssetGroups,
      search: '',
      activeRowId: 'at-1',
      selectedIds: new Set(),
      page: 1,
      pageSize: 20,
      addMenuOpen: false,
      filterOpen: false,
      columnsOpen: false,
      groupFilter: 'all',
      modeFilter: 'all',
      statusFilter: 'all',
      visibleCols: Object.fromEntries(ALL_COLUMNS.map(c => [c.key, true])),
      dialogState: null,
      notice: '',
      noticeTimer: null,
    }
  },
  computed: {
    filteredRows() {
      const q = this.search.trim().toLowerCase()
      return this.rows.filter(row => {
        if (q && !row.code.toLowerCase().includes(q) && !row.name.toLowerCase().includes(q) && !row.group.toLowerCase().includes(q)) {
          return false
        }
        if (this.groupFilter !== 'all' && row.group !== this.groupFilter) return false
        if (this.modeFilter !== 'all' && row.managementMode !== this.modeFilter) return false
        if (this.statusFilter !== 'all' && row.status !== this.statusFilter) return false
        return true
      })
    },
    totalPages() {
      return Math.max(1, Math.ceil(this.filteredRows.length / this.pageSize))
    },
    safePage() {
      return Math.min(this.page, this.totalPages)
    },
    startIndex() {
      return (this.safePage - 1) * this.pageSize
    },
    pageRows() {
      return this.filteredRows.slice(this.startIndex, this.startIndex + this.pageSize)
    },
    rangeStart() {
      return this.filteredRows.length === 0 ? 0 : this.startIndex + 1
    },
    rangeEnd() {
      return Math.min(this.filteredRows.length, this.startIndex + this.pageSize)
    },
    existingCodes() {
      return new Set(this.rows.map(r => r.code.toUpperCase()))
    },
    hasActiveFilter() {
      return this.groupFilter !== 'all' || this.modeFilter !== 'all' || this.statusFilter !== 'all'
    },
    allPageSelected() {
      return this.pageRows.length > 0 && this.pageRows.every(r => this.selectedIds.has(r.id))
    },
    activeColumns() {
      return this.allColumns.filter(col => this.visibleCols[col.key])
    },
  },
  watch: {
    notice(val) {
      window.clearTimeout(this.noticeTimer)
      if (!val) return
      this.noticeTimer = window.setTimeout(() => {
        this.notice = ''
      }, 3000)
    },
  },
  beforeUnmount() {
    window.clearTimeout(this.noticeTimer)
  },
  methods: {
    toggleSelectAllPage() {
      const next = new Set(this.selectedIds)
      if (this.allPageSelected) {
        for (const r of this.pageRows) next.delete(r.id)
      } else {
        for (const r of this.pageRows) next.add(r.id)
      }
      this.selectedIds = next
    },
    toggleRowSelect(id) {
      const next = new Set(this.selectedIds)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      this.selectedIds = next
    },
    handleSave(data, keepOpen) {
      if (this.dialogState?.mode === 'edit' && this.dialogState.row) {
        const editId = this.dialogState.row.id
        this.rows = this.rows.map(item => (item.id === editId ? { ...data, id: editId } : item))
        this.notice = `Đã cập nhật loại tài sản "${data.name}".`
        this.dialogState = null
      } else {
        const created = { ...data, id: 'at-' + Date.now() }
        this.rows = [created, ...this.rows]
        this.activeRowId = created.id
        this.page = 1
        this.notice = `Đã thêm loại tài sản "${data.name}".`
        if (!keepOpen) this.dialogState = null
      }
    },
    async confirmDelete(targets) {
      const msg =
        targets.length === 1
          ? `Bạn có chắc chắn muốn xóa loại tài sản ${targets[0].name} (${targets[0].code}) không?`
          : `Bạn có chắc chắn muốn xóa ${targets.length} loại tài sản đã chọn không?`
      const ok = await messageBox.showDelete({
        title: 'Xác nhận xóa',
        message: msg,
      })
      if (!ok) return
      const ids = new Set(targets.map(r => r.id))
      this.rows = this.rows.filter(r => !ids.has(r.id))
      const next = new Set(this.selectedIds)
      for (const id of ids) next.delete(id)
      this.selectedIds = next
      this.notice = targets.length === 1 ? `Đã xóa loại tài sản "${targets[0].name}".` : `Đã xóa ${targets.length} loại tài sản.`
    },
    exportCsv() {
      const header = this.activeColumns.map(c => c.label).join(',')
      const body = this.filteredRows
        .map(row => this.activeColumns.map(col => `"${String(row[col.key]).replace(/"/g, '""')}"`).join(','))
        .join('\n')
      const blob = new Blob(['\uFEFF' + header + '\n' + body], { type: 'text/csv;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'loai-tai-san.csv'
      link.click()
      URL.revokeObjectURL(url)
      this.notice = `Đã xuất ${this.filteredRows.length} dòng ra tệp loai-tai-san.csv.`
    },
    handleCreateGroup(data, cb) {
      const created = { ...data, id: 'grp-' + Date.now() }
      this.groups = [...this.groups, created]
      cb(created)
    },
  },
}
</script>
