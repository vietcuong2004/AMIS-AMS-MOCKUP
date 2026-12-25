<script>
import { ArrowDown, ArrowUp, LockKeyhole, Trash2, X } from 'lucide-vue-next'
import CalculationFieldSettings from './CalculationFieldSettings.vue'
import FormControls from './FormControls.vue'
import { conditionOptions, conditionSources } from './workflow-helpers.js'
import { choiceTypes, displayTypes, fieldTypes, fileTypes, libraryFieldTypes, numericTypes } from './workflow-demo.js'

const limitFields = [
  { key: 'min', label: 'Tối thiểu' },
  { key: 'max', label: 'Tối đa' },
]

export default {
  name: 'FieldProperties',
  components: {
    ArrowDown,
    ArrowUp,
    LockKeyhole,
    Trash2,
    X,
    CalculationFieldSettings,
    FormControls,
  },
  props: {
    field: {
      type: Object,
      required: true,
    },
    fields: {
      type: Array,
      required: true,
    },
    directory: {
      type: Object,
      required: true,
    },
    resolveSource: {
      type: Function,
      required: true,
    },
  },
  emits: ['update', 'close', 'remove', 'move'],
  data() {
    return {
      choiceTypes,
      numericTypes,
      limitFields,
    }
  },
  computed: {
    display() {
      return displayTypes.includes(this.field.type)
    },
    file() {
      return fileTypes.includes(this.field.type)
    },
    systemCondition() {
      return this.field.system && !!this.field.when?.length
    },
    condition() {
      return this.field.when?.[0]?.[0]
    },
    sources() {
      return conditionSources(this.fields, this.field.id)
    },
    source() {
      return this.sources.find(candidate => candidate.id === this.condition?.fieldId)
    },
    index() {
      return this.fields.indexOf(this.field)
    },
    dateVariants() {
      return ['date', 'month', 'time', 'datetime'].includes(this.field.type)
        ? { date: 'Ngày/tháng/năm', month: 'Tháng/năm' }
        : {}
    },
    availableTypes() {
      return this.field.system
        ? fieldTypes
        : { ...libraryFieldTypes, [this.field.type]: fieldTypes[this.field.type], ...this.dateVariants }
    },
    lockReason() {
      return this.field.readOnly ? 'Trường này lấy từ hồ sơ người đặt.' : 'Nghiệp vụ đặt xe cần dữ liệu của trường này.'
    },
    showDefaultControl() {
      return (
        !this.file &&
        !['divider', 'heading', 'guidance', 'requester', 'route', 'tripTime', 'participants', 'table', 'formula'].includes(
          this.field.type,
        )
      )
    },
    systemConditionText() {
      return (
        this.field.when
          ?.map(set =>
            set
              .map(clause => {
                const parent = this.fields.find(item => item.id === clause.fieldId)
                return (parent?.label || clause.fieldId) + ' = ' + (parent?.options?.[clause.value] || clause.value)
              })
              .join(' và '),
          )
          .join(' hoặc ') || ''
      )
    },
  },
  methods: {
    conditionOptions,
    onTypeChange(event) {
      const type = event.target.value
      this.$emit('update', {
        type,
        value: undefined,
        required: displayTypes.includes(type) || type === 'formula' ? false : this.field.required,
        options: undefined,
        min: undefined,
        max: undefined,
        maxLength: undefined,
        accept: undefined,
        maxMb: undefined,
        maxFiles: undefined,
        columns: undefined,
        formula: undefined,
      })
    },
    onOptionsInput(event) {
      const val = event.target.value
      const options = Object.fromEntries(val.split('\n').map(line => line.trim()).filter(Boolean).map(line => [line, line]))
      this.$emit('update', { options })
    },
    onConditionFieldChange(event) {
      const val = event.target.value
      const next = this.sources.find(item => item.id === val)
      this.$emit('update', {
        when: next ? [[{ fieldId: next.id, value: Object.keys(conditionOptions(next))[0] }]] : undefined,
      })
    },
    onNumberPropInput(key, event) {
      const v = event.target.value
      this.$emit('update', { [key]: v ? Number(v) : undefined })
    },
  },
}
</script>

