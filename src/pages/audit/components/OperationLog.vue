<script>
import { mapGetters } from 'vuex'
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ClipboardList,
  Columns3,
  Download,
  RotateCw,
  Search,
} from 'lucide-vue-next'
import Dialog from '@/components/Dialog.vue'
import { getAuditCopy } from '../audit-copy.js'
import {
  formatTimestamp,
  isoDate,
  localDate,
  operators,
  sources,
} from '../operation-log-data.js'
import { exportOperationLog } from '../operation-log-export.js'

const columns = ['time', 'employeeName', 'source', 'action', 'code', 'name', 'changes', 'comment']
const filterPresets = ['period', 'today', 'week', 'month', 'custom']

function includesAsset(asset, query) {
  const normalize = value =>
    value
      .toLowerCase()
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .replace(/đ/g, 'd')
  return normalize(asset.code + ' ' + asset.name).includes(normalize(query.trim()))
}

function dateRange(period, record, entries) {
  const today = localDate()
  if (period === 'today') return [today, today]
  if (period === 'month') {
    const [year, month] = today.split('-').map(Number)
    return [today.slice(0, 7) + '-01', new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10)]
  }
  if (period === 'week') {
    const monday = new Date(today + 'T00:00:00Z')
    monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7))
    const sunday = new Date(monday)
    sunday.setUTCDate(sunday.getUTCDate() + 6)
    return [monday.toISOString().slice(0, 10), sunday.toISOString().slice(0, 10)]
  }
  const days = [isoDate(record.createdDate), isoDate(record.toDate), ...entries.map(entry => entry.at.slice(0, 10))]
    .filter(Boolean)
    .sort()
  return [days[0] ?? '', days.at(-1) ?? '']
}

