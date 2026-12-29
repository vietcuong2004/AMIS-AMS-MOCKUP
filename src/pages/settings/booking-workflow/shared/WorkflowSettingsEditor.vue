<script>
import {
  ArrowLeft,
  CircleMinus,
  CirclePlus,
  Eye,
  EyeOff,
  GripVertical,
  LockKeyhole,
  Pencil,
  RotateCcw,
  Trash2,
  UserRound,
  Workflow,
} from 'lucide-vue-next'
import { message } from '@/pages/car-management/car-assignment/booking/model.js'
import messageBox from '@/commons/messageBox.js'
import FormControls from './FormControls.vue'
import FieldProperties from './FieldProperties.vue'
import FieldCreationDialog from './FieldCreationDialog.vue'
import WorkflowFieldLibrary from './WorkflowFieldLibrary.vue'
import WorkflowDiagram from './WorkflowDiagram.vue'
import FunctionsCard from './FunctionsCard.vue'
import FunctionProperties from './FunctionProperties.vue'
import { textValue } from './workflow-helpers.js'
import {
  actionsInOrder,
  defaultActions,
  initialPhase,
  matchesConditions,
  phaseNames,
  primaryAction,
  resolveOutcome,
} from './workflow-actions.js'
import {
  calculate,
  defaultDraft,
  displayTypes,
  earlierForms,
  fieldAt,
  fieldId as newFieldId,
  fieldInUse,
  formOwner,
  forms,
  libraryFieldTypes,
  readSettings,
  shown,
  steps,
  tableRows,
  validateDraft,
} from './workflow-demo.js'
import {
  actionsForProcess,
  processDetails,
  processForStep,
  processFormIds,
  processGroup,
  processes,
  resetProcessSettings,
  saveProcessSettings,
  settingsBusiness,
  sharedFormIds,
  sharedSteps,
} from './workflow-processes.js'
import './workflow-layout.css'
import './workflow-settings.css'

const dragMime = 'application/x-amis-form-field'
const firstStep = steps[0]

