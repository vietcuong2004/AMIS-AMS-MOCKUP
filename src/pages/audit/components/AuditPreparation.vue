<script>
import { mapGetters } from 'vuex'
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Download,
  FileDown,
  FileUp,
  History,
  ListChecks,
  Plus,
  RotateCw,
  Search,
  Settings,
  Trash2,
} from 'lucide-vue-next'
import Dialog from '@/components/Dialog.vue'
import { initialAssetTypes } from '@/pages/asset-type/catalog-data.js'
import { assetGroupForType, assetsMatchingSchedule } from '../audit-asset-scope.js'
import { getAuditCopy } from '../audit-copy.js'
import { assetsForAudit, blankActual, references } from '../operation-log-data.js'
import { exportAuditAssets, exportAuditAssetsByGroup } from '../operation-log-export.js'
import ExportAuditAssetsDialog from './ExportAuditAssetsDialog.vue'
import AuditProgress from './AuditProgress.vue'
import { hasAuditDifference } from '../audit-differences.js'
import AuditResultCell from './AuditResultCell.vue'
import { resultColumns } from '../audit-result-columns.js'
import StartAuditDialog, { skipAuditStartGuide } from './StartAuditDialog.vue'

const participants = [
  { code: 'NV0000190124HY', name: 'Nguyễn Vân Anh ADMIN', unit: 'ĐƠN VỊ PDMANH 1 2 3 4 5 6 7', role: 'leader' },
  { code: 'NV0000240110HN', name: 'Huỳnh Văn Phong', unit: 'Phòng Hành chính Tổng hợp', role: 'member' },
  { code: 'NV0000220518HN', name: 'Đăng Thúy', unit: 'Phòng Công nghệ thông tin', role: 'member' },
]
const typeCodes = new Map(initialAssetTypes.map(type => [type.name, type.code]))
const assetSource = { all: 'all', inUse: 'inUseSource', unused: 'unusedSource' }
const emptyValue = '—'
const clean = value => (value && value !== '-' ? value : emptyValue)
const referenceCode = (field, name) =>
  references[field].find(item => item.name === name)?.code ?? emptyValue
const assetMatches = (asset, query) => {
  const normalize = value =>
    value
      .toLocaleLowerCase()
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .replace(/đ/g, 'd')
  return normalize(asset.code + ' ' + asset.name + ' ' + asset.assetType).includes(normalize(query.trim()))
}

const baseColumns = [
  { id: 'code', display: asset => asset.code },
  { id: 'name', display: asset => asset.name },
]

const generalColumns = [
  { id: 'serial', display: asset => clean(asset.serialNo) },
  { id: 'assetType', display: asset => clean(asset.assetType) },
  { id: 'assetUnit', display: () => emptyValue },
  { id: 'assetSpecification', display: () => emptyValue },
  { id: 'managementUnit', display: asset => clean(asset.managementUnit) },
  { id: 'assetManager', display: asset => clean(asset.manager) },
]

const totals = {
  unused: asset => (asset.status === 'Chưa sử dụng' ? asset.quantity : 0),
  inUse: asset => (asset.status === 'Đang sử dụng' ? asset.quantity : 0),
  damaged: asset => (asset.status === 'Đã hỏng' ? asset.quantity : 0),
  disposal: asset => (asset.status === 'Đã thanh lý' ? asset.quantity : 0),
  totalQuantity: asset => asset.quantity,
}

const bookColumns = [
  ...Object.keys(totals).map(id => ({ id, display: asset => String(totals[id](asset)) })),
  { id: 'assetLocationCode', display: asset => referenceCode('location', asset.location) },
  { id: 'assetLocation', display: asset => clean(asset.location) },
  { id: 'allocation', display: asset => clean(asset.usageTarget) },
  { id: 'employeeCodeUsed', display: asset => referenceCode('employee', asset.employeeUser) },
  { id: 'employee', display: asset => clean(asset.employeeUser) },
  { id: 'departmentCode', display: asset => referenceCode('unit', asset.departmentUser) },
  { id: 'departmentUsed', display: asset => clean(asset.departmentUser) },
  { id: 'representativeCode', display: asset => referenceCode('representative', asset.representative) },
  { id: 'components', display: asset => clean(asset.attachedComponents) },
  { id: 'representative', display: asset => clean(asset.representative) },
]