export default {
  name: 'OperationLog',
  components: {
    ArrowDown,
    ArrowLeft,
    ArrowUp,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    ClipboardList,
    Columns3,
    Download,
    RotateCw,
    Search,
    Dialog,
  },
  props: {
    record: {
      type: Object,
      default: undefined,
    },
    entries: {
      type: Array,
      required: true,
    },
    role: {
      type: String,
      required: true,
    },
  },
  emits: ['back'],
  data() {
    return {
      columns,
      filterPresets,
      operators,
      period: 'period',
      custom: ['', ''],
      staff: [],
      channels: [],
      query: '',
      visible: [...columns],
      ascending: false,
      pageSize: 20,
      page: 1,
      expanded: [],
      expandedChanges: {},
      asset: null,
      loading: true,
      timer: null,
    }
  },
  computed: {
    ...mapGetters('app', ['isEnglish']),
    t() {
      return getAuditCopy(this.isEnglish)
    },
    range() {
      if (this.period === 'custom') return this.custom
      return this.record ? dateRange(this.period, this.record, this.entries) : ['', '']
    },
    from() {
      return this.range[0]
    },
    to() {
      return this.range[1]
    },
    staffOptions() {
      return [...new Set(this.entries.map(entry => entry.operator))].map(value => ({
        value,
        label: operators[value].employee,
      }))
    },
    sourceOptions() {
      return sources.map(value => ({
        value,
        label: this.t(value === 'import' ? 'importSource' : value),
      }))
    },
    filtered() {
      return this.entries
        .filter(entry => {
          const date = entry.at.slice(0, 10)
          return (
            (!this.from || date >= this.from) &&
            (!this.to || date <= this.to) &&
            (!this.staff.length || this.staff.includes(entry.operator)) &&
            (!this.channels.length || this.channels.includes(entry.source)) &&
            (!this.query.trim() ||
              (entry.asset && includesAsset(entry.asset, this.query)) ||
              entry.affected?.some(detail => includesAsset(detail.asset, this.query)))
          )
        })
        .sort((first, second) => (this.ascending ? first.at.localeCompare(second.at) : second.at.localeCompare(first.at)))
    },
    lastPage() {
      return Math.max(1, Math.ceil(this.filtered.length / this.pageSize))
    },
    currentPage() {
      return Math.min(this.page, this.lastPage)
    },
    start() {
      return (this.currentPage - 1) * this.pageSize
    },
    shownColumns() {
      return columns.filter(column => this.visible.includes(column))
    },
    accessible() {
      return this.role !== 'member' && this.record && this.record.schedule?.kind !== 'quantity'
    },
    assetFields() {
      return this.asset
        ? [
            ['code', this.asset.code],
            ['name', this.asset.name],
            ['serial', this.asset.serialNo],
            ['assetType', this.asset.assetType],
            ['book', this.asset.quantity],
            ['managementUnit', this.asset.managementUnit],
            ['location', this.asset.location],
          ]
        : []
    },
  },
  mounted() {
    this.reload()
  },
  beforeUnmount() {
    window.clearTimeout(this.timer)
  },
  methods: {
    formatTimestamp,
    reload() {
      this.loading = true
      window.clearTimeout(this.timer)
      this.timer = window.setTimeout(() => {
        this.loading = false
      }, 220)
    },
    valueLabel(value) {
      if (typeof value === 'boolean') return this.t(value ? 'counted' : 'uncounted')
      if (value && typeof value === 'object') return value.name
      return value === null || value === '' ? '—' : String(value)
    },
    summaryLabel(entry) {
      return this.t(entry.action === 'autoFill' ? 'autoFillSummary' : 'importSummary').replace(
        '{count}',
        String(entry.affected?.length ?? 0),
      )
    },
    toggleExpand(entryId) {
      this.expanded = this.expanded.includes(entryId)
        ? this.expanded.filter(id => id !== entryId)
        : [...this.expanded, entryId]
    },
    toggleStaff(val, checked) {
      this.staff = checked ? [...this.staff, val] : this.staff.filter(v => v !== val)
      this.page = 1
    },
    toggleChannel(val, checked) {
      this.channels = checked ? [...this.channels, val] : this.channels.filter(v => v !== val)
      this.page = 1
    },
    toggleColumn(col, checked) {
      this.visible = checked ? [...this.visible, col] : this.visible.filter(v => v !== col)
    },
    selectPreset(preset, event) {
      if (preset === 'custom' && this.period !== 'custom') this.custom = [this.from, this.to]
      this.period = preset
      this.page = 1
      if (preset !== 'custom') {
        const details = event.currentTarget.closest('details')
        if (details) details.open = false
      }
    },
    toggleExpandedChange(key) {
      this.expandedChanges = { ...this.expandedChanges, [key]: !this.expandedChanges[key] }
    },
    handleExport() {
      if (!this.record) return
      const rows = this.filtered.map(entry => {
        const operator = operators[entry.operator]
        const data = {
          time: formatTimestamp(entry.at),
          employeeName: `${operator.employee} (${operator.account})`,
          source: this.t(entry.source === 'import' ? 'importSource' : entry.source),
          action: this.t(entry.action),
          code: entry.asset?.code ?? (entry.affected ? `(${entry.affected.length} ${this.t('assets')})` : ''),
          name: entry.asset?.name ?? '',
          changes: entry.affected
            ? this.summaryLabel(entry)
            : entry.changes?.map(change => `${this.t(change.field)}: ${this.valueLabel(change.before)} → ${this.valueLabel(change.after)}`).join('\n') ??
              '',
          comment: entry.note ?? '',
        }
        return this.shownColumns.map(column => data[column])
      })
      exportOperationLog([this.shownColumns.map(this.t), ...rows], this.record.id)
    },
    onCustomFromInput(e) {
      this.custom = [e.target.value, this.custom[1]]
      this.page = 1
    },
    onCustomToInput(e) {
      this.custom = [this.custom[0], e.target.value]
      this.page = 1
    },
    onQueryInput(e) {
      this.query = e.target.value
      this.page = 1
    },
    onPageSizeChange(e) {
      this.pageSize = Number(e.target.value)
      this.page = 1
    },
  },
}
</script>

