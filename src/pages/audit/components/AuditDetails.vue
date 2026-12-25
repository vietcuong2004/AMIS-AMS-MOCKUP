<script>
import { mapGetters } from 'vuex'
import { ArrowLeft, Download, History, RotateCw } from 'lucide-vue-next'
import AuditPreparation from './AuditPreparation.vue'
import AuditCompletionReport from './AuditCompletionReport.vue'
import ConfirmAuditCompletion from './ConfirmAuditCompletion.vue'
import { auditDifferences } from '../audit-differences.js'
import { getAuditCopy } from '../audit-copy.js'
import {
  assetsForAudit,
  blankActual,
  bookActual,
  changesBetween,
  countFields,
  references,
} from '../operation-log-data.js'
import { exportOperationLog } from '../operation-log-export.js'

const headers = ['code', 'name', 'book', 'quantity', 'location', 'checked']

export default {
  name: 'AuditDetails',
  components: {
    ArrowLeft,
    Download,
    History,
    RotateCw,
    AuditPreparation,
    AuditCompletionReport,
    ConfirmAuditCompletion,
  },
  props: {
    record: {
      type: Object,
      required: true,
    },
    visible: {
      type: Boolean,
      required: true,
    },
    results: {
      type: Object,
      required: true,
    },
    role: {
      type: String,
      required: true,
    },
  },
  emits: ['close', 'openLog', 'update', 'command'],
  data() {
    return {
      headers,
      countFields,
      references,
      selectedId: null,
      draft: blankActual,
      editedResults: null,
      action: null,
      showCompletion: false,
      reason: '',
      importAssets: [],
    }
  },
  computed: {
    ...mapGetters('app', ['isEnglish']),
    t() {
      return getAuditCopy(this.isEnglish)
    },
    done() {
      return this.record.status === 'Đã kiểm kê'
    },
    cancelled() {
      return this.record.status === 'Đã hủy'
    },
    closed() {
      return this.done || this.cancelled
    },
    auditAssets() {
      return assetsForAudit(this.record)
    },
    mayOpenLog() {
      return this.role !== 'member' && this.record.schedule?.kind !== 'quantity'
    },
    withComponents() {
      return this.auditAssets.filter(asset => Number(asset.attachedComponents) > 0)
    },
    differencesReport() {
      return auditDifferences(this.auditAssets, this.results, true)
    },
    countProp() {
      return {
        results: this.results,
        completed: this.done,
        selectedId: this.selectedId,
        edit: this.editedResults
          ? {
              drafts: this.editedResults,
              onFocus: id => {
                this.selectedId = id
              },
              onChange: (assetId, actual) => {
                if (this.editedResults) this.editedResults = { ...this.editedResults, [assetId]: actual }
              },
              onCancel: this.endGridEdit,
              onSave: this.saveGridEdit,
            }
          : null,
        onEdit: () => {
          this.closeAction()
          this.selectedId = null
          this.editedResults = {}
        },
        onSelect: this.selectAsset,
        onReload: this.reloadResults,
        onExport: this.exportResults,
        onOpenLog: this.mayOpenLog ? () => this.$emit('openLog') : undefined,
        onReopen: () => {
          this.reloadResults()
          this.$emit('command', { type: 'reaudit' })
        },
        onAction: next => {
          this.closeAction()
          this.selectedId = null
          this.action = next
        },
      }
    },
  },
  methods: {
    selectedValues(id) {
      return this.results[id] ?? blankActual
    },
    closeAction() {
      this.action = null
      this.reason = ''
      this.importAssets = []
    },
    submitAction() {
      if (this.action === 'cancel' && this.reason.trim()) {
        this.$emit('command', { type: 'cancel', reason: this.reason.trim() })
      }
      if (this.action === 'import' && this.importAssets.length) {
        this.$emit('command', { type: 'import', assets: this.importAssets })
      }
      this.closeAction()
      this.selectedId = null
    },
    submitAssetDraft() {
      if (!this.selectedId) return
      this.$emit('command', { type: 'save', assetId: this.selectedId, actual: { ...this.draft, checked: true } })
      this.selectedId = null
    },
    exportResults() {
      exportOperationLog(
        [
          headers.map(this.t),
          ...this.auditAssets.map(asset => {
            const actual = this.selectedValues(asset.id)
            return [
              asset.code,
              asset.name,
              String(asset.quantity),
              String(actual.quantity),
              actual.location?.name ?? '',
              this.t(this.done || actual.checked ? 'counted' : 'uncounted'),
            ]
          }),
        ],
        this.record.id,
      )
    },
    selectAsset(asset) {
      this.selectedId = asset.id
      if (!this.editedResults) {
        this.draft = this.results[asset.id] ?? (this.closed ? blankActual : { ...bookActual(asset), checked: false })
        this.closeAction()
      }
    },
    reloadResults() {
      this.selectedId = null
      this.closeAction()
    },
    endGridEdit() {
      this.editedResults = null
      this.selectedId = null
    },
    saveGridEdit() {
      const changedRows = {}
      for (const [assetId, actual] of Object.entries(this.editedResults ?? {})) {
        if (changesBetween(this.selectedValues(assetId), actual).length) {
          changedRows[assetId] = { ...actual, checked: true }
        }
      }
      if (Object.keys(changedRows).length) {
        this.$emit('command', { type: 'saveRows', results: changedRows })
      }
      this.endGridEdit()
    },
    toggleImportAsset(id, checked) {
      this.importAssets = checked ? [...this.importAssets, id] : this.importAssets.filter(x => x !== id)
    },
    onDraftCountInput(field, event) {
      this.draft = { ...this.draft, [field]: event.target.valueAsNumber || 0 }
    },
    onDraftRefChange(field, event) {
      const val = event.target.value
      this.draft = { ...this.draft, [field]: references[field].find(item => item.id === val) ?? null }
    },
    onConfirmCompletion(matchBook) {
      this.closeAction()
      this.showCompletion = true
      this.$emit('command', { type: 'complete', matchBook })
    },
  },
}
</script>

