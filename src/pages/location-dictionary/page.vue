<template>
  <section class="loc-page" aria-label="Vị trí tài sản">
    <div class="asset-type-head">
      <h1>Vị trí tài sản</h1>
      <div ref="addWrapRef" class="split-primary">
        <button type="button" class="split-primary-main" @click="openAdd">
          <Plus :size="16" />
          <span>Thêm mới</span>
        </button>
        <button
          type="button"
          class="split-primary-caret"
          aria-label="Mở rộng tùy chọn thêm mới"
          :aria-expanded="addMenuOpen"
          @click="addMenuOpen = !addMenuOpen"
        >
          <ChevronDown :size="15" />
        </button>
        <div v-if="addMenuOpen" class="split-primary-menu" role="menu">
          <button type="button" role="menuitem" @click="openAdd">
            <Plus :size="14" />
            <span>Thêm vị trí</span>
          </button>
          <button
            type="button"
            role="menuitem"
            @click="addMenuOpen = false; toast = 'Chức năng Nhập khẩu danh mục vị trí tài sản từ Excel.'"
          >
            <Upload :size="14" />
            <span>Nhập khẩu</span>
          </button>
        </div>
      </div>
    </div>

    <div class="asset-type-card">
      <div ref="toolbarRef" class="asset-type-toolbar">
        <div class="asset-type-toolbar-left">
          <label class="search-input loc-search">
            <Search :size="15" />
            <input
              type="search"
              :value="search"
              placeholder="Tìm kiếm theo mã vị trí, tên vị trí, đơn vị quản lý"
              aria-label="Tìm kiếm vị trí tài sản"
              @input="search = $event.target.value; pageIndex = 1"
            />
          </label>
          <div v-if="selectedIds.length > 0" class="bulk-bar">
            <span>Đã chọn <strong>{{ selectedIds.length }}</strong></span>
            <button type="button" class="bulk-clear-btn" @click="selectedIds = []">Bỏ chọn</button>
            <button type="button" class="bulk-delete-btn" @click="handleBulkDelete">
              <Trash2 :size="14" />
              <span>Xóa</span>
            </button>
          </div>
        </div>

        <div class="asset-type-toolbar-right">
          <button
            type="button"
            class="tool-square-btn"
            title="Nạp lại"
            aria-label="Nạp lại"
            @click="search = ''; unitFilter = 'all'; statusFilter = 'all'; pageIndex = 1; toast = 'Đã nạp lại danh sách vị trí tài sản.'"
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
            title="Tùy chỉnh cột"
            aria-label="Tùy chỉnh cột"
            @click="colsOpen = !colsOpen; filterOpen = false"
          >
            <Settings :size="15" />
          </button>
        </div>

        <div v-if="filterOpen" class="toolbar-popover" role="dialog" aria-label="Bộ lọc vị trí tài sản">
          <div class="toolbar-popover-head">
            <span>Bộ lọc</span>
            <button type="button" class="icon-button" aria-label="Đóng" @click="filterOpen = false">
              <X :size="16" />
            </button>
          </div>
          <div class="toolbar-popover-body">
            <label>
              <span>Đơn vị quản lý</span>
              <select :value="unitFilter" @change="unitFilter = $event.target.value; pageIndex = 1">
                <option value="all">Tất cả đơn vị</option>
                <option v-for="u in allUnits" :key="u" :value="u">{{ u }}</option>
              </select>
            </label>
            <label>
              <span>Trạng thái</span>
              <select :value="statusFilter" @change="statusFilter = $event.target.value; pageIndex = 1">
                <option value="all">Tất cả trạng thái</option>
                <option value="Đang theo dõi">Đang theo dõi</option>
                <option value="Ngừng theo dõi">Ngừng theo dõi</option>
              </select>
            </label>
          </div>
          <div class="toolbar-popover-foot">
            <button type="button" class="button" @click="unitFilter = 'all'; statusFilter = 'all'; pageIndex = 1">Đặt lại</button>
            <button type="button" class="button primary" @click="filterOpen = false">Áp dụng</button>
          </div>
        </div>

        <div v-if="colsOpen" class="toolbar-popover" role="dialog" aria-label="Tùy chỉnh cột">
          <div class="toolbar-popover-head">
            <span>Tùy chỉnh cột</span>
            <button type="button" class="icon-button" aria-label="Đóng" @click="colsOpen = false">
              <X :size="16" />
            </button>
          </div>
          <div class="toolbar-popover-body">
            <label v-for="col in allColumns" :key="col.key" class="col-toggle-row">
              <input
                type="checkbox"
                :checked="visibleCols[col.key]"
                :disabled="col.key === 'name'"
                @change="visibleCols = { ...visibleCols, [col.key]: $event.target.checked }"
              />
              <span>{{ col.label }}</span>
            </label>
          </div>
          <div class="toolbar-popover-foot">
            <button type="button" class="button" @click="visibleCols = { ...defaultVisibleCols }">Mặc định</button>
            <button type="button" class="button primary" @click="colsOpen = false">Lưu</button>
          </div>
        </div>
      </div>

      <div class="asset-type-table-wrap">
        <table class="loc-table">
          <thead>
            <tr>
              <th class="col-check">
                <input type="checkbox" :checked="allPageSelected" aria-label="Chọn tất cả" @change="toggleSelectAll" />
              </th>
              <th v-for="col in shownCols" :key="col.key">{{ col.label }}</th>
              <th class="col-actions" aria-label="Thao tác" />
            </tr>
          </thead>
          <tbody>
            <tr v-if="pageRows.length === 0">
              <td :colspan="shownCols.length + 2" class="empty-table-cell">
                Không tìm thấy vị trí tài sản phù hợp.
              </td>
            </tr>
            <tr
              v-for="{ item, depth, hasChildren } in pageRows"
              v-else
              :key="item.id"
              :class="selectedIds.includes(item.id) ? 'selected' : undefined"
              @dblclick="openEdit(item)"
            >
              <td class="col-check">
                <input
                  type="checkbox"
                  :checked="selectedIds.includes(item.id)"
                  :aria-label="`Chọn ${item.name}`"
                  @change="toggleRow(item.id)"
                />
              </td>
              <td v-if="visibleCols.name" :title="item.name">
                <span class="loc-name-cell" :style="{ paddingLeft: `${depth * 22}px` }">
                  <button
                    v-if="hasChildren"
                    type="button"
                    class="loc-tree-btn"
                    :aria-expanded="Boolean(expandedIds[item.id])"
                    :aria-label="expandedIds[item.id] ? `Thu gọn ${item.name}` : `Mở rộng ${item.name}`"
                    @click="expandedIds = { ...expandedIds, [item.id]: !expandedIds[item.id] }"
                  >
                    <ChevronDown v-if="expandedIds[item.id]" :size="14" />
                    <ChevronRight v-else :size="14" />
                  </button>
                  <span v-else class="loc-tree-spacer" />
                  <span>{{ item.name }}</span>
                </span>
              </td>
              <td v-if="visibleCols.code">{{ item.code }}</td>
              <td v-if="visibleCols.manage">{{ manageLabel(item) }}</td>
              <td v-if="visibleCols.parent">
                {{ item.parentId ? (byId.get(item.parentId)?.name || '-') : (item.parentLabel || '-') }}
              </td>
              <td v-if="visibleCols.managementUnit" :title="item.managementUnit">{{ item.managementUnit }}</td>
              <td v-if="visibleCols.status">
                <span class="loc-status-cell">
                  <span :class="'loc-status-dot ' + (item.status === 'Đang theo dõi' ? 'active' : 'inactive')" />
                  <span :class="'loc-status-text ' + (item.status === 'Đang theo dõi' ? 'active' : 'inactive')">
                    {{ item.status }}
                  </span>
                </span>
              </td>
              <td class="col-actions">
                <div class="row-actions">
                  <button type="button" class="row-act-btn" title="Sửa" :aria-label="`Sửa ${item.name}`" @click="openEdit(item)">
                    <Pencil :size="13" />
                  </button>
                  <button type="button" class="row-act-btn" title="Nhân bản" :aria-label="`Nhân bản ${item.name}`" @click="duplicateItem(item)">
                    <Copy :size="13" />
                  </button>
                  <button type="button" class="row-act-btn danger" title="Xóa" :aria-label="`Xóa ${item.name}`" @click="confirmDelete(item)">
                    <Trash2 :size="13" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <footer class="asset-type-footer">
        <div>Tổng số: <strong>{{ displayRows.length }}</strong></div>
        <div class="pagination-controls">
          <label class="page-size-select">
            <span>Số dòng/trang</span>
            <select :value="pageSize" @change="pageSize = Number($event.target.value); pageIndex = 1">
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

    <div v-if="formOpen" class="dialog-backdrop" role="presentation" @click="e => { if (e.target === e.currentTarget) formOpen = false }">
      <div class="dialog asset-type-dialog" role="dialog" aria-modal="true" aria-labelledby="loc-modal-title">
        <div class="dialog-header asset-type-dialog-head">
          <h2 id="loc-modal-title">{{ editingId ? 'Sửa vị trí tài sản' : 'Thêm mới vị trí' }}</h2>
          <button type="button" class="icon-button" aria-label="Đóng" @click="formOpen = false">
            <X :size="20" />
          </button>
        </div>
        <form @submit.prevent="handleSave(false)">
          <div class="asset-type-form-body">
            <div v-if="formError" class="banner danger" role="alert">{{ formError }}</div>

            <div class="at-form-row">
              <label for="loc-name">Tên vị trí <em class="req-star">*</em></label>
              <input id="loc-name" v-model="form.name" class="at-input" placeholder="VD: Phòng 301" autofocus />
            </div>

            <div class="at-form-row">
              <label for="loc-code">Mã vị trí <em class="req-star">*</em></label>
              <input id="loc-code" v-model="form.code" class="at-input" placeholder="VD: P301" />
            </div>

            <div class="at-form-row">
              <label for="loc-parent">Thuộc</label>
              <select id="loc-parent" v-model="form.parentId" class="at-input">
                <option value="">(Không thuộc vị trí cha)</option>
                <option v-for="r in rows.filter(r => r.id !== editingId && !r.parentId)" :key="r.id" :value="r.id">
                  {{ r.code }} - {{ r.name }}
                </option>
              </select>
            </div>

            <div class="at-form-row">
              <span class="at-label">Quản lý</span>
              <div class="loc-check-group">
                <label :class="'loc-check-item' + (editingId ? ' disabled' : '')">
                  <input v-model="form.manageAsset" type="checkbox" :disabled="Boolean(editingId)" />
                  <span>Tài sản</span>
                </label>
                <label :class="'loc-check-item' + (editingId ? ' disabled' : '')">
                  <input v-model="form.manageSupply" type="checkbox" :disabled="Boolean(editingId)" />
                  <span>Vật tư</span>
                </label>
              </div>
            </div>

            <div class="at-form-row">
              <label for="loc-unit">Đơn vị quản lý <em class="req-star">*</em></label>
              <select id="loc-unit" v-model="form.managementUnit" class="at-input">
                <option v-for="u in allUnits" :key="u" :value="u">{{ u }}</option>
              </select>
            </div>

            <div class="at-form-row align-top">
              <label for="loc-note">Ghi chú</label>
              <textarea id="loc-note" v-model="form.note" class="at-textarea" rows="3" />
            </div>

            <div v-if="editingId" class="at-form-row">
              <span />
              <label class="loc-check-item">
                <input v-model="form.inactive" type="checkbox" />
                <span>Ngừng theo dõi</span>
              </label>
            </div>
          </div>

          <div class="dialog-footer asset-type-dialog-foot">
            <button type="button" class="button at-cancel-btn" @click="formOpen = false">Hủy</button>
            <button v-if="!editingId" type="button" class="button" @click="handleSave(true)">Lưu và thêm mới</button>
            <button type="submit" class="button primary at-save-btn">Lưu</button>
          </div>
        </form>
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
import './location-dictionary.css'

