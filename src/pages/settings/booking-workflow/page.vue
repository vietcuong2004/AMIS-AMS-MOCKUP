<script>
import { mapState } from 'vuex'
import { ArrowLeft, Columns3, FolderOpen, Pencil, RefreshCw, Search } from 'lucide-vue-next'
import { matches } from '@/pages/car-management/car-assignment/booking/model.js'
import { observedRuns, processDetails, processGroup, processIds, settingsBusiness } from './shared/workflow-processes.js'
import { readSettings } from './shared/workflow-demo.js'
import './shared/workflow-layout.css'
import './workflow-process-list.css'

const columns = [
  ['title', 'Tên quy trình'],
  ['version', 'Phiên bản'],
  ['group', 'Nhóm'],
  ['createdAt', 'Ngày tạo'],
  ['creator', 'Người tạo'],
  ['status', 'Trạng thái'],
  ['runs', 'Số lượt chạy'],
  ['updatedAt', 'Sửa đổi lần cuối'],
  ['actions', 'Thao tác'],
]

const statuses = { default: 'Mặc định', configured: 'Đã thiết lập' }
const editTime = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh' })
const runCountHelp = 'Số lần HCTH chuyển đơn vào quy trình theo lịch sử điều phối.'

export default {
  name: 'BookingWorkflowPage',
  components: {
    ArrowLeft,
    Columns3,
    FolderOpen,
    Pencil,
    RefreshCw,
    Search,
  },
  data() {
    return {
      columns,
      statuses,
      editTime,
      runCountHelp,
      processGroup,
      processIds,
      query: '',
      status: '',
      showColumns: false,
      hidden: [],
      settings: readSettings(settingsBusiness()),
    }
  },
  computed: {
    ...mapState('car', ['bookings', 'loading', 'loadError']),
    visibleColumns() {
      return columns.filter(([id]) => !this.hidden.includes(id))
    },
    rows() {
      const { updatedAt: metadata, details } = this.settings
      return processIds.flatMap(id => {
        const process = processDetails(id, details)
        const processStatus = metadata[id] ? 'configured' : 'default'
        if (!matches(this.query, process.title, processGroup) || (this.status && this.status !== processStatus)) return []
        const lastEdit = [metadata[id], metadata.shared].filter(Boolean).sort().at(-1)
        return [{ id, process, processStatus, lastEdit }]
      })
    },
  },
  mounted() {
    if (!this.bookings.length) {
      this.$store.dispatch('car/fetchState')
    }
  },
  methods: {
    observedRuns,
    processDetails,
    refresh() {
      this.settings = readSettings(settingsBusiness())
      this.$store.dispatch('car/fetchState', false)
    },
    toggleColumn(id, checked) {
      this.hidden = checked ? this.hidden.filter(item => item !== id) : [...this.hidden, id]
    },
    openProcess(id) {
      this.$router.push({ name: id === 'company' ? 'workflow-company' : 'workflow-self-managed' })
    },
    goBack() {
      this.$router.push({ name: 'calendar' })
    },
  },
}
</script>

<template>
  <main class="wf-process-list" aria-labelledby="wf-process-list-heading">
    <header class="wf-toolbar">
      <div>
        <button type="button" class="icon-button" aria-label="Quay lại" @click="goBack">
          <ArrowLeft :size="20" />
        </button>
        <h1 id="wf-process-list-heading">Quy trình đặt xe</h1>
      </div>
    </header>

    <div class="wf-process-layout">
      <aside class="wf-pane wf-process-groups" aria-label="Nhóm quy trình">
        <h2>Nhóm quy trình</h2>
        <div class="wf-process-group"><FolderOpen :size="17" />{{ processGroup }}</div>
        <ul>
          <li v-for="id in processIds" :key="id">
            <button type="button" @click="openProcess(id)">{{ processDetails(id, settings.details).title }}</button>
          </li>
        </ul>
      </aside>

      <section class="wf-pane wf-process-table-pane" aria-label="Danh sách quy trình">
        <div class="wf-process-tools">
          <label class="search wf-process-search">
            <Search :size="17" aria-hidden="true" />
            <input v-model="query" type="search" aria-label="Tìm kiếm quy trình" placeholder="Tìm kiếm quy trình" />
          </label>
          <label class="wf-process-status">
            <span class="sr-only">Lọc theo trạng thái</span>
            <select v-model="status">
              <option value="">Tất cả trạng thái</option>
              <option v-for="[id, label] in Object.entries(statuses)" :key="id" :value="id">{{ label }}</option>
            </select>
          </label>
          <div class="wf-process-toolbar-end">
            <button type="button" class="button" aria-label="Làm mới" title="Làm mới" :disabled="loading" @click="refresh">
              <RefreshCw :size="16" />
            </button>
            <div class="wf-process-columns">
              <button
                type="button"
                class="button"
                :aria-expanded="showColumns"
                aria-label="Thiết lập hiển thị cột"
                @click="showColumns = !showColumns"
              >
                <Columns3 :size="16" />
              </button>
              <div v-if="showColumns" class="wf-process-column-menu">
                <label v-for="[id, label] in columns" :key="id">
                  <input
                    type="checkbox"
                    :checked="!hidden.includes(id)"
                    :disabled="id === 'title' || id === 'actions'"
                    @change="toggleColumn(id, $event.target.checked)"
                  />
                  {{ label }}
                </label>
              </div>
            </div>
          </div>
        </div>

        <p v-if="loadError" class="wf-process-feedback" role="status">Chưa tải được số lượt chạy. {{ loadError }}</p>

        <div class="wf-process-table-scroll">
          <table class="wf-process-table">
            <thead>
              <tr>
                <th v-for="[id, title] in visibleColumns" :key="id" scope="col" :title="id === 'runs' ? runCountHelp : undefined">
                  {{ title }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="{ id, process, processStatus, lastEdit } in rows" :key="id">
                <td v-for="[column] in visibleColumns" :key="column">
                  <button v-if="column === 'title'" type="button" class="wf-process-link" @click="openProcess(id)">
                    {{ process.title }}
                  </button>
                  <template v-else-if="column === 'version'">V{{ process.version }}</template>
                  <template v-else-if="column === 'group'">{{ processGroup }}</template>
                  <span v-else-if="column === 'createdAt'" aria-label="Chưa có dữ liệu ngày tạo">—</span>
                  <span v-else-if="column === 'creator'" aria-label="Chưa có dữ liệu người tạo">—</span>
                  <span v-else-if="column === 'status'" :class="'wf-process-badge ' + processStatus">
                    {{ statuses[processStatus] }}
                  </span>
                  <template v-else-if="column === 'runs'">{{ loading || loadError ? '—' : observedRuns(bookings, id) }}</template>
                  <template v-else-if="column === 'updatedAt'">
                    <time v-if="lastEdit" :dateTime="lastEdit">{{ editTime.format(new Date(lastEdit)) }}</time>
                    <template v-else>—</template>
                  </template>
                  <button
                    v-else-if="column === 'actions'"
                    type="button"
                    class="icon-button"
                    :aria-label="'Chỉnh sửa ' + process.title"
                    title="Chỉnh sửa"
                    @click="openProcess(id)"
                  >
                    <Pencil :size="16" />
                  </button>
                </td>
              </tr>
              <tr v-if="!rows.length">
                <td :colspan="visibleColumns.length" class="wf-process-empty">Không tìm thấy quy trình phù hợp.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  </main>
</template>