export default {
  name: 'WorkflowSettingsEditor',
  components: {
    ArrowLeft,
    CircleMinus,
    CirclePlus,
    Eye,
    EyeOff,
    GripVertical,
    LockKeyhole,
    Pencil,
    RotateCcw,
    Trash2,
    UserRound,
    Workflow,
    FormControls,
    FieldProperties,
    FieldCreationDialog,
    WorkflowFieldLibrary,
    WorkflowDiagram,
    FunctionsCard,
    FunctionProperties,
  },
  props: {
    process: {
      type: String,
      required: true,
    },
    people: {
      type: Array,
      required: true,
    },
    vehicles: {
      type: Array,
      required: true,
    },
    requester: {
      type: String,
      required: true,
    },
  },
  emits: ['close'],
  data() {
    const business = settingsBusiness()
    const initial = readSettings(business)
    return {
      displayTypes,
      phaseNames,
      processGroup,
      processes,
      sharedFormIds,
      sharedSteps,
      business,
      baseline: initial,
      editorStep: firstStep.id,
      previewProcess: this.process,
      draft: initial.draft,
      actionSettings: initial.actions,
      details: initial.details,
      showDescription: false,
      saved: JSON.stringify({ draft: initial.draft, actions: initial.actions }),
      stepId: firstStep.id,
      phase: 'new',
      done: false,
      executed: [],
      activeFunction: '',
      showFunctions: false,
      showDiagram: false,
      newField: null,
      formId: firstStep.forms[0].id,
      fieldId: '',
      fieldSearch: '',
      preview: false,
      input: {},
      feedback: null,
      dropIndex: null,
      dragging: false,
    }
  },
  computed: {
    definition() {
      return processes[this.process]
    },
    info() {
      return processDetails(this.process, this.details)
    },
    directory() {
      return { people: this.people, vehicles: this.vehicles, requester: this.requester }
    },
    currentProcess() {
      return this.preview ? this.previewProcess : this.process
    },
    step() {
      return processes[this.currentProcess].steps.find(item => item.id === this.stepId) || firstStep
    },
    form() {
      return this.step.forms.find(item => item.id === this.formId) || this.step.forms[0]
    },
    config() {
      return this.draft[this.form.id]
    },
    selected() {
      return this.config.fields.find(field => field.id === this.fieldId)
    },
    sidebarPane() {
      return this.showFunctions ? 'Thiết lập chức năng' : this.selected ? 'Thuộc tính trường' : 'Thư viện trường'
    },
    actions() {
      return actionsForProcess(this.step.id, this.currentProcess, actionsInOrder(this.step.id, this.actionSettings)).map(
        action => (!action.formId && this.draft[action.id]?.fields.length ? { ...action, formId: action.id } : action),
      )
    },
    selectedFunction() {
      return this.actions.find(action => action.id === this.activeFunction) || this.actions[0]
    },
    movePeers() {
      return this.step.id === 'dispatch'
        ? this.actions.filter(action => action.phases.join(',') === this.selectedFunction.phases.join(','))
        : this.actions
    },
    peerIndex() {
      return this.movePeers.findIndex(action => action.id === this.selectedFunction.id)
    },
    serialized() {
      return JSON.stringify({ draft: this.draft, actions: this.actionSettings })
    },
    dirty() {
      return (
        this.serialized !== this.saved ||
        JSON.stringify(this.info) !== JSON.stringify(processDetails(this.process, this.baseline.details))
      )
    },
    values() {
      const base = {
        ...Object.fromEntries(
          Object.values(this.draft).flatMap(cfg =>
            cfg.fields.map(field => [field.id, field.type === 'checkbox' ? field.value || 'no' : field.value || '']),
          ),
        ),
        ...this.input,
        requester: this.requester,
      }
      for (const item of forms) {
        for (const [f, from] of Object.entries(item.prefill || {})) {
          if (this.input[f] === undefined && !base[f]) base[f] = base[from] || ''
        }
      }
      for (const { fields } of Object.values(this.draft)) {
        for (const field of fields) {
          if (field.type !== 'formula' || !field.formula || !shown(field, base)) continue
          base[field.id] = calculate(field.formula, id => {
            const inp = fields.find(item => item.id === id)
            const source = inp && this.resolveSource(inp)
            if (
              !inp ||
              !source ||
              !shown(inp, base) ||
              !shown(source, base) ||
              (this.preview && inp.reference && !this.executed.includes(inp.reference.formId))
            ) {
              return undefined
            }
            return base[source.id]
          })
        }
      }
      return base
    },
    previewActions() {
      return this.done
        ? []
        : this.actions.filter(
            action => action.phases.includes(this.phase) && matchesConditions(action.availableWhen, this.values),
          )
    },
    formIds() {
      return processFormIds(this.currentProcess)
    },
    availableSources() {
      return earlierForms(this.step.id).filter(item => this.formIds.has(item.id))
    },
    inherited() {
      return this.availableSources
        .filter(
          item =>
            (this.draft[item.id].share || (this.step.id === 'dispatch' && item.id === 'create')) &&
            (!this.preview || this.executed.includes(item.id)),
        )
        .flatMap(item =>
          this.draft[item.id].fields
            .filter(
              field =>
                !displayTypes.includes(field.type) &&
                shown(field, this.values) &&
                !this.config.fields.some(ref => !ref.hidden && ref.reference?.formId === item.id && ref.reference.fieldId === field.id),
            )
            .map(field => ({ field, form: item.title })),
        )
    },
    peopleFields() {
      return this.config.fields.slice(-2)
    },
    twoColumns() {
      return (
        this.form.id === 'create' &&
        this.peopleFields.length === 2 &&
        this.peopleFields.every(field => ['leaderId', 'participantIds'].includes(field.id))
      )
    },
  },
  watch: {
    dirty: {
      immediate: true,
      handler(isDirty) {
        this.$store.commit('app/SET_UNSAVED', isDirty)
        window.removeEventListener('beforeunload', this.warnUnload)
        if (isDirty) window.addEventListener('beforeunload', this.warnUnload)
      },
    },
  },
  beforeUnmount() {
    this.$store.commit('app/SET_UNSAVED', false)
    window.removeEventListener('beforeunload', this.warnUnload)
  },
  methods: {
    fieldAt,
    formOwner,
    processDetails,
    primaryAction,
    resolveOutcome,
    textValue,
    warnUnload(event) {
      event.preventDefault()
      event.returnValue = true
    },
    leavePreview() {
      this.input = {}
      this.executed = []
      this.preview = false
      this.selectStep(this.editorStep)
    },
    selectStep(id, actionId, nextPhase) {
      const next = steps.find(item => item.id === id)
      if (!next) return
      this.stepId = id
      this.phase = nextPhase || initialPhase(id)
      this.done = false
      this.showFunctions = false
      this.activeFunction = ''
      this.formId = actionId || next.forms[0].id
      this.fieldId = ''
      this.feedback = null
      this.dropIndex = null
    },
    changeInfo(change) {
      this.details = {
        ...this.details,
        [this.process]: { ...processDetails(this.process, this.details), ...change },
      }
      this.feedback = null
    },
    changeConfig(change) {
      this.draft = {
        ...this.draft,
        [this.form.id]: { ...this.draft[this.form.id], ...change },
      }
      this.feedback = null
    },
    updateAction(change) {
      this.actionSettings = {
        ...this.actionSettings,
        preferences: {
          ...this.actionSettings.preferences,
          [this.selectedFunction.id]: { ...this.actionSettings.preferences[this.selectedFunction.id], ...change },
        },
      }
      this.feedback = null
    },
    moveAction(direction) {
      const order = this.actions.map(action => action.id)
      const other = this.movePeers[this.peerIndex + direction]
      if (!other) return
      const from = order.indexOf(this.selectedFunction.id)
      const to = order.indexOf(other.id)
      order[from] = other.id
      order[to] = this.selectedFunction.id
      this.actionSettings = {
        ...this.actionSettings,
        order: { ...this.actionSettings.order, [this.step.id]: order },
      }
    },
    openAction(id, openForm = false) {
      const action = this.actions.find(item => item.id === id)
      if (!action) return
      this.activeFunction = id
      this.showFunctions = !openForm
      this.fieldId = ''
      this.feedback = null
      if (openForm && action.formId) this.formId = action.formId
    },
    protect(field) {
      if (!fieldInUse(this.draft, { formId: this.form.id, fieldId: field.id })) return false
      this.feedback = {
        message: 'Trường “' + field.label + '” đang được dùng trong điều kiện hoặc ở một bước khác.',
        error: true,
      }
      return true
    },
    changeField(field, change) {
      if ((change.hidden || (change.type && change.type !== field.type)) && this.protect(field)) return
      this.changeConfig({
        fields: this.config.fields.map(item => (item.id === field.id ? { ...item, ...change } : item)),
      })
      if ('type' in change || 'value' in change || 'options' in change) {
        const next = { ...this.input }
        delete next[field.id]
        this.input = next
      }
    },
    remove(field) {
      if (field.system || this.protect(field)) return
      this.changeConfig({ fields: this.config.fields.filter(item => item.id !== field.id) })
      this.fieldId = ''
    },
    insert(data, index) {
      if ('type' in data) {
        if (!Object.hasOwn(libraryFieldTypes, data.type)) return
        this.newField = { index, type: data.type }
        return
      }
      const fields = [...this.config.fields]
      const original = fields.findIndex(field => field.id === data.id)
      if (original < 0) return
      const [field] = fields.splice(original, 1)
      fields.splice(index > original ? index - 1 : index, 0, field)
      this.changeConfig({ fields })
      this.fieldId = field.id
    },
    addField(field, index) {
      const id = newFieldId()
      const fields = [...this.config.fields]
      fields.splice(index, 0, { ...field, id })
      this.changeConfig({ fields })
      this.fieldId = id
      this.showFunctions = false
    },
    startDrag(event, data) {
      event.dataTransfer?.setData(dragMime, JSON.stringify(data))
      if (event.dataTransfer) event.dataTransfer.effectAllowed = 'type' in data ? 'copy' : 'move'
      this.dragging = true
    },
    endDrag() {
      this.dropIndex = null
      this.dragging = false
    },
    rowDropIndex(event, index) {
      const row = event.currentTarget.getBoundingClientRect()
      return index + (event.clientY >= row.top + row.height / 2 ? 1 : 0)
    },
    drop(event, index) {
      event.preventDefault()
      event.stopPropagation()
      const raw = event.dataTransfer?.getData(dragMime)
      if (raw) {
        try {
          const data = JSON.parse(raw)
          if (data && typeof data === 'object') this.insert(data, index)
        } catch {
          // ignore invalid drag data
        }
      }
      this.endDrag()
    },
    async resetDefaults() {
      const ok = await messageBox.showQuestion({
        title: 'Khôi phục mặc định',
        message: 'Khôi phục mặc định cho quy trình này và các bước dùng chung?',
      })
      if (!ok) return
      const next = resetProcessSettings(
        this.process,
        { draft: this.draft, actions: this.actionSettings, details: this.details },
        { draft: defaultDraft(), actions: defaultActions(), details: {} },
      )
      this.draft = next.draft
      this.actionSettings = next.actions
      this.details = next.details
      this.input = {}
      this.selectStep(firstStep.id)
    },
    saveOrPreview(action) {
      const title = this.info.title.trim()
      const version = this.info.version.trim()
      if (!title || !/^[1-9]\d*$/.test(version)) {
        this.feedback = {
          message: !title ? 'Vui lòng nhập tên quy trình.' : 'Phiên bản phải là số nguyên dương.',
          error: true,
        }
        if (!title) this.$refs.titleInput?.focus()
        else this.$refs.versionInput?.focus()
        return
      }
      const formIds = processFormIds(this.process)
      const issue = validateDraft(this.draft, formIds)
      if (issue) {
        const location = formOwner(issue.formId)
        if (location) {
          this.selectStep(location.id, issue.formId)
          this.fieldId = issue.fieldId
        }
        this.feedback = { message: issue.message, error: true }
        return
      }
      const badAction = this.definition.steps.some(st =>
        actionsForProcess(st.id, this.process).some(act => {
          const item = this.actionSettings.preferences[act.id]
          return item?.name?.trim() === '' || item?.label?.trim() === ''
        }),
      )
      if (badAction) {
        this.feedback = { message: 'Tên chức năng và tên nút phải có nội dung.', error: true }
        return
      }
      if (action === 'preview') {
        this.editorStep = this.step.id
        this.previewProcess = this.process
        this.phase = initialPhase(this.step.id)
        this.done = false
        this.executed = []
        this.activeFunction = ''
        this.formId = this.step.forms[0].id
        this.preview = true
        this.feedback = null
        this.input = {}
      } else {
        try {
          const normalized = {
            ...this.details,
            [this.process]: { ...this.info, title, version, description: this.info.description.trim() },
          }
          const next = saveProcessSettings(
            this.business,
            this.process,
            { draft: this.draft, actions: this.actionSettings, details: normalized },
            this.baseline,
          )
          this.baseline = next
          this.draft = next.draft
          this.actionSettings = next.actions
          this.details = next.details
          this.saved = JSON.stringify({ draft: next.draft, actions: next.actions })
          this.feedback = { message: 'Đã lưu cấu hình trên trình duyệt này.' }
        } catch (err) {
          this.feedback = { message: 'Chưa lưu được cấu hình. ' + message(err), error: true }
        }
      }
    },
    resolveSource(field) {
      return field.reference ? fieldAt(this.draft, field.reference) : field
    },
    priorValue(field) {
      const raw = this.values[field.id]
      if (['employee', 'driver', 'participants'].includes(field.type)) {
        const ids = Array.isArray(raw) ? raw : [raw]
        return this.people.filter(person => ids.includes(person.id)).map(person => person.name).join(', ') || '—'
      }
      if (field.type === 'table') {
        return (
          tableRows(raw)
            .map(row =>
              (field.columns || [])
                .flatMap(column => {
                  const cell = row.cells[column.id]
                  return cell ? [column.label + ': ' + cell] : []
                })
                .join(', '),
            )
            .filter(Boolean)
            .join(' · ') || '—'
        )
      }
      if (field.type === 'vehicle') return this.vehicles.find(vehicle => vehicle.id === raw)?.name || '—'
      return (typeof raw === 'string' ? field.options?.[raw] || raw : textValue(raw)) || '—'
    },
    async simulate(action) {
      if (!this.previewActions.some(item => item.id === action.id)) return
      if (action.formId && action.formId !== this.form.id) {
        this.activeFunction = action.id
        this.formId = action.formId
        return
      }
      const needsInputs =
        !!action.formId ||
        (this.form.id === this.step.forms[0].id &&
          !['rejectCompany', 'rejectRental', 'cancel', 'resubmit', 'recallCompany', 'recallRental'].includes(action.id))
      if (needsInputs && !this.$refs.canvasForm?.reportValidity()) return
      const missing =
        needsInputs &&
        this.config.fields.find(
          field =>
            shown(field, this.values) &&
            field.required &&
            !field.readOnly &&
            (field.type === 'table'
              ? !tableRows(this.values[field.id]).some(row => field.columns?.some(column => row.cells[column.id]?.trim()))
              : (field.type === 'image' || field.type === 'file' || field.id === 'leaderId') && !textValue(this.values[field.id])),
        )
      if (missing) {
        this.feedback = { message: 'Vui lòng khai báo “' + missing.label + '”.', error: true }
        return
      }
      const time = this.input.tripTime
      if (action.id === 'create' && Array.isArray(time) && time[2] + 'T' + time[3] <= time[0] + 'T' + time[1]) {
        this.feedback = { message: 'Giờ kết thúc phải sau giờ khởi hành.', error: true }
        return
      }
      if (this.actionSettings.preferences[action.id]?.confirm) {
        const ok = await messageBox.showQuestion({
          title: 'Xác nhận thao tác',
          message: 'Xác nhận thực hiện thao tác trong bản xem trước?',
        })
        if (!ok) return
      }
      const outcome = resolveOutcome(action, this.values)
      if (needsInputs) this.executed = [...new Set([...this.executed, this.form.id])]
      if (outcome.returns && outcome.status === 'pending') {
        const keep = new Set([...sharedFormIds].flatMap(id => this.draft[id].fields.map(field => field.id)))
        this.input = Object.fromEntries(Object.entries(this.input).filter(([id]) => keep.has(id)))
        this.executed = this.executed.filter(id => sharedFormIds.has(id))
      }
      const nextProcess = outcome.step && processForStep(outcome.step)
      if (action.id === 'company') this.previewProcess = 'company'
      else if (nextProcess) this.previewProcess = nextProcess
      if (outcome.step) this.selectStep(outcome.step, undefined, outcome.status)
      else {
        this.phase = outcome.status
        this.done = true
      }
      this.feedback = { message: 'Trạng thái xem trước: ' + phaseNames[outcome.status] + '.' }
    },
    isFieldVisible(field) {
      const source = field.reference && fieldAt(this.draft, field.reference)
      return (
        shown(field, this.values) &&
        (!field.reference || (!!source && shown(source, this.values) && (!this.preview || this.executed.includes(field.reference.formId))))
      )
    },
    fieldLabel(field) {
      const source = field.reference && fieldAt(this.draft, field.reference)
      return source?.label || field.label
    },
    updateFieldInput(field, value) {
      this.input = {
        ...this.input,
        [field.id]: value,
        ...(field.id === 'leaderId' && Array.isArray(this.input.participantIds)
          ? { participantIds: this.input.participantIds.filter(id => id !== value) }
          : {}),
      }
      this.feedback = null
    },
    onRowDragOver(event, index) {
      if (this.preview) return
      if (event.dataTransfer?.types.includes(dragMime)) {
        event.preventDefault()
        this.dropIndex = this.rowDropIndex(event, index)
      }
    },
    onRowDrop(event, index) {
      if (this.preview) return
      this.drop(event, this.rowDropIndex(event, index))
    },
    onBottomDragOver(event) {
      if (event.dataTransfer?.types.includes(dragMime)) {
        event.preventDefault()
        this.dropIndex = this.config.fields.length
      }
    },
    onPreviewStepChange(e) {
      this.executed = []
      this.input = {}
      this.selectStep(e.target.value)
    },
    onBackToMainForm() {
      this.activeFunction = ''
      this.formId = this.step.forms[0].id
      this.fieldId = ''
      this.feedback = null
    },
    selectField(id) {
      this.fieldId = id
      this.showFunctions = false
    },
    toggleFunctions() {
      this.showFunctions = !this.showFunctions
      this.fieldId = ''
    },
    moveSelectedField(direction) {
      const idx = this.config.fields.indexOf(this.selected)
      this.insert({ id: this.selected.id }, direction > 0 ? idx + 2 : idx - 1)
    },
    onSaveNewField(field) {
      this.addField(field, this.newField.index)
      this.newField = null
    },
    onDiagramStep(id) {
      this.selectStep(id)
      this.showDiagram = false
    },
  },
}
</script>

