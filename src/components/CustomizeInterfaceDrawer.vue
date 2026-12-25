<template>
  <div
    v-if="open"
    class="cid-backdrop"
    role="dialog"
    aria-modal="true"
    aria-label="Tùy chỉnh giao diện"
    @click="e => { if (e.target === e.currentTarget) $emit('close') }"
  >
    <aside class="cid-drawer">
      <header class="cid-head">
        <h2>Tùy chỉnh giao diện</h2>
        <button type="button" class="cid-close-btn" aria-label="Đóng" @click="$emit('close')">
          <X :size="18" />
        </button>
      </header>

      <div class="cid-body">
        <section>
          <button
            type="button"
            :class="'cid-section-toggle' + (generalOpen ? ' open' : '')"
            :aria-expanded="generalOpen"
            @click="generalOpen = !generalOpen"
          >
            <span class="cid-caret" aria-hidden="true">{{ generalOpen ? '▼' : '▶' }}</span>
            <span>Thông tin hiển thị chung</span>
          </button>

          <div v-if="generalOpen">
            <div class="cid-search-box">
              <Search :size="15" />
              <input
                v-model="search"
                type="text"
                placeholder="Nhập tên cột để tìm kiếm"
                aria-label="Nhập tên cột để tìm kiếm"
              />
            </div>

            <div class="cid-table-wrap">
              <table class="cid-table">
                <thead data-translate-thead="true">
                  <tr>
                    <th :style="{ width: '28px' }" aria-label="Sắp xếp" />
                    <th class="center" :style="{ width: '34px' }">
                      <button
                        type="button"
                        :class="'cid-checkbox' + (allFilteredChecked ? ' checked' : someFilteredChecked ? ' indeterminate' : '')"
                        aria-label="Chọn hoặc bỏ chọn tất cả cột"
                        @click="toggleAllFiltered"
                      >
                        <Check v-if="allFilteredChecked" :size="12" :stroke-width="3" />
                        <Minus v-else-if="someFilteredChecked" :size="12" :stroke-width="3" />
                      </button>
                    </th>
                    <th>Tên cột</th>
                    <th class="num">Độ rộng</th>
                    <th class="center">Cố định cột</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="col in filteredColumns"
                    :key="col.key"
                    draggable="true"
                    :class="activeKey === col.key ? 'selected' : undefined"
                    @dragstart="dragKey = col.key"
                    @dragover.prevent
                    @drop="handleDrop(col.key)"
                    @dragend="dragKey = null"
                    @click="activeKey = col.key"
                  >
                    <td class="cid-drag-cell" title="Kéo để sắp xếp thứ tự cột">
                      <GripVertical :size="15" />
                    </td>
                    <td class="cid-check-cell">
                      <button
                        type="button"
                        :class="'cid-checkbox' + (col.visible ? ' checked' : '')"
                        :aria-pressed="col.visible"
                        :aria-label="`Hiển thị cột ${col.label}`"
                        @click.stop="toggleVisible(col.key)"
                      >
                        <Check v-if="col.visible" :size="12" :stroke-width="3" />
                      </button>
                    </td>
                    <td>{{ col.label }}</td>
                    <td :style="{ textAlign: 'right' }">
                      <input
                        type="number"
                        class="cid-width-input"
                        :value="col.width"
                        :min="40"
                        :max="800"
                        :aria-label="`Độ rộng cột ${col.label}`"
                        @click.stop
                        @input="e => changeWidth(col.key, e.target.value)"
                      />
                    </td>
                    <td class="center">
                      <button
                        type="button"
                        :class="'cid-checkbox' + (col.pinned ? ' checked' : '')"
                        :aria-pressed="col.pinned"
                        :aria-label="`Cố định cột ${col.label}`"
                        @click.stop="togglePinned(col.key)"
                      >
                        <Check v-if="col.pinned" :size="12" :stroke-width="3" />
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section>
          <button
            type="button"
            :class="'cid-section-toggle' + (customOpen ? ' open' : '')"
            :aria-expanded="customOpen"
            @click="customOpen = !customOpen"
          >
            <span class="cid-caret" aria-hidden="true">{{ customOpen ? '▼' : '▶' }}</span>
            <span>Thông tin tùy chỉnh</span>
          </button>

          <div v-if="customOpen" class="cid-custom-empty">
            Chưa có trường thông tin tùy chỉnh nào được cấu hình cho màn hình này.
          </div>
        </section>
      </div>

      <footer class="cid-foot">
        <button type="button" class="cid-btn" @click="$emit('close')">Hủy</button>
        <div class="cid-foot-right">
          <button type="button" class="cid-btn" @click="handleResetDefault">Lấy mẫu ngầm định</button>
          <button type="button" class="cid-btn primary" @click="handleSave">Lưu</button>
        </div>
      </footer>
    </aside>
  </div>