const groupingOptions = {
  groupByType: asset => {
    const code = typeCodes.get(asset.assetType)
    return code ? `${asset.assetType} (${code})` : clean(asset.assetType)
  },
  noGrouping: () => '',
  groupByLocation: asset => clean(asset.location),
  groupByCategory: asset => assetGroupForType(asset.assetType) ?? emptyValue,
  groupByDepartment: asset => clean(asset.departmentUser),
  groupByUnit: asset => clean(asset.managementUnit),
}
const groupings = Object.keys(groupingOptions)

export default {
  name: 'AuditPreparation',
  components: {
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    Download,
    FileDown,
    FileUp,
    History,
    ListChecks,
    Plus,
    RotateCw,
    Search,
    Settings,
    Trash2,
    Dialog,
    ExportAuditAssetsDialog,
    AuditProgress,
    AuditResultCell,
    StartAuditDialog,
  },
  props: {
    record: {
      type: Object,
      required: true,
    },
    count: {
      type: Object,
      default: undefined,
    },
  },
  emits: ['close', 'update', 'start'],
  data() {
    return {
      participants,
      baseColumns,
      bookColumns,
      groupings,
      blankActual,
      emptyValue,
      tab: 'assets',
      query: '',
      differencesOnly: false,
      pickerQuery: '',
      panel: null,
      page: 1,
      pageSize: 20,
      hidden: [],
      grouping: 'groupByType',
      collapsedGroups: [],
      selectedAsset: null,
      showExport: false,
      startRequest: null,
      editForm: 'audit-edit-' + Math.random().toString(36).slice(2, 9),
    }
  },
  computed: {
    ...mapGetters('app', ['isEnglish']),
    t() {
      return getAuditCopy(this.isEnglish)
    },
    edit() {
      return this.count?.edit
    },
    editing() {
      return !!this.edit
    },
    completed() {
      return this.count?.completed ?? false
    },
    statusLabel() {
      return this.completed ? 'counted' : this.count ? 'inProgress' : 'uncounted'
    },
    assets() {
      return assetsForAudit(this.record)
    },
    members() {
      return this.record.participants ?? participants.slice(0, 1)
    },
    componentAssets() {
      return this.count ? this.assets.filter(asset => Number(asset.attachedComponents) > 0) : []
    },
    tabs() {
      return [
        { id: 'assets', label: 'countAssets', total: this.assets.length },
        ...(this.count
          ? [
              { id: 'outside', label: 'outsideAssets', total: 0 },
              {
                id: 'components',
                label: 'countComponents',
                total: this.componentAssets.reduce((sum, asset) => sum + Number(asset.attachedComponents), 0),
              },
            ]
          : []),
        { id: 'members', label: 'participants', total: this.members.length },
      ]
    },
    filtered() {
      return this.assets.filter(
        asset =>
          assetMatches(asset, this.query) &&
          (!this.completed || !this.differencesOnly || hasAuditDifference(asset, this.count?.results[asset.id])),
      )
    },
    pageCount() {
      return Math.max(1, Math.ceil(this.filtered.length / this.pageSize))
    },
    currentPage() {
      return Math.min(this.page, this.pageCount)
    },
    offset() {
      return (this.currentPage - 1) * this.pageSize
    },
    groupedAssets() {
      const map = new Map()
      for (const asset of this.filtered) {
        const groupName = groupingOptions[this.grouping](asset)
        const group = map.get(groupName)
        if (group) group.push(asset)
        else map.set(groupName, [asset])
      }
      return map
    },
    pageIds() {
      return new Set([...this.groupedAssets.values()].flat().slice(this.offset, this.offset + this.pageSize).map(asset => asset.id))
    },
    availableGeneral() {
      return this.count
        ? [
            ...generalColumns,
            {
              id: 'checked',
              display: asset => this.t(this.completed || this.count?.results[asset.id]?.checked ? 'counted' : 'uncounted'),
            },
          ]
        : generalColumns
    },
    actualColumns() {
      return this.count
        ? resultColumns.map(result => ({
            id: result.id,
            result,
            display: asset => result.value(this.count.results[asset.id] ?? blankActual) || emptyValue,
          }))
        : []
    },
    shownGeneral() {
      return this.editing ? [] : this.availableGeneral.filter(column => !this.hidden.includes(column.id))
    },
    shownBook() {
      return bookColumns.filter(column => !this.hidden.includes(column.id) && (!this.editing || column.id === 'components'))
    },
    shownActual() {
      return this.actualColumns.filter(column => !this.hidden.includes(column.id))
    },
    columns() {
      return [...baseColumns, ...this.shownGeneral, ...this.shownBook, ...this.shownActual]
    },
    candidateAssets() {
      if (this.count) return this.assets
      if (this.record.schedule) return assetsMatchingSchedule(this.record.schedule)
      return assetsForAudit({ ...this.record, preparedAssetIds: undefined })
    },
    quickResults() {
      return this.candidateAssets.filter(asset => assetMatches(asset, this.pickerQuery))
    },
    activeIds() {
      return new Set(this.assets.map(asset => asset.id))
    },
    source() {
      return this.record.schedule?.source ?? 'all'
    },
    scope() {
      return [
        ['countUnit', this.record.unit],
        ['to', this.record.toDate],
        ['assetSource', this.t(assetSource[this.source])],
        ['selectAssets', String(this.assets.length)],
        ['assetLocation', this.record.location],
        ['assetGroup', this.record.assetGroup],
        ['assetType', this.record.assetType],
        ['countKind', this.t(this.record.schedule?.kind === 'quantity' ? 'quantityKind' : 'detailKind')],
      ]
    },
  },
  watch: {
    editing(val) {
      if (val) {
        this.$nextTick(() => this.$refs.gridRef?.querySelector('.audit-grid-input')?.focus())
      }
    },
  },
  methods: {
    clean,
    changePanel(next) {
      this.selectedAsset = null
      this.panel = this.panel === next ? null : next
      this.pickerQuery = ''
    },
    updateAssets(ids) {
      if (this.selectedAsset && !ids.includes(this.selectedAsset.id)) this.selectedAsset = null
      this.$emit('update', { ...this.record, preparedAssetIds: ids })
    },
    exportRows(items) {
      return [
        this.columns.map(column => this.t(column.result?.label ?? column.id)),
        ...items.map(asset => this.columns.map(column => column.display(asset))),
      ]
    },
    exportPreparedAssets(byGroup) {
      if (byGroup) {
        exportAuditAssetsByGroup(
          [...this.groupedAssets].map(([name, items]) => ({ name, rows: this.exportRows(items) })),
          this.record.id,
        )
      } else {
        exportAuditAssets(this.exportRows(this.filtered), this.record.id)
      }
    },
    requestStart(notifyEmployees) {
      if (skipAuditStartGuide()) this.$emit('start', notifyEmployees)
      else this.startRequest = { notifyEmployees }
    },
    sumCell(column, entries) {
      if (column.result) {
        const field = column.result.numeric
        return field
          ? entries.reduce((sum, asset) => sum + (this.edit?.drafts[asset.id] ?? this.count?.results[asset.id] ?? blankActual)[field], 0)
          : null
      }
      if (column.id === 'components') return entries.reduce((sum, asset) => sum + (Number(asset.attachedComponents) || 0), 0)
      const calculate = totals[column.id]
      return calculate ? entries.reduce((sum, asset) => sum + calculate(asset), 0) : null
    },
    closeDetailsMenu(event) {
      const menu = event.currentTarget.closest('details')
      if (menu) menu.open = false
    },
    printPage() {
      window.print()
    },
    onCodeClick(event, asset) {
      this.panel = null
      if (this.count) this.count.onSelect(asset)
      else this.selectedAsset = this.selectedAsset?.id === asset.id ? null : asset
      if (this.editing) {
        event.currentTarget.closest('tr')?.querySelector('.audit-grid-input')?.focus()
      }
    },
    onQueryInput(e) {
      this.query = e.target.value
      this.page = 1
    },
    onGroupingChange(e) {
      this.grouping = e.target.value
      this.collapsedGroups = []
      this.page = 1
    },
    onPageSizeChange(e) {
      this.pageSize = Number(e.target.value)
      this.page = 1
    },
    onToggleColumn(colId, checked) {
      this.hidden = checked ? this.hidden.filter(v => v !== colId) : [...this.hidden, colId]
    },
    onToggleGroup(groupName) {
      this.collapsedGroups = !this.collapsedGroups.includes(groupName)
        ? [...this.collapsedGroups, groupName]
        : this.collapsedGroups.filter(v => v !== groupName)
    },
    onConfirmStart() {
      const notify = this.startRequest.notifyEmployees
      this.startRequest = null
      this.$emit('start', notify)
    },
  },
}
</script>