<template>
  <main class="workflow-designer" aria-labelledby="wf-heading">
    <header class="wf-toolbar">
      <div>
        <button type="button" class="icon-button" aria-label="Quay lại" @click="preview ? leavePreview() : $emit('close')">
          <ArrowLeft :size="20" />
        </button>
        <h1 id="wf-heading">{{ preview ? 'Xem trước biểu mẫu' : 'Tùy chỉnh luồng đặt xe' }}</h1>
      </div>
      <button v-if="preview" type="button" class="button" @click="leavePreview">Về chỉnh sửa</button>
      <div v-else class="wf-tools">
        <button class="button" type="button" @click="resetDefaults">
          <RotateCcw :size="16" /> Lấy lại mặc định
        </button>
        <button class="button" type="button" @click="saveOrPreview('preview')">
          <Eye :size="16" /> Xem trước
        </button>
        <button class="button" type="button" @click="$emit('close')">Hủy</button>
        <button class="button primary" type="button" @click="saveOrPreview('save')">Lưu</button>
      </div>
    </header>

    <p v-if="feedback" :class="'wf-feedback' + (feedback.error ? ' wf-error' : '')" :role="feedback.error ? 'alert' : 'status'">
      {{ feedback.message }}
    </p>

    <div :class="'wf-workspace' + (preview ? ' wf-preview' : '')">
      <aside v-if="!preview" class="wf-left" aria-label="Các bước thực hiện">
        <section class="wf-pane wf-process-overview" aria-label="Thông tin quy trình">
          <label class="wf-control wf-process-title">
            Tên quy trình <span class="wf-required" aria-hidden="true">*</span>
            <textarea
              ref="titleInput"
              aria-label="Tên quy trình"
              rows="3"
              :maxlength="160"
              required
              :value="info.title"
              @input="changeInfo({ title: $event.target.value })"
            />
          </label>
          <button
            type="button"
            class="wf-description-toggle"
            :aria-expanded="showDescription"
            aria-controls="wf-process-description"
            @click="showDescription = !showDescription"
          >
            <Pencil :size="15" aria-hidden="true" /> Mô tả quy trình
          </button>
          <div id="wf-process-description" :hidden="!showDescription">
            <textarea
              aria-label="Mô tả quy trình"
              rows="3"
              :maxlength="500"
              :value="info.description"
              @input="changeInfo({ description: $event.target.value })"
            />
          </div>
          <label class="wf-control wf-process-version">
            Phiên bản <span class="wf-required" aria-hidden="true">*</span>
            <input
              ref="versionInput"
              aria-label="Phiên bản"
              inputmode="numeric"
              required
              :value="info.version"
              @input="changeInfo({ version: $event.target.value })"
            />
          </label>
          <p class="wf-process-group-label">Nhóm quy trình <strong>{{ processGroup }}</strong></p>
        </section>

        <section class="wf-pane wf-steps">
          <div class="wf-steps-header">
            <h3>Các bước thực hiện</h3>
            <button type="button" class="wf-diagram-trigger" aria-haspopup="dialog" @click="showDiagram = true">
              <Workflow :size="16" aria-hidden="true" /> Xem sơ đồ
            </button>
          </div>
          <ol>
            <li v-for="(item, index) in definition.steps" :key="item.id">
              <button
                class="wf-step-select"
                type="button"
                :aria-current="item.id === step.id ? 'step' : undefined"
                @click="selectStep(item.id)"
              >
                <span class="wf-step-number" aria-hidden="true">{{ index + 1 }}</span>
                <span class="wf-step-title">{{ item.title }}</span>
              </button>
              <div class="wf-step-actions">
                <span title="Xóa bước · Bước hệ thống cố định">
                  <button class="wf-step-remove" type="button" aria-label="Xóa bước" disabled><CircleMinus :size="15" /></button>
                </span>
                <span title="Thêm bước · Quy trình hệ thống cố định">
                  <button class="wf-step-add" type="button" aria-label="Thêm bước" disabled><CirclePlus :size="15" /></button>
                </span>
              </div>
            </li>
          </ol>
        </section>
      </aside>

      <section class="wf-pane wf-canvas" aria-label="Biểu mẫu của bước">
        <div class="wf-canvas-head">
          <label v-if="preview" class="wf-control">
            Bước xem trước
            <select aria-label="Bước xem trước" :value="step.id" @change="onPreviewStepChange">
              <option v-for="item in processes[previewProcess].steps" :key="item.id" :value="item.id">{{ item.title }}</option>
            </select>
          </label>
          <h3>{{ step.title }}</h3>
          <p>{{ step.description }}</p>
          <span class="wf-actor"><UserRound :size="16" /> {{ step.actor }}</span>
          <p v-if="preview"><strong>Quy trình</strong> {{ processDetails(previewProcess, details).title }} · {{ phaseNames[phase] }}</p>
          <p v-if="!preview && sharedSteps.has(step.id) && sharedFormIds.has(form.id)" class="wf-shared-notice">
            Thay đổi cấu hình tại đây áp dụng cho cả hai quy trình.
          </p>
          <div v-if="form.id !== step.forms[0].id" class="wf-form-context">
            <strong>Biểu mẫu chức năng · {{ form.title }}</strong>
            <button type="button" class="button" @click="onBackToMainForm">
              Về biểu mẫu chính
            </button>
          </div>
        </div>

        <form ref="canvasForm" class="wf-canvas-body" @submit.prevent>
          <section v-if="inherited.length > 0" class="wf-inherited">
            <h4>Thông tin từ bước trước <small>Chỉ đọc</small></h4>
            <dl>
              <div v-for="{ field, form: frm } in inherited" :key="field.id">
                <dt>{{ field.label }}<small>{{ frm }}</small></dt>
                <dd>{{ priorValue(field) }}</dd>
              </div>
            </dl>
          </section>

          <template v-if="config.fields.length > 0">
            <h4>{{ step.id === 'book' ? 'Thông tin chuyến đi' : form.title }}</h4>
            <div v-if="twoColumns" class="wf-create-layout">
              <div>
                <template v-for="(field, index) in config.fields.slice(0, -2)" :key="field.id">
                  <div
                    v-if="!preview || isFieldVisible(field)"
                    :class="
                      'wf-row' +
                      (field.id === fieldId && !preview ? ' wf-selected' : '') +
                      (!isFieldVisible(field) ? ' wf-muted-row' : '') +
                      (dropIndex === index && !preview ? ' wf-drop-before' : '') +
                      (displayTypes.includes(field.type) && field.type !== 'reference' ? ' wf-display-row' : '') +
                      (field.id === 'title' ? ' wf-title-row' : '')
                    "
                    @dragover="onRowDragOver($event, index)"
                    @drop="onRowDrop($event, index)"
                  >
                    <div v-if="!(displayTypes.includes(field.type) && field.type !== 'reference')" class="wf-row-label">
                      <span v-if="preview">{{ fieldLabel(field) }}</span>
                      <button
                        v-else
                        class="wf-field-label"
                        type="button"
                        :aria-pressed="field.id === fieldId"
                        @click="selectField(field.id)"
                      >
                        {{ fieldLabel(field) }}
                      </button>
                      <small v-if="field.reference">Trường bước trước · Chỉ đọc</small>
                      <span v-if="field.required" class="wf-required" aria-hidden="true">*</span>
                      <small v-if="!preview && !isFieldVisible(field)">{{ field.hidden ? 'Đang ẩn' : 'Theo điều kiện' }}</small>
                    </div>
                    <div
                      class="wf-input-wrap"
                      @click="!preview && displayTypes.includes(field.type) && field.type !== 'reference' && (fieldId = field.id)"
                    >
                      <div v-if="field.reference" class="wf-ref-value" aria-readonly="true">
                        {{ resolveSource(field) ? priorValue(resolveSource(field)) : 'Trường nguồn không còn khả dụng' }}
                      </div>
                      <FormControls
                        v-else
                        :key="field.type"
                        :field="preview && form.id === 'create' && phase !== 'new' ? { ...field, readOnly: true } : field"
                        :value="field.type === 'tripTime' && input.tripTime === undefined ? undefined : values[field.id]"
                        :directory="directory"
                        :editor="!preview"
                        :leader="textValue(values.leaderId || '')"
                        :minimum="field.id === 'endKm' ? Number(input.startKm || 0) : undefined"
                        @update="val => updateFieldInput(field, val)"
                      />
                      <button
                        v-if="!preview && displayTypes.includes(field.type) && field.type !== 'reference'"
                        type="button"
                        class="wf-field-label"
                        :aria-pressed="field.id === fieldId"
                        @click="selectField(field.id)"
                      >
                        Chỉnh {{ field.label }}
                      </button>
                    </div>
                    <div v-if="!preview" class="wf-row-tools">
                      <button
                        type="button"
                        class="icon-button"
                        draggable="true"
                        title="Kéo để sắp xếp"
                        :aria-label="'Sắp xếp ' + fieldLabel(field)"
                        @click="selectField(field.id)"
                        @dragstart="startDrag($event, { id: field.id })"
                        @dragend="endDrag"
                      >
                        <GripVertical :size="16" />
                      </button>
                      <button
                        type="button"
                        class="icon-button"
                        :aria-label="'Chỉnh thuộc tính ' + fieldLabel(field)"
                        @click="selectField(field.id)"
                      >
                        <Pencil :size="14" />
                      </button>
                      <span v-if="field.locked" title="Trường cần thiết cho nghiệp vụ đặt xe">
                        <LockKeyhole :size="14" />
                      </span>
                      <button
                        v-else
                        type="button"
                        class="icon-button"
                        :aria-label="(field.hidden ? 'Hiện ' : 'Ẩn ') + fieldLabel(field)"
                        @click="changeField(field, { hidden: !field.hidden })"
                      >
                        <Eye v-if="field.hidden" :size="15" />
                        <EyeOff v-else :size="15" />
                      </button>
                      <button
                        v-if="!field.system"
                        type="button"
                        class="icon-button"
                        :aria-label="'Xóa ' + fieldLabel(field)"
                        @click="remove(field)"
                      >
                        <Trash2 :size="15" />
                      </button>
                    </div>
                  </div>
                </template>
              </div>
              <aside class="booking-people" aria-label="Trưởng đoàn và người tham gia">
                <template v-for="(field, pIdx) in peopleFields" :key="field.id">
                  <div
                    v-if="!preview || isFieldVisible(field)"
                    :class="
                      'wf-row' +
                      (field.id === fieldId && !preview ? ' wf-selected' : '') +
                      (!isFieldVisible(field) ? ' wf-muted-row' : '') +
                      (dropIndex === config.fields.length - 2 + pIdx && !preview ? ' wf-drop-before' : '') +
                      (displayTypes.includes(field.type) && field.type !== 'reference' ? ' wf-display-row' : '')
                    "
                    @dragover="onRowDragOver($event, config.fields.length - 2 + pIdx)"
                    @drop="onRowDrop($event, config.fields.length - 2 + pIdx)"
                  >
                    <div v-if="!(displayTypes.includes(field.type) && field.type !== 'reference')" class="wf-row-label">
                      <span v-if="preview">{{ fieldLabel(field) }}</span>
                      <button
                        v-else
                        class="wf-field-label"
                        type="button"
                        :aria-pressed="field.id === fieldId"
                        @click="selectField(field.id)"
                      >
                        {{ fieldLabel(field) }}
                      </button>
                      <span v-if="field.required" class="wf-required" aria-hidden="true">*</span>
                      <small v-if="!preview && !isFieldVisible(field)">{{ field.hidden ? 'Đang ẩn' : 'Theo điều kiện' }}</small>
                    </div>
                    <div class="wf-input-wrap">
                      <FormControls
                        :key="field.type"
                        :field="preview && form.id === 'create' && phase !== 'new' ? { ...field, readOnly: true } : field"
                        :value="values[field.id]"
                        :directory="directory"
                        :editor="!preview"
                        :leader="textValue(values.leaderId || '')"
                        @update="val => updateFieldInput(field, val)"
                      />
                    </div>
                    <div v-if="!preview" class="wf-row-tools">
                      <button
                        type="button"
                        class="icon-button"
                        draggable="true"
                        title="Kéo để sắp xếp"
                        :aria-label="'Sắp xếp ' + fieldLabel(field)"
                        @click="selectField(field.id)"
                        @dragstart="startDrag($event, { id: field.id })"
                        @dragend="endDrag"
                      >
                        <GripVertical :size="16" />
                      </button>
                      <button
                        type="button"
                        class="icon-button"
                        :aria-label="'Chỉnh thuộc tính ' + fieldLabel(field)"
                        @click="selectField(field.id)"
                      >
                        <Pencil :size="14" />
                      </button>
                      <span v-if="field.locked" title="Trường cần thiết cho nghiệp vụ đặt xe">
                        <LockKeyhole :size="14" />
                      </span>
                    </div>
                  </div>
                </template>
              </aside>
            </div>
            <template v-else>
              <template v-for="(field, index) in config.fields" :key="field.id">
                <div
                  v-if="!preview || isFieldVisible(field)"
                  :class="
                    'wf-row' +
                    (field.id === fieldId && !preview ? ' wf-selected' : '') +
                    (!isFieldVisible(field) ? ' wf-muted-row' : '') +
                    (dropIndex === index && !preview ? ' wf-drop-before' : '') +
                    (displayTypes.includes(field.type) && field.type !== 'reference' ? ' wf-display-row' : '') +
                    (field.id === 'title' ? ' wf-title-row' : '')
                  "
                  @dragover="onRowDragOver($event, index)"
                  @drop="onRowDrop($event, index)"
                >
                  <div v-if="!(displayTypes.includes(field.type) && field.type !== 'reference')" class="wf-row-label">
                    <span v-if="preview">{{ fieldLabel(field) }}</span>
                    <button
                      v-else
                      class="wf-field-label"
                      type="button"
                      :aria-pressed="field.id === fieldId"
                      @click="selectField(field.id)"
                    >
                      {{ fieldLabel(field) }}
                    </button>
                    <small v-if="field.reference">Trường bước trước · Chỉ đọc</small>
                    <span v-if="field.required" class="wf-required" aria-hidden="true">*</span>
                    <small v-if="!preview && !isFieldVisible(field)">{{ field.hidden ? 'Đang ẩn' : 'Theo điều kiện' }}</small>
                  </div>
                  <div
                    class="wf-input-wrap"
                    @click="!preview && displayTypes.includes(field.type) && field.type !== 'reference' && (fieldId = field.id)"
                  >
                    <div v-if="field.reference" class="wf-ref-value" aria-readonly="true">
                      {{ resolveSource(field) ? priorValue(resolveSource(field)) : 'Trường nguồn không còn khả dụng' }}
                    </div>
                    <FormControls
                      v-else
                      :key="field.type"
                      :field="preview && form.id === 'create' && phase !== 'new' ? { ...field, readOnly: true } : field"
                      :value="field.type === 'tripTime' && input.tripTime === undefined ? undefined : values[field.id]"
                      :directory="directory"
                      :editor="!preview"
                      :leader="textValue(values.leaderId || '')"
                      :minimum="field.id === 'endKm' ? Number(input.startKm || 0) : undefined"
                      @update="val => updateFieldInput(field, val)"
                    />
                    <button
                      v-if="!preview && displayTypes.includes(field.type) && field.type !== 'reference'"
                      type="button"
                      class="wf-field-label"
                      :aria-pressed="field.id === fieldId"
                      @click="selectField(field.id)"
                    >
                      Chỉnh {{ field.label }}
                    </button>
                  </div>
                  <div v-if="!preview" class="wf-row-tools">
                    <button
                      type="button"
                      class="icon-button"
                      draggable="true"
                      title="Kéo để sắp xếp"
                      :aria-label="'Sắp xếp ' + fieldLabel(field)"
                      @click="selectField(field.id)"
                      @dragstart="startDrag($event, { id: field.id })"
                      @dragend="endDrag"
                    >
                      <GripVertical :size="16" />
                    </button>
                    <button
                      type="button"
                      class="icon-button"
                      :aria-label="'Chỉnh thuộc tính ' + fieldLabel(field)"
                      @click="selectField(field.id)"
                    >
                      <Pencil :size="14" />
                    </button>
                    <span v-if="field.locked" title="Trường cần thiết cho nghiệp vụ đặt xe">
                      <LockKeyhole :size="14" />
                    </span>
                    <button
                      v-else
                      type="button"
                      class="icon-button"
                      :aria-label="(field.hidden ? 'Hiện ' : 'Ẩn ') + fieldLabel(field)"
                      @click="changeField(field, { hidden: !field.hidden })"
                    >
                      <Eye v-if="field.hidden" :size="15" />
                      <EyeOff v-else :size="15" />
                    </button>
                    <button
                      v-if="!field.system"
                      type="button"
                      class="icon-button"
                      :aria-label="'Xóa ' + fieldLabel(field)"
                      @click="remove(field)"
                    >
                      <Trash2 :size="15" />
                    </button>
                  </div>
                </div>
              </template>
            </template>
          </template>
          <p v-else class="wf-empty">Bước này không yêu cầu khai báo thông tin.</p>

          <template v-if="!preview">
            <div
              :class="'wf-drop' + (dropIndex === config.fields.length ? ' wf-drop-active' : '') + (dragging ? ' wf-dragging' : '')"
              @dragover="onBottomDragOver"
              @drop="drop($event, config.fields.length)"
            >
              Kéo trường từ thư viện vào đây
            </div>
            <label class="wf-check wf-share">
              <input type="checkbox" :checked="config.share" @change="changeConfig({ share: $event.target.checked })" />
              Hiển thị các trường thông tin của bước này ở các bước sau
            </label>
          </template>

          <div v-if="preview" class="wf-function-buttons">
            <button
              v-for="action in activeFunction && form.id !== step.forms[0].id
                ? previewActions.filter(item => item.id === activeFunction)
                : previewActions"
              :key="action.id"
              :class="'button' + (primaryAction(action) ? ' primary' : '')"
              type="button"
              @click="simulate(action)"
            >
              {{ actionSettings.preferences[action.id]?.label ?? resolveOutcome(action, values).button ?? action.label }}
            </button>
          </div>
        </form>
      </section>

      <aside v-if="!preview" class="wf-right-stack" aria-label="Cấu hình biểu mẫu và chức năng">
        <FunctionsCard
          :actions="actions"
          :preferences="actionSettings.preferences"
          :active="activeFunction"
          :expanded="showFunctions"
          @settings="toggleFunctions"
          @action="id => openAction(id)"
        />
        <section :key="sidebarPane" class="wf-pane wf-right" :aria-label="sidebarPane">
          <FunctionProperties
            v-if="showFunctions"
            :actions="actions"
            :action="selectedFunction"
            :settings="actionSettings.preferences[selectedFunction.id] || {}"
            :draft="draft"
            :can-move-up="peerIndex > 0"
            :can-move-down="peerIndex < movePeers.length - 1"
            :current-process="process"
            :details="details"
            :main-form-id="step.forms[0].id"
            @update="updateAction"
            @move="moveAction"
            @change-action="openAction"
            @edit-form="openAction(selectedFunction.id, true)"
            @close="showFunctions = false"
          />
          <template v-else-if="selected?.reference">
            <div class="wf-pane-head">
              <h3>Trường bước trước</h3>
              <button type="button" class="icon-button" aria-label="Về thư viện trường" @click="fieldId = ''">×</button>
            </div>
            <p class="wf-system"><LockKeyhole :size="14" /> Chỉ đọc · {{ formOwner(selected.reference.formId)?.title }}</p>
            <p>{{ fieldAt(draft, selected.reference)?.label || 'Không tìm thấy trường nguồn' }}</p>
            <div class="wf-tools">
              <button
                type="button"
                class="button"
                :disabled="config.fields.indexOf(selected) <= 0"
                @click="insert({ id: selected.id }, config.fields.indexOf(selected) - 1)"
              >
                Đưa lên
              </button>
              <button
                type="button"
                class="button"
                :disabled="config.fields.indexOf(selected) === config.fields.length - 1"
                @click="insert({ id: selected.id }, config.fields.indexOf(selected) + 2)"
              >
                Đưa xuống
              </button>
              <button type="button" class="button danger" @click="remove(selected)">Gỡ tham chiếu</button>
            </div>
          </template>
          <FieldProperties
            v-else-if="selected"
            :key="selected.id"
            :field="selected"
            :fields="config.fields"
            :directory="directory"
            :resolve-source="resolveSource"
            @update="change => changeField(selected, change)"
            @close="fieldId = ''"
            @remove="remove(selected)"
            @move="moveSelectedField"
          />
          <WorkflowFieldLibrary
            v-else
            :search="fieldSearch"
            @search="v => fieldSearch = v"
            @add="type => insert({ type }, config.fields.length)"
            @drag-start="(e, type) => startDrag(e, { type })"
            @drag-end="endDrag"
          />
        </section>
      </aside>
    </div>

    <FieldCreationDialog
      v-if="newField"
      :type="newField.type"
      :fields="config.fields"
      :directory="directory"
      @close="newField = null"
      @save="onSaveNewField"
    />

    <WorkflowDiagram
      v-if="showDiagram"
      :active-step="step.id"
      :preferences="actionSettings.preferences"
      :process="process"
      :details="details"
      @close="showDiagram = false"
      @step="onDiagramStep"
    />
  </main>
</template>
