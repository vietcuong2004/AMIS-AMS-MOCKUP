<template>
  <section class="access-log-page" aria-label="Nhật ký truy cập">
    <div class="access-log-head">
      <h1>Nhật ký truy cập</h1>
    </div>

    <div class="access-log-card">
      <div class="access-log-toolbar">
        <div class="access-log-filters">
          <div class="access-log-search">
            <Search :size="15" />
            <input
              type="text"
              :value="query"
              placeholder="Tìm kiếm nhật ký truy cập"
              aria-label="Tìm kiếm nhật ký truy cập"
              @input="query = $event.target.value; pageIndex = 1"
            />
          </div>

          <select
            class="access-log-select"
            :value="timeFilter"
            aria-label="Thời gian"
            @change="timeFilter = $event.target.value; pageIndex = 1"
          >
            <option value="all">Tất cả thời gian</option>
            <option value="18-12">18/12/2026</option>
            <option value="16-12">16/12/2026</option>
          </select>

          <select
            class="access-log-select"
            :value="userFilter"
            aria-label="Người dùng"
            @change="userFilter = $event.target.value; pageIndex = 1"
          >
            <option value="all">Tất cả người dùng</option>
            <option v-for="user in userOptions" :key="user" :value="user">{{ user }}</option>
          </select>

          <select
            class="access-log-select"
            :value="actionFilter"
            aria-label="Hành động"
            @change="actionFilter = $event.target.value; pageIndex = 1"
          >
            <option value="all">Tất cả hành động</option>
            <option v-for="action in actionOptions" :key="action" :value="action">{{ action }}</option>
          </select>
        </div>

        <div class="access-log-toolbar-right">
          <button
            type="button"
            class="tool-square-btn"
            title="Tải lại"
            aria-label="Tải lại"
            @click="toast = 'Đã nạp lại nhật ký truy cập.'"
          >
            <RotateCw :size="15" />
          </button>
          <button
            type="button"
            class="tool-square-btn"
            title="Xuất khẩu"
            aria-label="Xuất khẩu"
            @click="toast = `Đã xuất ${filtered.length} bản ghi nhật ký truy cập.`"
          >
            <Download :size="15" />
          </button>
        </div>
      </div>

      <div class="access-log-table-wrap">
        <table class="access-log-table">
          <thead>
            <tr>
              <th>Người dùng</th>
              <th class="center">Ngày giờ</th>
              <th>Hành động</th>
              <th>Tham chiếu</th>
              <th>Mô tả</th>
              <th>Địa chỉ IP</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="pageRows.length === 0">
              <td :colspan="6" class="access-log-empty">
                Không tìm thấy bản ghi nhật ký phù hợp.
              </td>
            </tr>
            <tr
              v-for="row in pageRows"
              v-else
              :key="row.id"
              :class="selectedLog?.id === row.id ? 'selected' : undefined"
              @click="selectedLog = row"
            >
              <td>{{ row.user }}</td>
              <td class="center">{{ row.time }}</td>
              <td>{{ row.action }}</td>
              <td>{{ row.reference }}</td>
              <td class="access-log-desc-cell" :title="buildDescriptionPreview(row)">
                <div class="access-log-desc-preview">{{ buildDescriptionPreview(row) }}</div>
              </td>
              <td>{{ row.ip }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <footer class="access-log-footer">
        <div class="data-annotation">
          <span>Tổng số:</span>
          <strong>{{ totalCount }}</strong>
        </div>

        <div class="pagination-controls">
          <label class="page-size-select">
            <span>Số dòng/trang</span>
            <select
              :value="pageSize"
              aria-label="Số dòng trên trang"
              @change="pageSize = Number($event.target.value); pageIndex = 1"
            >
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

    <div
      v-if="selectedLog"
      class="al-detail-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Chi tiết hành động"
      @click="e => { if (e.target === e.currentTarget) selectedLog = null }"
    >
      <div class="al-detail-dialog">
        <header class="al-detail-head">
          <h2>Chi tiết hành động</h2>
          <button type="button" class="icon-button" aria-label="Đóng" @click="selectedLog = null">
            <X :size="18" />
          </button>
        </header>

        <div class="al-detail-meta">
          <div class="al-detail-label">Người dùng:</div>
          <div class="al-detail-value">{{ selectedLog.user }}</div>

          <div class="al-detail-label">Hành động:</div>
          <div class="al-detail-value">{{ selectedLog.action }}</div>

          <div class="al-detail-label">Thời gian:</div>
          <div class="al-detail-value">{{ selectedLog.time }}</div>

          <div class="al-detail-label">Tham chiếu:</div>
          <div class="al-detail-value">{{ selectedLog.reference }}</div>

          <div class="al-detail-label">Địa chỉ IP:</div>
          <div class="al-detail-value">{{ selectedLog.ip }}</div>
        </div>

        <div class="al-detail-desc-section">
          <div class="al-detail-desc-title">Mô tả</div>
          <div class="al-desc-box">
            <template v-if="selectedLog.assetChanges">
              <template v-for="(line, idx) in visibleLines" :key="idx">
                <div v-if="line.kind === 'asset'" class="al-desc-asset">{{ line.label }}</div>
                <div v-else class="al-desc-change">
                  <span>{{ line.field }}: </span>
                  <span class="al-val-old">{{ line.oldValue }}</span>
                  <span> → </span>
                  <span class="al-val-new">{{ line.newValue }}</span>
                </div>
              </template>
              <div v-if="hasMoreLines" class="al-desc-more-wrap" tabindex="0" :title="fullTooltipText">
                <span class="al-desc-more">...</span>
                <div class="al-desc-tooltip" role="tooltip">
                  <template v-for="(line, idx) in fullLines" :key="idx">
                    <div v-if="line.kind === 'asset'" class="al-desc-asset">{{ line.label }}</div>
                    <div v-else class="al-desc-change">
                      <span>{{ line.field }}: </span>
                      <span class="al-val-old">{{ line.oldValue }}</span>
                      <span> → </span>
                      <span class="al-val-new">{{ line.newValue }}</span>
                    </div>
                  </template>
                </div>
              </div>
            </template>
            <div v-else>{{ selectedLog.plainDescription }}</div>
          </div>
        </div>

        <footer class="al-detail-foot">
          <button type="button" class="al-close-primary" @click="selectedLog = null">
            Đóng
          </button>
        </footer>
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
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Download,
  RotateCw,
  Search,
  X,
} from 'lucide-vue-next'
import {
  ACCESS_LOG_ACTION_OPTIONS,
  initialAccessLogs,
} from './access-log-data'
import './access-log.css'