<template>
  <Dialog
    :title="record.purpose"
    :class-name="`audit-workspace-dialog ${count ? 'audit-detail-dialog' : 'audit-preparation-dialog'}${completed ? ' audit-completed-dialog' : ''}`"
    :close-label="t('close')"
    @close="$emit('close')"
  >
    <template #headerActions>
      <span :class="`audit-status-pill ${completed ? 'done' : count ? 'doing' : 'pending'}`" data-no-translate>
        {{ t(statusLabel) }}
      </span>
    </template>

    <div :class="`audit-preparation ${count ? 'audit-detail-content' : ''}`" data-no-translate>
      <AuditProgress v-if="count" :assets="assets" :results="count.results" :completed="completed" />
      <div class="audit-card audit-preparation-card">
        <div class="audit-tabs" role="tablist" :aria-label="t(count ? statusLabel : 'preparation')">
          <button
            v-for="item in tabs"
            :id="`audit-preparation-${item.id}-tab`"
            :key="item.id"
            type="button"
            role="tab"
            aria-controls="audit-preparation-content"
            :aria-selected="tab === item.id"
            :class="'audit-tab' + (tab === item.id ? ' active' : '')"
            @click="tab = item.id; panel = null"
          >
            {{ t(item.label) }} <span :data-empty="item.total === 0">{{ item.total }}</span>
          </button>
        </div>

        <details class="audit-preparation-scope">
          <summary :aria-label="t('scopeDetails')" :title="t('scopeDetails')"><ChevronDown :size="15" /></summary>
          <dl>
            <div v-for="[key, value] in scope" :key="key">
              <dt>{{ t(key) }}</dt>
              <dd>{{ value === 'Tất cả' ? t('all') : value }}</dd>
            </div>
          </dl>
        </details>

        <div id="audit-preparation-content" class="audit-preparation-tab-panel" role="tabpanel" :aria-labelledby="`audit-preparation-${tab}-tab`">
          <div v-if="tab === 'assets' || (tab === 'members' && !completed)" class="audit-toolbar">
            <template v-if="tab === 'assets'">
              <div class="audit-toolbar-left">
                <label class="audit-search">
                  <Search :size="16" />
                  <input
                    :value="query"
                    :aria-label="t('assetsSearch')"
                    :placeholder="t('assetsSearch')"
                    @input="onQueryInput"
                  />
                </label>
                <select
                  class="audit-preparation-grouping"
                  :aria-label="t('groupBy')"
                  :value="grouping"
                  @change="onGroupingChange"
                >
                  <option v-for="value in groupings" :key="value" :value="value">{{ t(value) }}</option>
                </select>
              </div>
              <div class="audit-toolbar-right">
                <template v-if="!completed">
                  <button type="button" class="button audit-preparation-quick" :aria-expanded="panel === 'quick'" @click="changePanel('quick')">
                    <ListChecks :size="16" />{{ t('quickSelect') }}
                  </button>
                  <button
                    type="button"
                    class="tool-square-btn"
                    :aria-label="t('refreshAssets')"
                    :title="t('refreshAssets')"
                    :aria-expanded="panel === 'reload'"
                    @click="count ? (panel = null, count.onReload()) : changePanel('reload')"
                  >
                    <RotateCw :size="16" />
                  </button>
                  <button
                    type="button"
                    class="tool-square-btn"
                    :aria-label="t('exportAssets')"
                    :title="t('exportAssets')"
                    :disabled="!filtered.length"
                    @click="showExport = true"
                  >
                    <Download :size="16" />
                  </button>
                </template>
                <button
                  v-if="count"
                  type="button"
                  class="tool-square-btn"
                  :aria-label="t('exportResults')"
                  :title="t('exportResults')"
                  @click="count.onExport"
                >
                  <FileDown :size="16" />
                </button>
                <button
                  v-if="count && !completed"
                  type="button"
                  class="tool-square-btn"
                  :aria-label="t('import')"
                  :title="t('import')"
                  @click="panel = null; count.onAction('import')"
                >
                  <FileUp :size="16" /><span class="sr-only">{{ t('import') }}</span>
                </button>
                <button
                  type="button"
                  class="tool-square-btn"
                  :aria-label="t('columns')"
                  :title="t('columns')"
                  :aria-expanded="panel === 'columns'"
                  @click="changePanel('columns')"
                >
                  <Settings :size="16" />
                </button>
                <button
                  v-if="count?.onOpenLog"
                  type="button"
                  class="tool-square-btn audit-history-button"
                  :title="t('log')"
                  :aria-label="t('log')"
                  @click="count.onOpenLog"
                >
                  <History :size="16" /><span class="sr-only">{{ t('log') }}</span>
                </button>
              </div>
            </template>
            <button v-else type="button" class="button" :aria-expanded="panel === 'people'" @click="changePanel('people')">
              <Plus :size="16" />{{ t('addMember') }}
            </button>
          </div>

          <div v-if="panel === 'quick'" class="audit-preparation-panel">
            <div class="audit-preparation-panel-heading">
              <input v-model="pickerQuery" :aria-label="t('search')" :placeholder="t('search')" />
              <button
                v-if="!count"
                type="button"
                class="button"
                :disabled="!quickResults.length"
                @click="updateAssets([...new Set([...activeIds, ...quickResults.map(asset => asset.id)])])"
              >
                {{ t('selectMatching') }}
              </button>
            </div>
            <div class="audit-preparation-options">
              <template v-if="quickResults.length">
                <template v-for="asset in quickResults" :key="asset.id">
                  <button
                    v-if="count"
                    type="button"
                    class="button"
                    @click="panel = null; count.onSelect(asset)"
                  >
                    {{ asset.code }} · {{ asset.name }}
                  </button>
                  <label v-else>
                    <input
                      type="checkbox"
                      :checked="activeIds.has(asset.id)"
                      @change="updateAssets($event.target.checked ? [...activeIds, asset.id] : [...activeIds].filter(id => id !== asset.id))"
                    />
                    {{ asset.code }} · {{ asset.name }}
                  </label>
                </template>
              </template>
              <p v-else>{{ t('noOptions') }}</p>
            </div>
          </div>

          <div v-if="panel === 'reload'" class="audit-preparation-panel audit-preparation-panel-heading">
            <span>{{ t('refreshAssetsConfirm') }}</span>
            <button type="button" class="button" @click="panel = null">{{ t('dismiss') }}</button>
            <button
              type="button"
              class="button primary"
              @click="$emit('update', { ...record, preparedAssetIds: undefined }); page = 1; panel = null"
            >
              {{ t('update') }}
            </button>
          </div>

          <div v-if="panel === 'columns'" class="audit-preparation-panel audit-preparation-options">
            <label v-for="column in [...availableGeneral, ...bookColumns, ...actualColumns]" :key="column.id">
              <input
                type="checkbox"
                :checked="!hidden.includes(column.id)"
                @change="onToggleColumn(column.id, $event.target.checked)"
              />
              {{ t(column.result?.label ?? column.id) }}
            </label>
          </div>

          <div v-if="panel === 'people'" class="audit-preparation-panel audit-preparation-options">
            <button
              v-for="person in participants"
              :key="person.code"
              type="button"
              class="button"
              :disabled="members.some(member => member.code === person.code)"
              @click="$emit('update', { ...record, participants: [...members, person] }); panel = null"
            >
              <Plus :size="15" />{{ person.name }}
            </button>
          </div>

          <div v-if="tab === 'assets' && selectedAsset" class="audit-preparation-panel audit-preparation-asset-preview">
            <div>
              <strong>{{ selectedAsset.code }} · {{ selectedAsset.name }}</strong>
              <span>{{ selectedAsset.assetType }} · {{ selectedAsset.managementUnit }} · {{ clean(selectedAsset.location) }}</span>
            </div>
            <button type="button" class="button" @click="selectedAsset = null">{{ t('close') }}</button>
          </div>

          <template v-if="tab === 'assets'">
            <div class="audit-table-wrap">
              <table
                ref="gridRef"
                :class="`audit-table audit-preparation-grid ${count ? 'audit-count-grid' : ''}${editing ? ' audit-count-editing' : ''}`"
              >
                <thead>
                  <tr>
                    <th v-for="column in baseColumns" :key="column.id" :rowspan="2" scope="col" :data-column="column.id">
                      {{ t(column.id) }}
                    </th>
                    <th v-if="shownGeneral.length" :colspan="shownGeneral.length" scope="colgroup">{{ t('generalInfo') }}</th>
                    <th v-if="shownBook.length" :colspan="shownBook.length" scope="colgroup">{{ t('bookGroup') }}</th>
                    <th v-if="shownActual.length" :colspan="shownActual.length" scope="colgroup">{{ t('actualGroup') }}</th>
                    <th v-if="!count" :rowspan="2" scope="col">{{ t('actions') }}</th>
                  </tr>
                  <tr>
                    <th
                      v-for="column in [...shownGeneral, ...shownBook, ...shownActual]"
                      :key="column.id"
                      scope="col"
                      :data-column="column.id"
                      :data-result-number="column.result?.numeric ? true : undefined"
                    >
                      {{ t(column.result?.label ?? column.id) }}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-if="!filtered.length">
                    <td :colspan="columns.length + (count ? 0 : 1)" class="audit-empty">
                      {{ t(completed && differencesOnly && !query ? 'noAuditDiscrepancies' : 'noMatchingAssets') }}
                    </td>
                  </tr>
                  <template v-for="[groupName, group] in [...groupedAssets]" :key="groupName">
                    <template v-if="group.filter(a => pageIds.has(a.id)).length > 0">
                      <tr v-if="groupName" class="audit-preparation-group">
                        <th :colspan="2" scope="row">
                          <button
                            type="button"
                            class="audit-preparation-group-toggle"
                            :aria-expanded="!collapsedGroups.includes(groupName)"
                            @click="onToggleGroup(groupName)"
                          >
                            <ChevronDown v-if="!collapsedGroups.includes(groupName)" :size="15" />
                            <ChevronRight v-else :size="15" />
                            {{ groupName }}
                          </button>
                        </th>
                        <td
                          v-for="column in columns.slice(2)"
                          :key="column.id"
                          :data-column="column.id"
                          :data-result-number="column.result?.numeric ? true : undefined"
                        >
                          {{ sumCell(column, group) }}
                        </td>
                        <td v-if="!count" />
                      </tr>
                      <template v-if="!collapsedGroups.includes(groupName)">
                        <tr
                          v-for="asset in group.filter(a => pageIds.has(a.id))"
                          :key="asset.id"
                          :data-selected="count?.selectedId === asset.id || undefined"
                        >
                          <td
                            v-for="column in columns"
                            :key="column.id"
                            :data-column="column.id"
                            :data-result-number="column.result?.numeric ? true : undefined"
                          >
                            <button
                              v-if="column.id === 'code'"
                              type="button"
                              class="audit-log-text-button audit-preparation-value code"
                              :aria-expanded="editing ? undefined : (count?.selectedId ?? selectedAsset?.id) === asset.id"
                              :title="column.display(asset)"
                              @click="onCodeClick($event, asset)"
                            >
                              {{ column.display(asset) }}
                            </button>
                            <AuditResultCell
                              v-else-if="edit && column.result?.field"
                              :field="column.result.field"
                              :actual="edit.drafts[asset.id] ?? count?.results[asset.id] ?? blankActual"
                              :form="editForm"
                              :label="`${t(column.result.label ?? column.id)} · ${asset.code}`"
                              @focus="edit.onFocus(asset.id)"
                              @change="next => edit.onChange(asset.id, next)"
                            />
                            <span
                              v-else
                              class="audit-preparation-value"
                              :title="editing && column.result ? column.result.value(edit?.drafts[asset.id] ?? count?.results[asset.id] ?? blankActual) || emptyValue : column.display(asset)"
                            >
                              {{ editing && column.result ? column.result.value(edit?.drafts[asset.id] ?? count?.results[asset.id] ?? blankActual) || emptyValue : column.display(asset) }}
                            </span>
                          </td>
                          <td v-if="!count">
                            <button
                              type="button"
                              class="audit-row-btn danger"
                              :aria-label="t('removeAsset') + ' ' + asset.code"
                              @click="updateAssets([...activeIds].filter(id => id !== asset.id))"
                            >
                              <Trash2 :size="15" />
                            </button>
                          </td>
                        </tr>
                      </template>
                    </template>
                  </template>
                </tbody>
                <tfoot v-if="filtered.length">
                  <tr>
                    <th :colspan="2" scope="row">{{ t('totalSummary') }}</th>
                    <td
                      v-for="column in columns.slice(2)"
                      :key="column.id"
                      :data-column="column.id"
                      :data-result-number="column.result?.numeric ? true : undefined"
                    >
                      {{ sumCell(column, filtered) }}
                    </td>
                    <td v-if="!count" />
                  </tr>
                </tfoot>
              </table>
            </div>
            <div class="audit-footer">
              <div class="data-annotation">{{ t('total') }}: <strong>{{ filtered.length }}</strong></div>
              <div class="pagination-controls">
                <label class="page-size-select">
                  {{ t('pageSize') }}
                  <select :value="pageSize" @change="onPageSizeChange">
                    <option v-for="size in [20, 50, 100]" :key="size">{{ size }}</option>
                  </select>
                </label>
                <span class="page-range">{{ filtered.length ? offset + 1 : 0 }} - {{ Math.min(offset + pageSize, filtered.length) }}</span>
                <div class="page-nav-btns">
                  <button type="button" class="page-nav-btn" :disabled="currentPage === 1" :aria-label="t('first')" @click="page = 1">
                    <ChevronsLeft :size="16" />
                  </button>
                  <button type="button" class="page-nav-btn" :disabled="currentPage === 1" :aria-label="t('previous')" @click="page = currentPage - 1">
                    <ChevronLeft :size="16" />
                  </button>
                  <button type="button" class="page-nav-btn" :disabled="currentPage === pageCount" :aria-label="t('next')" @click="page = currentPage + 1">
                    <ChevronRight :size="16" />
                  </button>
                  <button type="button" class="page-nav-btn" :disabled="currentPage === pageCount" :aria-label="t('last')" @click="page = pageCount">
                    <ChevronsRight :size="16" />
                  </button>
                </div>
              </div>
            </div>
          </template>

          <p v-else-if="tab === 'outside'" class="audit-empty audit-count-empty">{{ t('noOutsideAssets') }}</p>

          <div v-else-if="tab === 'components'" class="audit-table-wrap">
            <table class="audit-table">
              <thead>
                <tr>
                  <th v-for="id in ['code', 'name', 'components']" :key="id" scope="col">{{ t(id) }}</th>
                </tr>
              </thead>
              <tbody>
                <template v-if="componentAssets.length">
                  <tr v-for="asset in componentAssets" :key="asset.id">
                    <td>{{ asset.code }}</td>
                    <td>{{ asset.name }}</td>
                    <td>{{ asset.attachedComponents }}</td>
                  </tr>
                </template>
                <tr v-else>
                  <td :colspan="3" class="audit-empty">{{ t('noCountComponents') }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div v-else class="audit-table-wrap">
            <table class="audit-table audit-preparation-members">
              <thead>
                <tr>
                  <th v-for="id in ['employeeCode', 'participantName', 'department', 'participantRole', 'actions']" :key="id" scope="col">
                    {{ t(id) }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="person in members" :key="person.code">
                  <td>{{ person.code }}</td>
                  <td>{{ person.name }}</td>
                  <td>{{ person.unit }}</td>
                  <td>{{ t(person.role) }}</td>
                  <td>
                    <button
                      v-if="!completed && person.role !== 'leader'"
                      type="button"
                      class="audit-row-btn danger"
                      :aria-label="t('removeMember') + ' ' + person.name"
                      @click="$emit('update', { ...record, participants: members.filter(member => member.code !== person.code) })"
                    >
                      <Trash2 :size="15" />
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <slot name="editor" />
      </div>
    </div>

    <div v-if="completed && count" class="dialog-actions audit-preparation-footer" data-no-translate>
      <div class="audit-preparation-start audit-completed-actions">
        <button type="button" class="button" @click="printPage">{{ t('printAudit') }}</button>
        <details>
          <summary class="button" :aria-label="t('countActions')" :title="t('countActions')"><ChevronDown :size="16" /></summary>
          <div class="audit-preparation-start-options">
            <button
              type="button"
              class="button"
              @click="closeDetailsMenu($event); differencesOnly = false; count.onReopen()"
            >
              {{ t('reaudit') }}
            </button>
          </div>
        </details>
      </div>
      <button
        type="button"
        class="button primary"
        :aria-pressed="differencesOnly"
        @click="tab = 'assets'; page = 1; query = ''; collapsedGroups = []; panel = null; differencesOnly = !differencesOnly"
      >
        {{ t(differencesOnly ? 'allAuditResults' : 'viewDiscrepancies') }}
      </button>
    </div>

    <form
      v-else-if="edit"
      :id="editForm"
      class="dialog-actions audit-preparation-footer audit-grid-edit-actions"
      data-no-translate
      @submit.prevent="edit.onSave()"
    >
      <button type="button" class="button" @click="edit.onCancel">{{ t('dismiss') }}</button>
      <button type="submit" class="button primary">{{ t('save') }}</button>
    </form>

    <div v-else-if="count" class="dialog-actions audit-preparation-footer" data-no-translate>
      <div class="audit-preparation-start">
        <button
          type="button"
          class="button primary"
          @click="tab = 'assets'; panel = null; count.onEdit()"
        >
          {{ t('enterResults') }}
        </button>
        <details>
          <summary class="button primary" :aria-label="t('countActions')" :title="t('countActions')"><ChevronDown :size="16" /></summary>
          <div class="audit-preparation-start-options">
            <button
              v-for="action in ['complete', 'cancel']"
              :key="action"
              type="button"
              class="button"
              @click="closeDetailsMenu($event); count.onAction(action)"
            >
              {{ t(action === 'cancel' ? 'cancelSchedule' : action) }}
            </button>
          </div>
        </details>
      </div>
    </div>

    <div v-else class="dialog-actions audit-preparation-footer" data-no-translate>
      <button type="button" class="button" :disabled="!filtered.length" @click="showExport = true">{{ t('exportAssets') }}</button>
      <div class="audit-preparation-start">
        <button type="button" class="button primary" :disabled="!assets.length" @click="requestStart()">{{ t('startCount') }}</button>
        <details v-if="record.schedule && assets.length">
          <summary class="button primary" :aria-label="t('startOptions')" :title="t('startOptions')"><ChevronDown :size="16" /></summary>
          <div class="audit-preparation-start-options">
            <button
              type="button"
              class="button"
              @click="closeDetailsMenu($event); requestStart(true)"
            >
              {{ t('startAndNotify') }}
            </button>
          </div>
        </details>
      </div>
    </div>
  </Dialog>

  <ExportAuditAssetsDialog v-if="showExport" @close="showExport = false" @export="exportPreparedAssets" />
  <StartAuditDialog
    v-if="startRequest"
    @close="startRequest = null"
    @export="exportAuditAssets(exportRows(assets), record.id)"
    @confirm="onConfirmStart"
  />
</template>
