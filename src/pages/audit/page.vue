<script>
import { mapGetters, mapState } from 'vuex'
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Download,
  Eye,
  Filter,
  History,
  Plus,
  RotateCw,
  Search,
  Settings,
  Trash2,
  X,
} from 'lucide-vue-next'
import { initialAuditRecords } from './audit-data.js'
import CustomizeInterfaceDrawer from '@/components/CustomizeInterfaceDrawer.vue'
import AuditDetails from './components/AuditDetails.vue'
import AuditPreparation from './components/AuditPreparation.vue'
import OperationLog from './components/OperationLog.vue'
import ScheduleAuditDialog from './components/ScheduleAuditDialog.vue'
import { getAuditCopy } from './audit-copy.js'
import { applyAuditCommand, operators, seedSession } from './operation-log-data.js'
import messageBox from '@/commons/messageBox.js'
import './audit.css'

export default {
  name: 'AuditPage',
  components: {
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    Download,
    Eye,
    Filter,
    History,
    Plus,
    RotateCw,
    Search,
    Settings,
    Trash2,
    X,
    CustomizeInterfaceDrawer,
    AuditDetails,
    AuditPreparation,
    OperationLog,
    ScheduleAuditDialog,
  },
  data() {
    return {
      operators,
      records: initialAuditRecords,
      sessions: Object.fromEntries(initialAuditRecords.map(record => [record.id, seedSession(record)])),
      selectedId: null,
      role: 'admin',
      activeTab: 'detail',
      query: '',
      statusFilter: 'all',
      filterOpen: false,
      pageSize: 20,
      pageIndex: 1,
      layoutOpen: false,
      createOpen: false,
      toast: '',
    }
  },
  computed: {
    ...mapState('app', ['organization']),
    ...mapGetters('app', ['isEnglish']),
    t() {
      return getAuditCopy(this.isEnglish)
    },
    logId() {
      const q = this.$route?.query?.operationLog
      return typeof q === 'string' && q ? q : null
    },
    selected() {
      return this.records.find(row => row.id === this.selectedId)
    },
    logRecord() {
      return this.records.find(row => row.id === this.logId)
    },
    showList() {
      return !this.logId && this.selected?.status !== 'Đã hủy'
    },
    filtered() {
      const q = this.query.trim().toLowerCase()
      return this.records.filter(row => {
        if ((row.schedule?.kind === 'quantity') !== (this.activeTab === 'quantity')) return false
        if (this.statusFilter !== 'all' && row.status !== this.statusFilter) return false
        if (!q) return true
        return (
          row.purpose.toLowerCase().includes(q) ||
          row.unit.toLowerCase().includes(q) ||
          row.assetGroup.toLowerCase().includes(q) ||
          row.assetType.toLowerCase().includes(q)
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
  },
  methods: {
    openLog(id) {
      this.$router.push({ query: { ...this.$route.query, operationLog: id } })
    },
    closeLog() {
      const query = { ...this.$route.query }
      delete query.operationLog
      this.$router.push({ query })
    },
    replaceRecord(record) {
      this.records = this.records.map(row => (row.id === record.id ? record : row))
    },
    handleCreate(record) {
      this.records = [record, ...this.records]
      this.activeTab = record.schedule?.kind ?? 'detail'
      this.query = ''
      this.statusFilter = 'all'
      this.pageIndex = 1
      this.createOpen = false
      this.selectedId = record.id
    },
    async handleDelete(row) {
      const ok = await messageBox.showDelete({
        title: 'Xóa lịch kiểm kê',
        message: `Bạn có chắc chắn muốn xóa lịch kiểm kê "${row.purpose}" không?`,
      })
      if (!ok) return
      this.records = this.records.filter(item => item.id !== row.id)
      this.toast = `Đã xóa lịch kiểm kê "${row.purpose}".`
    },
    handleAuditAction(record, command) {
      const next = applyAuditCommand(record, this.sessions[record.id] ?? seedSession(record), this.role, command)
      this.sessions = { ...this.sessions, [record.id]: next.session }
      this.replaceRecord(next.record)
    },
    startAudit(record, notifyEmployees) {
      this.replaceRecord({
        ...record,
        status: 'Đang kiểm kê',
        schedule: record.schedule && {
          ...record.schedule,
          notifyEmployees: notifyEmployees ?? record.schedule.notifyEmployees,
        },
      })
    },
    onQueryInput(e) {
      this.query = e.target.value
      this.pageIndex = 1
    },
    onStatusFilterChange(e) {
      this.statusFilter = e.target.value
      this.pageIndex = 1
    },
    closeFilters(event) {
      if (!event.currentTarget.contains(event.relatedTarget)) this.filterOpen = false
    },
    dismissFilters(event) {
      if (!this.filterOpen) return
      event.stopPropagation()
      this.filterOpen = false
      this.$refs.filterButton?.focus()
    },
    onPageSizeChange(e) {
      this.pageSize = Number(e.target.value)
      this.pageIndex = 1
    },
  },
}
</script>

<template>
  <OperationLog
    v-if="logId"
    :key="`log-${logId}`"
    :record="logRecord"
    :entries="sessions[logId]?.entries ?? []"
    :role="role"
    @back="closeLog"
  />

  <AuditPreparation
    v-if="selected?.status === 'Chưa kiểm kê' && !logId"
    :key="selected.id"
    :record="selected"
    @close="selectedId = null"
    @update="replaceRecord"
    @start="notifyEmployees => startAudit(selected, notifyEmployees)"
  />
  <AuditDetails
    v-else-if="selected && selected.status !== 'Chưa kiểm kê'"
    :key="`detail-${selected.id}`"
    :record="selected"
    :visible="!logId"
    :results="sessions[selected.id]?.results ?? {}"
    :role="role"
    @close="selectedId = null"
    @open-log="openLog(selected.id)"
    @update="replaceRecord"
    @command="command => handleAuditAction(selected, command)"
  />

  <section v-if="showList" class="audit-page" aria-label="Kiểm kê">
    <div class="audit-head">
      <h1>Kiểm kê</h1>
      <button type="button" class="audit-add-btn" @click="createOpen = true">
        <Plus :size="16" />
        <span>Lập lịch kiểm kê</span>
      </button>
    </div>

    <div class="audit-tabs" role="tablist" aria-label="Phân loại kiểm kê">
      <button
        type="button"
        role="tab"
        :aria-selected="activeTab === 'detail'"
        :class="'audit-tab' + (activeTab === 'detail' ? ' active' : '')"
        @click="activeTab = 'detail'"
      >
        Kiểm kê chi tiết
      </button>
      <button
        type="button"
        role="tab"
        :aria-selected="activeTab === 'quantity'"
        :class="'audit-tab' + (activeTab === 'quantity' ? ' active' : '')"
        @click="activeTab = 'quantity'"
      >
        Kiểm kê số lượng
      </button>
      <button
        type="button"
        role="tab"
        :aria-selected="activeTab === 'summary'"
        :class="'audit-tab' + (activeTab === 'summary' ? ' active' : '')"
        @click="activeTab = 'summary'"
      >
        Tổng hợp kiểm kê chi tiết
      </button>
    </div>

    <div class="audit-card">
      <div class="audit-toolbar">
        <div class="audit-toolbar-left">
          <div class="audit-search">
            <Search :size="15" />
            <input
              type="text"
              :value="query"
              placeholder="Tìm kiếm nội dung kiểm kê"
              aria-label="Tìm kiếm nội dung kiểm kê"
              @input="onQueryInput"
            />
          </div>
        </div>

        <div class="audit-toolbar-right">
          <button
            type="button"
            class="tool-square-btn"
            title="Tải lại"
            aria-label="Tải lại"
            @click="toast = 'Đã nạp lại danh sách kiểm kê.'"
          >
            <RotateCw :size="15" />
          </button>
          <div class="audit-list-filter" @focusout="closeFilters" @keydown.esc="dismissFilters">
            <button
              ref="filterButton"
              type="button"
              class="tool-square-btn"
              :class="{ active: filterOpen || statusFilter !== 'all' }"
              title="Bộ lọc"
              aria-label="Bộ lọc"
              :aria-expanded="filterOpen"
              :aria-controls="filterOpen ? 'audit-list-filter-panel' : undefined"
              @click="filterOpen = !filterOpen"
            >
              <Filter :size="15" />
            </button>
            <div v-if="filterOpen" id="audit-list-filter-panel" class="audit-list-filter-panel">
              <select
                class="audit-status-filter"
                :value="statusFilter"
                aria-label="Lọc trạng thái kiểm kê"
                @change="onStatusFilterChange"
              >
                <option value="all">Tất cả trạng thái</option>
                <option value="Chưa kiểm kê">Chưa kiểm kê</option>
                <option value="Đang kiểm kê">Đang kiểm kê</option>
                <option value="Đã kiểm kê">Đã kiểm kê</option>
                <option value="Đã hủy" data-no-translate>{{ t('cancelled') }}</option>
              </select>
              <label class="audit-role-picker" data-no-translate>
                {{ t('role') }}
                <select v-model="role" class="audit-status-filter">
                  <option v-for="value in Object.keys(operators)" :key="value" :value="value">
                    {{ t(value) }}
                  </option>
                </select>
              </label>
            </div>
          </div>
          <button
            type="button"
            class="tool-square-btn"
            title="Xuất khẩu"
            aria-label="Xuất khẩu"
            @click="toast = `Đã xuất ${filtered.length} lịch kiểm kê.`"
          >
            <Download :size="15" />
          </button>
          <button
            type="button"
            :class="'tool-square-btn' + (layoutOpen ? ' active' : '')"
            title="Thiết lập"
            aria-label="Thiết lập"
            @click="layoutOpen = true"
          >
            <Settings :size="15" />
          </button>
        </div>
      </div>

      <div class="audit-table-wrap">
        <table class="audit-table audit-list-table">
          <colgroup>
            <col class="audit-date-column" />
            <col class="audit-purpose-column" />
            <col class="audit-date-column" />
            <col span="4" />
            <col class="audit-classification-column" />
            <col class="audit-status-column" />
            <col class="audit-progress-column" />
            <col v-if="activeTab !== 'quantity'" class="audit-sync-column" />
            <col class="audit-actions-column" />
          </colgroup>
          <thead>
            <tr>
              <th class="audit-date-cell">Ngày tạo lịch</th>
              <th>Mục đích</th>
              <th class="audit-date-cell">Đến ngày</th>
              <th>Đơn vị kiểm kê</th>
              <th>Vị trí tài sản</th>
              <th>Nhóm tài sản</th>
              <th>Loại tài sản</th>
              <th>Phân loại tài sản</th>
              <th>Trạng thái</th>
              <th>Tiến độ</th>
              <th v-if="activeTab !== 'quantity'">Trạng thái đồng bộ sang AMIS Kế toán</th>
              <th aria-label="Thao tác" />
            </tr>
          </thead>
          <tbody>
            <tr v-if="pageRows.length === 0">
              <td :colspan="activeTab === 'quantity' ? 11 : 12" class="audit-empty">
                {{
                  activeTab === 'quantity' && !query && statusFilter === 'all'
                    ? 'Chưa có dữ liệu kiểm kê số lượng.'
                    : 'Không tìm thấy lịch kiểm kê phù hợp.'
                }}
              </td>
            </tr>
            <tr v-for="row in pageRows" v-else :key="row.id">
              <td class="audit-date-cell">{{ row.createdDate }}</td>
              <td class="audit-purpose-cell" :title="row.purpose">
                <button type="button" class="audit-log-text-button audit-purpose-link" @click="selectedId = row.id">
                  {{ row.purpose }}
                </button>
              </td>
              <td class="audit-date-cell">{{ row.toDate }}</td>
              <td class="audit-unit-cell" :title="row.unit">{{ row.unit }}</td>
              <td>{{ row.location }}</td>
              <td>{{ row.assetGroup }}</td>
              <td>{{ row.assetType }}</td>
              <td>{{ row.assetClassification ?? 'Tất cả' }}</td>
              <td>
                <span
                  :class="
                    'audit-status-pill ' +
                    (row.status === 'Đã kiểm kê' ? 'done' : row.status === 'Đang kiểm kê' ? 'doing' : 'pending')
                  "
                >
                  {{ row.status }}
                </span>
              </td>
              <td>
                <div class="audit-progress-cell">
                  <div class="audit-progress-track" aria-hidden="true">
                    <div class="audit-progress-fill" :style="{ width: `${row.progress}%` }" />
                  </div>
                  <span>({{ row.progress }}%)</span>
                </div>
              </td>
              <td v-if="activeTab !== 'quantity'">
                <span v-if="row.syncStatus === 'Đồng bộ lỗi'" class="audit-sync-error">{{ row.syncStatus }}</span>
                <template v-else>{{ row.syncStatus }}</template>
              </td>
              <td class="audit-list-action-cell">
                <div class="audit-row-actions">
                  <button
                    type="button"
                    class="audit-row-btn"
                    title="Xem chi tiết"
                    :aria-label="`Xem chi tiết ${row.purpose}`"
                    @click="selectedId = row.id"
                  >
                    <Eye :size="15" />
                  </button>
                  <button
                    v-if="activeTab === 'summary' && role !== 'member'"
                    type="button"
                    class="audit-row-btn audit-history-button"
                    :title="t('log')"
                    :aria-label="t('log')"
                    data-no-translate
                    @click="openLog(row.id)"
                  >
                    <History :size="15" />
                  </button>
                  <button
                    v-if="activeTab !== 'summary'"
                    type="button"
                    class="audit-row-btn danger"
                    title="Xóa"
                    :aria-label="`Xóa ${row.purpose}`"
                    @click="handleDelete(row)"
                  >
                    <Trash2 :size="15" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <footer class="audit-footer">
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
              @change="onPageSizeChange"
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

    <CustomizeInterfaceDrawer :open="layoutOpen" @close="layoutOpen = false" @saved="msg => toast = msg" />

    <ScheduleAuditDialog
      v-if="createOpen"
      :organization="organization"
      :initial-kind="activeTab === 'quantity' ? 'quantity' : 'detail'"
      @close="createOpen = false"
      @schedule="handleCreate"
    />

    <div v-if="toast" class="toast" role="status">
      {{ toast }}
      <button type="button" aria-label="Đóng thông báo" @click="toast = ''">
        <X :size="16" />
      </button>
    </div>
  </section>
</template>