<template>
  <section class="audit-page audit-log-page" :aria-label="t('log')" data-no-translate>
    <header class="audit-log-heading">
      <button type="button" class="button audit-log-back" @click="$emit('back')">
        <ArrowLeft :size="17" />{{ t('back') }}
      </button>
      <div>
        <h1>{{ t('log') }}</h1>
        <p v-if="record">{{ t('session') }}: <strong>{{ record.purpose }}</strong></p>
      </div>
    </header>

    <div v-if="!accessible" class="audit-card">
      <div class="audit-log-empty">
        <ClipboardList :size="34" />
        <p>{{ t(record ? 'noAccess' : 'missing') }}</p>
      </div>
    </div>

    <div v-else class="audit-card">
      <div class="audit-toolbar">
        <div class="audit-toolbar-left">
          <details class="audit-log-filter audit-log-period">
            <summary>{{ t(period) }}<ChevronDown :size="14" /></summary>
            <div class="audit-log-menu">
              <button
                v-for="preset in filterPresets"
                :key="preset"
                type="button"
                class="audit-log-text-button"
                :aria-pressed="period === preset"
                @click="selectPreset(preset, $event)"
              >
                {{ t(preset) }}
              </button>
              <div v-if="period === 'custom'" class="audit-log-date-range">
                <label>
                  {{ t('from') }}
                  <input type="date" :value="custom[0]" @input="onCustomFromInput" />
                </label>
                <label>
                  {{ t('to') }}
                  <input type="date" :value="custom[1]" @input="onCustomToInput" />
                </label>
              </div>
            </div>
          </details>

          <details class="audit-log-filter">
            <summary>{{ t('employeeName') }}<span>{{ staff.length || t('all') }}</span><ChevronDown :size="14" /></summary>
            <div class="audit-log-menu">
              <button type="button" class="audit-log-text-button" @click="staff = []; page = 1">{{ t('all') }}</button>
              <label v-for="option in staffOptions" :key="option.value">
                <input
                  type="checkbox"
                  :checked="staff.includes(option.value)"
                  @change="toggleStaff(option.value, $event.target.checked)"
                />
                {{ option.label }}
              </label>
            </div>
          </details>

          <details class="audit-log-filter">
            <summary>{{ t('source') }}<span>{{ channels.length || t('all') }}</span><ChevronDown :size="14" /></summary>
            <div class="audit-log-menu">
              <button type="button" class="audit-log-text-button" @click="channels = []; page = 1">{{ t('all') }}</button>
              <label v-for="option in sourceOptions" :key="option.value">
                <input
                  type="checkbox"
                  :checked="channels.includes(option.value)"
                  @change="toggleChannel(option.value, $event.target.checked)"
                />
                {{ option.label }}
              </label>
            </div>
          </details>

          <label class="audit-search">
            <Search :size="15" />
            <input
              :aria-label="t('search')"
              :placeholder="t('search')"
              :value="query"
              @input="onQueryInput"
            />
          </label>
          <small v-if="from && to" class="audit-log-range">
            {{ from.split('-').reverse().join('/') }} – {{ to.split('-').reverse().join('/') }}
          </small>
        </div>

        <div class="audit-toolbar-right">
          <button type="button" class="button" @click="reload"><RotateCw :size="15" />{{ t('reload') }}</button>
          <button type="button" class="button" :disabled="loading || !filtered.length" @click="handleExport">
            <Download :size="15" />{{ t('export') }}
          </button>
          <details class="audit-log-filter audit-log-column-filter">
            <summary :aria-label="t('columns')" :title="t('columns')"><Columns3 :size="16" /></summary>
            <div class="audit-log-menu">
              <label v-for="column in columns" :key="column">
                <input
                  type="checkbox"
                  :checked="visible.includes(column)"
                  :disabled="visible.length === 1 && visible.includes(column)"
                  @change="toggleColumn(column, $event.target.checked)"
                />
                {{ t(column) }}
              </label>
            </div>
          </details>
        </div>
      </div>

      <div class="audit-table-wrap" :aria-busy="loading">
        <table class="audit-table audit-log-table">
          <thead>
            <tr>
              <th
                v-for="column in shownColumns"
                :key="column"
                scope="col"
                :data-column="column"
                :aria-sort="column === 'time' ? (ascending ? 'ascending' : 'descending') : undefined"
              >
                <button
                  v-if="column === 'time'"
                  type="button"
                  class="audit-log-sort"
                  :title="t(ascending ? 'descending' : 'ascending')"
                  @click="ascending = !ascending; page = 1"
                >
                  {{ t(column) }}
                  <ArrowUp v-if="ascending" :size="13" />
                  <ArrowDown v-else :size="13" />
                </button>
                <template v-else>{{ t(column) }}</template>
              </th>
            </tr>
          </thead>
          <tbody>
            <template v-if="loading">
              <tr v-for="index in 5" :key="index" :aria-label="t('loading')">
                <td v-for="column in shownColumns" :key="column"><div class="audit-log-skeleton" /></td>
              </tr>
            </template>
            <tr v-else-if="!filtered.length">
              <td :colspan="shownColumns.length">
                <div class="audit-log-empty" role="status">
                  <ClipboardList :size="36" />
                  <p>{{ t(entries.length ? 'emptyFilter' : 'empty') }}</p>
                </div>
              </td>
            </tr>
            <template v-for="entry in filtered.slice(start, start + pageSize)" v-else :key="entry.id">
              <tr :class="entry.affected ? 'audit-log-summary' : undefined" :data-entry-source="entry.source">
                <td v-for="column in shownColumns" :key="column" :data-column="column">
                  <span
                    v-if="column === 'time'"
                    class="audit-log-time"
                    :title="entry.clientDate && entry.clientDate !== entry.at ? `${t('clientDate')}: ${formatTimestamp(entry.clientDate)}` : undefined"
                  >
                    {{ formatTimestamp(entry.at) }}
                  </span>
                  <span v-else-if="column === 'employeeName'" :title="`${t('account')}: ${operators[entry.operator].account}`">
                    {{ operators[entry.operator].employee }}<small>{{ operators[entry.operator].account }}</small>
                  </span>
                  <span v-else-if="column === 'source'" :class="`audit-log-badge ${entry.source}`">
                    {{ t(entry.source === 'import' ? 'importSource' : entry.source) }}
                  </span>
                  <template v-else-if="column === 'action'">{{ t(entry.action) }}</template>
                  <template v-else-if="column === 'code'">
                    <button
                      v-if="entry.affected"
                      type="button"
                      class="audit-log-expand"
                      :title="t(expanded.includes(entry.id) ? 'collapse' : 'expand')"
                      :aria-label="t(expanded.includes(entry.id) ? 'collapse' : 'expand')"
                      :aria-expanded="expanded.includes(entry.id)"
                      :aria-controls="expanded.includes(entry.id) ? 'affected-' + entry.id : undefined"
                      @click="toggleExpand(entry.id)"
                    >
                      <ChevronDown v-if="expanded.includes(entry.id)" :size="16" />
                      <ChevronRight v-else :size="16" />
                      ({{ entry.affected.length }} {{ t('assets') }})
                    </button>
                    <button
                      v-else-if="entry.asset"
                      type="button"
                      class="audit-log-text-button code"
                      @click="asset = entry.asset"
                    >
                      {{ entry.asset.code }}
                    </button>
                  </template>
                  <template v-else-if="column === 'name'">{{ entry.asset?.name }}</template>
                  <template v-else-if="column === 'changes'">
                    <template v-if="entry.affected">{{ summaryLabel(entry) }}</template>
                    <template v-else-if="entry.changes">
                      <ul :class="'audit-log-changes' + (expandedChanges[entry.id] ? ' expanded' : '')">
                        <li
                          v-for="change in expandedChanges[entry.id] ? entry.changes : entry.changes.slice(0, 2)"
                          :key="change.field"
                        >
                          {{ t(change.field) }}: <span>{{ valueLabel(change.before) }}</span> → <strong>{{ valueLabel(change.after) }}</strong>
                        </li>
                      </ul>
                      <button
                        v-if="entry.changes.length > 2"
                        type="button"
                        class="audit-log-text-button"
                        :aria-expanded="Boolean(expandedChanges[entry.id])"
                        @click="toggleExpandedChange(entry.id)"
                      >
                        {{ t(expandedChanges[entry.id] ? 'less' : 'more') }}
                      </button>
                    </template>
                  </template>
                  <template v-else-if="column === 'comment'">
                    {{ entry.note }}
                    <button
                      v-if="entry.affected && !visible.includes('code') && shownColumns.at(-1) === 'comment'"
                      type="button"
                      class="audit-log-expand"
                      :title="t(expanded.includes(entry.id) ? 'collapse' : 'expand')"
                      :aria-label="t(expanded.includes(entry.id) ? 'collapse' : 'expand')"
                      :aria-expanded="expanded.includes(entry.id)"
                      @click="toggleExpand(entry.id)"
                    >
                      <ChevronDown v-if="expanded.includes(entry.id)" :size="16" />
                      <ChevronRight v-else :size="16" />
                      ({{ entry.affected.length }} {{ t('assets') }})
                    </button>
                  </template>
                  <button
                    v-if="entry.affected && !visible.includes('code') && column === shownColumns.at(-1) && column !== 'comment'"
                    type="button"
                    class="audit-log-expand"
                    :title="t(expanded.includes(entry.id) ? 'collapse' : 'expand')"
                    :aria-label="t(expanded.includes(entry.id) ? 'collapse' : 'expand')"
                    :aria-expanded="expanded.includes(entry.id)"
                    @click="toggleExpand(entry.id)"
                  >
                    <ChevronDown v-if="expanded.includes(entry.id)" :size="16" />
                    <ChevronRight v-else :size="16" />
                    ({{ entry.affected.length }} {{ t('assets') }})
                  </button>
                </td>
              </tr>
              <tr v-if="entry.affected && expanded.includes(entry.id)" :id="'affected-' + entry.id" class="audit-log-affected">
                <td :colspan="shownColumns.length">
                  <table :aria-label="t('expand')">
                    <thead>
                      <tr>
                        <th scope="col">{{ t('code') }}</th>
                        <th scope="col">{{ t('name') }}</th>
                        <th scope="col">{{ t('changes') }}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="detail in entry.affected" :key="detail.asset.id">
                        <td>
                          <button type="button" class="audit-log-text-button code" @click="asset = detail.asset">
                            {{ detail.asset.code }}
                          </button>
                        </td>
                        <td>{{ detail.asset.name }}</td>
                        <td>
                          <ul :class="'audit-log-changes' + (expandedChanges[`${entry.id}-${detail.asset.id}`] ? ' expanded' : '')">
                            <li
                              v-for="change in expandedChanges[`${entry.id}-${detail.asset.id}`] ? detail.changes : detail.changes.slice(0, 2)"
                              :key="change.field"
                            >
                              {{ t(change.field) }}: <span>{{ valueLabel(change.before) }}</span> → <strong>{{ valueLabel(change.after) }}</strong>
                            </li>
                          </ul>
                          <button
                            v-if="detail.changes.length > 2"
                            type="button"
                            class="audit-log-text-button"
                            :aria-expanded="Boolean(expandedChanges[`${entry.id}-${detail.asset.id}`])"
                            @click="toggleExpandedChange(`${entry.id}-${detail.asset.id}`)"
                          >
                            {{ t(expandedChanges[`${entry.id}-${detail.asset.id}`] ? 'less' : 'more') }}
                          </button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>

      <footer class="audit-footer">
        <div class="data-annotation">{{ t('total') }}: <strong>{{ filtered.length }}</strong></div>
        <div class="pagination-controls">
          <label class="page-size-select">
            {{ t('pageSize') }}
            <select :value="pageSize" @change="onPageSizeChange">
              <option v-for="size in [20, 50, 100]" :key="size">{{ size }}</option>
            </select>
          </label>
          <span class="page-range">{{ filtered.length ? start + 1 : 0 }} - {{ Math.min(start + pageSize, filtered.length) }}</span>
          <div class="page-nav-btns">
            <button type="button" class="page-nav-btn" :disabled="currentPage === 1" :aria-label="t('first')" @click="page = 1">
              <ChevronsLeft :size="16" />
            </button>
            <button type="button" class="page-nav-btn" :disabled="currentPage === 1" :aria-label="t('previous')" @click="page = currentPage - 1">
              <ChevronLeft :size="16" />
            </button>
            <button type="button" class="page-nav-btn" :disabled="currentPage === lastPage" :aria-label="t('next')" @click="page = currentPage + 1">
              <ChevronRight :size="16" />
            </button>
            <button type="button" class="page-nav-btn" :disabled="currentPage === lastPage" :aria-label="t('last')" @click="page = lastPage">
              <ChevronsRight :size="16" />
            </button>
          </div>
        </div>
      </footer>
    </div>

    <Dialog v-if="asset" :title="t('assetDetail')" :subtitle="asset.name" @close="asset = null">
      <dl class="dialog-body audit-log-asset-info">
        <div v-for="[key, value] in assetFields" :key="key">
          <dt>{{ t(key) }}</dt>
          <dd>{{ value }}</dd>
        </div>
      </dl>
      <div class="dialog-actions">
        <button type="button" class="button" @click="asset = null">{{ t('close') }}</button>
      </div>
    </Dialog>
  </section>
</template>