</template>

<script>
import { Check, GripVertical, Minus, Search, X } from 'lucide-vue-next'
import './customize-interface-drawer.css'

const STORAGE_KEY = 'amis-ams-interface-columns:v1'

const DEFAULT_COLUMNS = [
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

function loadSavedColumns() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_COLUMNS.map(c => ({ ...c }))
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed) && parsed.length > 0) {
      const hasClassification = parsed.some(item => item.key === 'assetClassification')
      if (!hasClassification) {
        const next = [...parsed]
        const typeIdx = next.findIndex(item => item.key === 'typeName')
        const entry = { key: 'assetClassification', label: 'Phân loại tài sản', width: 150, visible: true, pinned: false }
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

export default {
  name: 'CustomizeInterfaceDrawer',
  components: {
    Check,
    GripVertical,
    Minus,
    Search,
    X,
  },
  props: {
    open: { type: Boolean, required: true },
  },
  emits: ['close', 'saved'],
  data() {
    return {
      columns: loadSavedColumns(),
      search: '',
      generalOpen: true,
      customOpen: false,
      activeKey: 'typeCode',
      dragKey: null,
    }
  },
  computed: {
    filteredColumns() {
      const q = this.search.trim().toLowerCase()
      if (!q) return this.columns
      return this.columns.filter(col => col.label.toLowerCase().includes(q))
    },
    allFilteredChecked() {
      return this.filteredColumns.length > 0 && this.filteredColumns.every(c => c.visible)
    },
    someFilteredChecked() {
      return this.filteredColumns.some(c => c.visible) && !this.allFilteredChecked
    },
  },
  watch: {
    open: {
      immediate: true,
      handler(val) {
        if (val) {
          this.columns = loadSavedColumns()
          this.search = ''
          document.addEventListener('keydown', this.onKeyDown)
        } else {
          document.removeEventListener('keydown', this.onKeyDown)
        }
      },
    },
  },
  beforeUnmount() {
    document.removeEventListener('keydown', this.onKeyDown)
  },
  methods: {
    onKeyDown(e) {
      if (e.key === 'Escape') this.$emit('close')
    },
    toggleAllFiltered() {
      const nextVisible = !this.allFilteredChecked
      const filteredSet = new Set(this.filteredColumns.map(c => c.key))
      this.columns = this.columns.map(c => (filteredSet.has(c.key) ? { ...c, visible: nextVisible } : c))
    },
    toggleVisible(key) {
      this.columns = this.columns.map(c => (c.key === key ? { ...c, visible: !c.visible } : c))
    },
    togglePinned(key) {
      this.columns = this.columns.map(c => (c.key === key ? { ...c, pinned: !c.pinned } : c))
    },
    changeWidth(key, val) {
      const parsed = Number(val)
      if (Number.isNaN(parsed)) return
      this.columns = this.columns.map(c => (c.key === key ? { ...c, width: Math.max(40, Math.min(800, parsed)) } : c))
    },
    handleDrop(targetKey) {
      if (!this.dragKey || this.dragKey === targetKey) {
        this.dragKey = null
        return
      }
      const fromIdx = this.columns.findIndex(c => c.key === this.dragKey)
      const toIdx = this.columns.findIndex(c => c.key === targetKey)
      if (fromIdx >= 0 && toIdx >= 0) {
        const copy = [...this.columns]
        const [moved] = copy.splice(fromIdx, 1)
        copy.splice(toIdx, 0, moved)
        this.columns = copy
      }
      this.dragKey = null
    },
    handleResetDefault() {
      this.columns = DEFAULT_COLUMNS.map(c => ({ ...c }))
      try {
        localStorage.removeItem(STORAGE_KEY)
      } catch {
        // ignore storage errors
      }
      this.$store.dispatch('app/syncHeaderLanguage')
    },
    handleSave() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.columns))
      } catch {
        // ignore storage errors
      }
      this.$emit('close')
      this.$emit('saved', 'Đã lưu thiết lập tùy chỉnh giao diện.')
    },
  },
}
</script>