function flattenAssetChanges(assetChanges) {
  const lines = []
  for (const item of assetChanges) {
    lines.push({ kind: 'asset', label: `${item.assetName} [${item.assetCode}]:` })
    for (const ch of item.changes) {
      lines.push({ kind: 'change', field: ch.field, oldValue: ch.oldValue, newValue: ch.newValue })
    }
  }
  return lines
}

export default {
  name: 'AccessLogPage',
  components: {
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    Download,
    RotateCw,
    Search,
    X,
  },
  data() {
    return {
      actionOptions: ACCESS_LOG_ACTION_OPTIONS,
      userOptions: [...new Set(initialAccessLogs.map(item => item.user))],
      timeFilter: 'all',
      userFilter: 'all',
      actionFilter: 'all',
      query: '',
      pageSize: 20,
      pageIndex: 1,
      selectedLog: null,
      toast: '',
    }
  },
  computed: {
    filtered() {
      const q = this.query.trim().toLowerCase()
      return initialAccessLogs.filter(row => {
        if (this.timeFilter === '18-12' && !row.time.startsWith('18/12/2026')) return false
        if (this.timeFilter === '16-12' && !row.time.startsWith('16/12/2026')) return false
        if (this.userFilter !== 'all' && row.user !== this.userFilter) return false
        if (this.actionFilter !== 'all' && row.actionFilterKey !== this.actionFilter) return false
        if (!q) return true
        return (
          row.user.toLowerCase().includes(q) ||
          row.action.toLowerCase().includes(q) ||
          row.reference.toLowerCase().includes(q) ||
          row.ip.toLowerCase().includes(q)
        )
      })
    },
    totalCount() {
      return this.filtered.length
    },
    totalPages() {
      return Math.max(1, Math.ceil(this.totalCount / this.pageSize))
    },
    safePage() {
      return Math.min(this.pageIndex, this.totalPages)
    },
    pageRows() {
      return this.filtered.slice((this.safePage - 1) * this.pageSize, this.safePage * this.pageSize)
    },
    rangeStart() {
      return this.totalCount === 0 ? 0 : (this.safePage - 1) * this.pageSize + 1
    },
    rangeEnd() {
      return Math.min(this.totalCount, this.safePage * this.pageSize)
    },
    fullLines() {
      return this.selectedLog?.assetChanges ? flattenAssetChanges(this.selectedLog.assetChanges) : []
    },
    visibleLines() {
      return this.fullLines.slice(0, 5)
    },
    hasMoreLines() {
      return this.fullLines.length > 5
    },
    fullTooltipText() {
      return this.fullLines
        .map(l => (l.kind === 'asset' ? l.label : `    ${l.field}: ${l.oldValue} → ${l.newValue}`))
        .join('\n')
    },
  },
  watch: {
    selectedLog(val) {
      if (val) {
        document.addEventListener('keydown', this.onKeyDown)
      } else {
        document.removeEventListener('keydown', this.onKeyDown)
      }
    },
  },
  beforeUnmount() {
    document.removeEventListener('keydown', this.onKeyDown)
  },
  methods: {
    onKeyDown(e) {
      if (e.key === 'Escape') this.selectedLog = null
    },
    buildDescriptionPreview(row) {
      if (row.assetChanges?.length) {
        return row.assetChanges
          .map(
            item =>
              `${item.assetName} [${item.assetCode}]: ` +
              item.changes.map(c => `${c.field}: ${c.oldValue} → ${c.newValue}`).join('; '),
          )
          .join('\n')
      }
      return row.plainDescription ?? '-'
    },
  },
}
</script>