<template>
  <template v-if="visible">
    <template v-if="!cancelled">
      <AuditPreparation
        :record="record"
        :count="countProp"
        @close="$emit('close')"
        @update="r => $emit('update', r)"
      >
        <template #editor>
          <form v-if="!editedResults && (action === 'cancel' || action === 'import')" class="audit-result-panel" @submit.prevent="submitAction">
            <h3>{{ t(action) }}</h3>
            <label v-if="action === 'cancel'" class="audit-result-reason">
              {{ t('reason') }}<textarea v-model="reason" required :maxlength="500" />
            </label>
            <template v-if="action === 'import'">
              <p>{{ t('importHelp') }}</p>
              <div class="audit-import-assets">
                <label v-for="asset in auditAssets" :key="asset.id" class="audit-result-check">
                  <input
                    type="checkbox"
                    :checked="importAssets.includes(asset.id)"
                    @change="toggleImportAsset(asset.id, $event.target.checked)"
                  />
                  {{ asset.code }} · {{ asset.name }}
                </label>
              </div>
            </template>
            <div class="audit-result-actions">
              <button type="button" class="button" @click="closeAction">{{ t('close') }}</button>
              <button type="submit" class="button primary" :disabled="action === 'import' && !importAssets.length">
                {{ t(action) }}
              </button>
            </div>
          </form>

          <form v-else-if="!editedResults && selectedId" class="audit-result-panel" @submit.prevent="submitAssetDraft">
            <h3>{{ t(closed ? 'assetDetail' : 'editor') }} · {{ auditAssets.find(asset => asset.id === selectedId)?.code }}</h3>
            <fieldset :disabled="closed">
              <div class="audit-result-fields">
                <label v-for="field in countFields" :key="field">
                  {{ t(field) }}
                  <input
                    type="number"
                    :min="0"
                    :step="1"
                    required
                    :value="draft[field]"
                    @input="onDraftCountInput(field, $event)"
                  />
                </label>
                <label v-for="field in ['location', 'employee', 'unit', 'representative']" :key="field">
                  {{ t(field) }}
                  <select
                    :value="draft[field]?.id ?? ''"
                    @change="onDraftRefChange(field, $event)"
                  >
                    <option value="">—</option>
                    <option v-for="item in references[field]" :key="item.id" :value="item.id">{{ item.name }}</option>
                  </select>
                </label>
                <label>
                  {{ t('allocation') }}
                  <input :value="draft.allocation" @input="draft = { ...draft, allocation: $event.target.value }" />
                </label>
                <label>
                  {{ t('quality') }}
                  <input :value="draft.quality" @input="draft = { ...draft, quality: $event.target.value }" />
                </label>
                <label class="audit-result-note">
                  {{ t('note') }}
                  <textarea :value="draft.note" :rows="2" @input="draft = { ...draft, note: $event.target.value }" />
                </label>
              </div>
            </fieldset>
            <div class="audit-result-actions">
              <button type="button" class="button" @click="selectedId = null">{{ t('close') }}</button>
              <button v-if="!closed" type="submit" class="button primary">{{ t('save') }}</button>
            </div>
          </form>
        </template>
      </AuditPreparation>

      <ConfirmAuditCompletion
        v-if="!done && action === 'complete'"
        :pending="auditAssets.filter(asset => !results[asset.id]?.checked).length"
        :total="auditAssets.length"
        :pending-components="withComponents.filter(asset => !results[asset.id]?.checked).length"
        :total-with-components="withComponents.length"
        @close="closeAction"
        @confirm="onConfirmCompletion"
      />

      <AuditCompletionReport
        v-if="done && showCompletion"
        :differences="differencesReport"
        @close="showCompletion = false"
      />

      <section v-if="done" class="audit-print-sheet" data-no-translate>
        <h1>{{ record.purpose }}</h1>
        <table>
          <thead>
            <tr>
              <th v-for="key in headers" :key="key" scope="col">{{ t(key) }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="asset in auditAssets" :key="asset.id">
              <td>{{ asset.code }}</td>
              <td>{{ asset.name }}</td>
              <td>{{ asset.quantity }}</td>
              <td>{{ selectedValues(asset.id).quantity }}</td>
              <td>{{ selectedValues(asset.id).location?.name ?? '—' }}</td>
              <td>{{ t('counted') }}</td>
            </tr>
          </tbody>
        </table>
      </section>
    </template>

    <section v-else class="audit-page audit-detail-page" data-no-translate>
      <header class="audit-log-heading">
        <button type="button" class="button audit-log-back" @click="$emit('close')">
          <ArrowLeft :size="17" />{{ t('back') }}
        </button>
        <div>
          <h1>{{ t('session') }}</h1>
          <p>{{ record.purpose }}</p>
        </div>
      </header>
      <div class="audit-tabs"><span class="audit-tab active">{{ t('cancelled') }}</span></div>
      <div class="audit-card">
        <div class="audit-detail-content" data-no-translate>
          <div class="audit-toolbar">
            <div class="audit-toolbar-left">
              <button type="button" class="button" @click="reloadResults"><RotateCw :size="15" />{{ t('reload') }}</button>
              <button type="button" class="button" @click="exportResults"><Download :size="15" />{{ t('export') }}</button>
              <button v-if="mayOpenLog" type="button" class="button audit-history-button" @click="$emit('openLog')">
                <History :size="16" />{{ t('log') }}
              </button>
            </div>
            <div class="audit-toolbar-right">
              <button type="button" class="button" @click="$emit('command', { type: 'reaudit' })">{{ t('reaudit') }}</button>
            </div>
          </div>
          <div class="audit-table-wrap audit-detail-grid">
            <table class="audit-table">
              <thead>
                <tr>
                  <th v-for="key in headers" :key="key" scope="col">{{ t(key) }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="asset in auditAssets" :key="asset.id">
                  <td>
                    <button type="button" class="audit-log-text-button code" @click="selectAsset(asset)">{{ asset.code }}</button>
                  </td>
                  <td>{{ asset.name }}</td>
                  <td>{{ asset.quantity }}</td>
                  <td>{{ selectedValues(asset.id).checked ? selectedValues(asset.id).quantity : '—' }}</td>
                  <td>{{ selectedValues(asset.id).location?.name ?? '—' }}</td>
                  <td>
                    <span :class="`audit-status-pill ${selectedValues(asset.id).checked ? 'done' : 'pending'}`">
                      {{ t(selectedValues(asset.id).checked ? 'counted' : 'uncounted') }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <form v-if="selectedId" class="audit-result-panel">
            <h3>{{ t(closed ? 'assetDetail' : 'editor') }} · {{ auditAssets.find(asset => asset.id === selectedId)?.code }}</h3>
            <fieldset disabled>
              <div class="audit-result-fields">
                <label v-for="field in countFields" :key="field">
                  {{ t(field) }}<input type="number" :value="draft[field]" />
                </label>
              </div>
            </fieldset>
            <div class="audit-result-actions">
              <button type="button" class="button" @click="selectedId = null">{{ t('close') }}</button>
            </div>
          </form>
        </div>
      </div>
    </section>
  </template>
</template>