<template>
  <div class="wf-pane-head">
    <h3>Thuộc tính trường</h3>
    <button type="button" class="icon-button" aria-label="Về thư viện trường" @click="$emit('close')">
      <X :size="17" />
    </button>
  </div>
  <p
    v-if="field.system"
    class="wf-system"
    :title="field.locked ? lockReason : 'Giữ định danh và kiểu dữ liệu phục vụ nghiệp vụ.'"
  >
    <LockKeyhole :size="14" /> Trường hệ thống
  </p>

  <div class="wf-props">
    <label class="wf-control">
      Tên trường
      <input :value="field.label" @input="$emit('update', { label: $event.target.value })" />
    </label>

    <label class="wf-control">
      Kiểu dữ liệu
      <select aria-label="Kiểu dữ liệu" :value="field.type" :disabled="field.system" @change="onTypeChange">
        <option v-for="[value, label] in Object.entries(availableTypes)" :key="value" :value="value">{{ label }}</option>
      </select>
    </label>

    <label v-if="field.type !== 'divider'" class="wf-control">
      Nội dung hướng dẫn
      <textarea :value="field.help || ''" @input="$emit('update', { help: $event.target.value })" />
    </label>

    <CalculationFieldSettings
      :field="field"
      :fields="fields.filter(item => item.id !== field.id)"
      :resolve-source="resolveSource"
      @update="c => $emit('update', c)"
    />

    <label
      v-if="!display && !file && !['requester', 'route', 'tripTime', 'checkbox', 'table', 'formula'].includes(field.type)"
      class="wf-control"
    >
      Placeholder
      <input :value="field.placeholder || ''" @input="$emit('update', { placeholder: $event.target.value })" />
    </label>

    <label v-if="choiceTypes.includes(field.type)" class="wf-control">
      Danh sách lựa chọn
      <textarea
        :key="field.id"
        aria-label="Danh sách lựa chọn"
        :disabled="field.system"
        :value="Object.values(field.options || {}).join('\n')"
        @input="onOptionsInput"
      />
    </label>

    <div v-if="showDefaultControl" class="wf-control">
      <span>{{ field.type === 'template' ? 'Đường dẫn tới tệp mẫu' : 'Giá trị mặc định' }}</span>
      <FormControls
        :field="{
          ...field,
          label: field.type === 'template' ? 'Đường dẫn tới tệp mẫu' : 'Giá trị mặc định',
          required: false,
          readOnly: false,
          help: undefined,
          type: field.type === 'template' ? 'url' : field.type === 'multiple' ? 'select' : field.type,
        }"
        :directory="directory"
        :editor="true"
        :value="field.value || ''"
        @update="value => $emit('update', { value: String(value) })"
      />
    </div>

    <div v-if="!display" class="wf-checks" :title="field.locked ? lockReason : undefined">
      <label v-if="!field.readOnly && field.type !== 'formula'">
        <input
          type="checkbox"
          :checked="!!field.required"
          :disabled="field.locked"
          @change="$emit('update', { required: $event.target.checked })"
        />
        Bắt buộc khai báo
      </label>
      <label>
        <input
          type="checkbox"
          :checked="!field.hidden"
          :disabled="field.locked"
          @change="$emit('update', { hidden: !$event.target.checked })"
        />
        Hiển thị trường
      </label>
      <label v-if="field.type !== 'formula'">
        <input
          type="checkbox"
          :checked="!field.readOnly"
          :disabled="field.locked"
          @change="$emit('update', { readOnly: !$event.target.checked })"
        />
        Cho phép chỉnh sửa
      </label>
    </div>

    <label v-if="display" class="wf-check">
      <input
        type="checkbox"
        :checked="!field.hidden"
        @change="$emit('update', { hidden: !$event.target.checked })"
      />
      Hiển thị trường
    </label>

    <div v-if="systemCondition" class="wf-rule">
      <strong>Điều kiện hiển thị</strong>
      <p>{{ systemConditionText }}</p>
    </div>
    <label v-else-if="!field.locked" class="wf-control">
      Điều kiện hiển thị
      <select aria-label="Điều kiện hiển thị" :value="condition?.fieldId || ''" @change="onConditionFieldChange">
        <option value="">Luôn hiển thị</option>
        <option v-for="item in sources" :key="item.id" :value="item.id">Khi {{ item.label }} bằng</option>
      </select>
    </label>

    <label v-if="!systemCondition && source" class="wf-control">
      Giá trị điều kiện
      <select
        aria-label="Giá trị điều kiện"
        :value="condition?.value || ''"
        @change="$emit('update', { when: [[{ fieldId: source.id, value: $event.target.value }]] })"
      >
        <option v-for="[id, label] in Object.entries(conditionOptions(source))" :key="id" :value="id">{{ label }}</option>
      </select>
    </label>

    <div v-if="numericTypes.includes(field.type)" class="wf-two">
      <label v-for="lim in limitFields" :key="lim.key" class="wf-control">
        {{ lim.label }}
        <input
          type="number"
          step="any"
          :value="field[lim.key] ?? ''"
          :disabled="!!field.locked"
          @input="onNumberPropInput(lim.key, $event)"
        />
      </label>
    </div>

    <label v-if="['text', 'textarea'].includes(field.type)" class="wf-control">
      Số ký tự tối đa
      <input
        type="number"
        :min="1"
        :step="1"
        :value="field.maxLength ?? ''"
        :disabled="!!field.locked"
        @input="onNumberPropInput('maxLength', $event)"
      />
    </label>

    <template v-if="file">
      <div class="wf-two">
        <label class="wf-control">
          Tối đa mỗi tệp (MB)
          <input
            type="number"
            :min="1"
            :step="1"
            :value="field.maxMb ?? ''"
            :disabled="!!field.locked"
            @input="onNumberPropInput('maxMb', $event)"
          />
        </label>
        <label class="wf-control">
          Số tệp tối đa
          <input
            type="number"
            :min="1"
            :step="1"
            :value="field.maxFiles ?? ''"
            :disabled="!!field.locked"
            @input="onNumberPropInput('maxFiles', $event)"
          />
        </label>
      </div>
      <label class="wf-control">
        Định dạng tệp
        <input
          :value="field.accept || ''"
          placeholder=".pdf, image/png"
          :disabled="!!field.locked"
          @input="$emit('update', { accept: $event.target.value })"
        />
      </label>
    </template>

    <div class="wf-tools">
      <button type="button" class="button" :disabled="index <= 0" aria-label="Đưa trường lên" @click="$emit('move', -1)">
        <ArrowUp :size="15" />
      </button>
      <button type="button" class="button" :disabled="index >= fields.length - 1" aria-label="Đưa trường xuống" @click="$emit('move', 1)">
        <ArrowDown :size="15" />
      </button>
      <button v-if="!field.system" type="button" class="button danger" @click="$emit('remove')">
        <Trash2 :size="15" /> Xóa trường
      </button>
    </div>
  </div>
</template>