const ALL_COLUMNS = [
  { key: 'name', label: 'Tên vị trí' },
  { key: 'code', label: 'Mã vị trí' },
  { key: 'manage', label: 'Quản lý' },
  { key: 'parent', label: 'Thuộc' },
  { key: 'managementUnit', label: 'Đơn vị quản lý' },
  { key: 'status', label: 'Trạng thái' },
]

const DEFAULT_VISIBLE_COLS = {
  name: true,
  code: true,
  manage: true,
  parent: true,
  managementUnit: true,
  status: true,
}

const UNIT_OPTIONS = [
  'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)',
  'Văn phòng Test Đồng bộ',
  'ĐƠN VỊ PDMANH 1 2 3 4 5 6 7',
  'CÔNG TY CỔ PHẦN GAS PHÚ THỌ',
  'Đơn vị cung cấp trâu gác bếp',
]

const INITIAL_LOCATIONS = [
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

function createEmptyForm() {
  return {
    name: '',
    code: '',
    parentId: '',
    manageAsset: true,
    manageSupply: true,
    managementUnit: UNIT_OPTIONS[0],
    note: '',
    inactive: false,
  }
}

export default {
  name: 'LocationDictionaryPage',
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
  },
  data() {
    return {
      allColumns: ALL_COLUMNS,
      defaultVisibleCols: DEFAULT_VISIBLE_COLS,
      rows: INITIAL_LOCATIONS,
      search: '',
      unitFilter: 'all',
      statusFilter: 'all',
      expandedIds: {},
      selectedIds: [],
      pageSize: 20,
      pageIndex: 1,
      visibleCols: { ...DEFAULT_VISIBLE_COLS },
      addMenuOpen: false,
      filterOpen: false,
      colsOpen: false,
      formOpen: false,
      editingId: null,
      form: createEmptyForm(),
      formError: '',
      toast: '',
      toastTimer: null,
    }
  },
  computed: {
    byId() {
      return new Map(this.rows.map(r => [r.id, r]))
    },
    childrenMap() {
      const map = new Map()
      for (const r of this.rows) {
        if (r.parentId) {
          const list = map.get(r.parentId) || []
          list.push(r)
          map.set(r.parentId, list)
        }
      }
      return map
    },
    allUnits() {
      return Array.from(new Set([...UNIT_OPTIONS, ...this.rows.map(r => r.managementUnit)]))
    },
    isFiltering() {
      return Boolean(this.search.trim()) || this.unitFilter !== 'all' || this.statusFilter !== 'all'
    },
    displayRows() {
      const q = this.search.trim().toLowerCase()
      const matches = item => {
        if (q && !item.name.toLowerCase().includes(q) && !item.code.toLowerCase().includes(q) && !item.managementUnit.toLowerCase().includes(q)) {
          return false
        }
        if (this.unitFilter !== 'all' && item.managementUnit !== this.unitFilter) return false
        if (this.statusFilter !== 'all' && item.status !== this.statusFilter) return false
        return true
      }
      if (this.isFiltering) {
        return this.rows.filter(matches).map(item => ({ item, depth: item.parentId ? 1 : 0, hasChildren: false }))
      }
      const result = []
      const walk = (parentId, depth) => {
        const siblings = this.rows.filter(r => r.parentId === parentId)
        for (const item of siblings) {
          const kids = this.childrenMap.get(item.id) || []
          result.push({ item, depth, hasChildren: kids.length > 0 })
          if (kids.length > 0 && this.expandedIds[item.id]) {
            walk(item.id, depth + 1)
          }
        }
      }
      walk(null, 0)
      return result
    },
    totalPages() {
      return Math.max(1, Math.ceil(this.displayRows.length / this.pageSize))
    },
    safePage() {
      return Math.min(this.pageIndex, this.totalPages)
    },
    startIdx() {
      return (this.safePage - 1) * this.pageSize
    },
    pageRows() {
      return this.displayRows.slice(this.startIdx, this.startIdx + this.pageSize)
    },
    rangeStart() {
      return this.displayRows.length === 0 ? 0 : this.startIdx + 1
    },
    rangeEnd() {
      return Math.min(this.startIdx + this.pageSize, this.displayRows.length)
    },
    allPageSelected() {
      return this.pageRows.length > 0 && this.pageRows.every(r => this.selectedIds.includes(r.item.id))
    },
    shownCols() {
      return this.allColumns.filter(c => this.visibleCols[c.key])
    },
    extraFilterCount() {
      return (this.unitFilter !== 'all' ? 1 : 0) + (this.statusFilter !== 'all' ? 1 : 0)
    },
  },
  watch: {
    toast(val) {
      window.clearTimeout(this.toastTimer)
      if (!val) return
      this.toastTimer = window.setTimeout(() => {
        this.toast = ''
      }, 3200)
    },
  },
  mounted() {
    document.addEventListener('pointerdown', this.handleOutside)
    document.addEventListener('keydown', this.handleEsc)
  },
  beforeUnmount() {
    window.clearTimeout(this.toastTimer)
    document.removeEventListener('pointerdown', this.handleOutside)
    document.removeEventListener('keydown', this.handleEsc)
  },
  methods: {
    manageLabel(item) {
      if (item.manageAsset && item.manageSupply) return 'Tất cả'
      if (item.manageAsset) return 'Tài sản'
      if (item.manageSupply) return 'Vật tư'
      return ''
    },
    handleOutside(event) {
      const target = event.target
      if (!(target instanceof Node)) return
      if (this.addMenuOpen && !this.$refs.addWrapRef?.contains(target)) this.addMenuOpen = false
      if ((this.filterOpen || this.colsOpen) && !this.$refs.toolbarRef?.contains(target)) {
        this.filterOpen = false
        this.colsOpen = false
      }
    },
    handleEsc(event) {
      if (event.key !== 'Escape') return
      this.addMenuOpen = false
      this.filterOpen = false
      this.colsOpen = false
    },
    toggleSelectAll() {
      if (this.allPageSelected) {
        this.selectedIds = this.selectedIds.filter(id => !this.pageRows.some(r => r.item.id === id))
      } else {
        this.selectedIds = Array.from(new Set([...this.selectedIds, ...this.pageRows.map(r => r.item.id)]))
      }
    },
    toggleRow(id) {
      this.selectedIds = this.selectedIds.includes(id)
        ? this.selectedIds.filter(x => x !== id)
        : [...this.selectedIds, id]
    },
    openAdd() {
      this.editingId = null
      this.form = createEmptyForm()
      this.formError = ''
      this.addMenuOpen = false
      this.formOpen = true
    },
    openEdit(item) {
      this.editingId = item.id
      this.form = {
        name: item.name,
        code: item.code,
        parentId: item.parentId || '',
        manageAsset: item.manageAsset,
        manageSupply: item.manageSupply,
        managementUnit: item.managementUnit,
        note: item.note || '',
        inactive: item.status === 'Ngừng theo dõi',
      }
      this.formError = ''
      this.formOpen = true
    },
    duplicateItem(item) {
      const copy = {
        ...item,
        id: `loc-${Date.now()}`,
        name: `${item.name} (Bản sao)`,
        code: `${item.code}_COPY`,
      }
      this.rows = [copy, ...this.rows]
      this.toast = `Đã nhân bản vị trí "${item.name}".`
    },
    handleSave(keepOpen = false) {
      const name = this.form.name.trim()
      const code = this.form.code.trim()
      if (!name) {
        this.formError = 'Tên vị trí không được để trống.'
        return
      }
      if (!code) {
        this.formError = 'Mã vị trí không được để trống.'
        return
      }
      if (!this.form.managementUnit.trim()) {
        this.formError = 'Đơn vị quản lý không được để trống.'
        return
      }
      const dup = this.rows.some(r => r.code.toLowerCase() === code.toLowerCase() && r.id !== this.editingId)
      if (dup) {
        this.formError = `Mã vị trí "${code}" đã tồn tại.`
        return
      }
      if (this.editingId) {
        this.rows = this.rows.map(r =>
          r.id === this.editingId
            ? {
                ...r,
                name,
                code,
                parentId: this.form.parentId || null,
                managementUnit: this.form.managementUnit,
                note: this.form.note.trim(),
                status: this.form.inactive ? 'Ngừng theo dõi' : 'Đang theo dõi',
              }
            : r,
        )
        this.toast = `Đã cập nhật vị trí "${name}".`
        this.formOpen = false
        return
      }
      const created = {
        id: `loc-${Date.now()}`,
        name,
        code,
        manageAsset: this.form.manageAsset,
        manageSupply: this.form.manageSupply,
        parentId: this.form.parentId || null,
        managementUnit: this.form.managementUnit,
        status: 'Đang theo dõi',
        note: this.form.note.trim(),
      }
      this.rows = [created, ...this.rows]
      if (created.parentId) {
        this.expandedIds = { ...this.expandedIds, [created.parentId]: true }
      }
      this.toast = `Đã thêm mới vị trí "${name}".`
      if (keepOpen) {
        this.form = createEmptyForm()
        this.formError = ''
      } else {
        this.formOpen = false
      }
    },
    async confirmDelete(target) {
      const ok = await messageBox.showDelete({
        title: 'Xóa vị trí tài sản',
        message: `Bạn có chắc chắn muốn xóa vị trí ${target.name} (${target.code}) không?`,
      })
      if (!ok) return
      this.rows = this.rows.filter(r => r.id !== target.id && r.parentId !== target.id)
      this.selectedIds = this.selectedIds.filter(id => id !== target.id)
      this.toast = `Đã xóa vị trí "${target.name}".`
    },
    async handleBulkDelete() {
      const count = this.selectedIds.length
      const ok = await messageBox.showDelete({
        title: 'Xóa vị trí tài sản',
        message: `Bạn có chắc chắn muốn xóa ${count} vị trí tài sản đã chọn không?`,
      })
      if (!ok) return
      this.rows = this.rows.filter(r => !this.selectedIds.includes(r.id))
      this.selectedIds = []
      this.toast = `Đã xóa ${count} vị trí tài sản đã chọn.`
    },
    handleExportCsv() {
      const headers = this.shownCols.map(c => c.label)
      const lines = [
        headers.join(','),
        ...this.displayRows.map(({ item }) =>
          this.shownCols
            .map(c => {
              const val =
                c.key === 'manage'
                  ? this.manageLabel(item)
                  : c.key === 'parent'
                  ? item.parentId
                    ? this.byId.get(item.parentId)?.name || '-'
                    : item.parentLabel || '-'
                  : item[c.key]
              return `"${String(val ?? '').replace(/"/g, '""')}"`
            })
            .join(','),
        ),
      ]
      const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'vi-tri-tai-san.csv'
      a.click()
      URL.revokeObjectURL(url)
      this.toast = `Đã xuất ${this.displayRows.length} vị trí tài sản ra tệp CSV.`
    },
  },
}
</script>
