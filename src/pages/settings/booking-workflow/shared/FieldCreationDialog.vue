<script>
import Dialog from '@/components/Dialog.vue'
import FormControls from './FormControls.vue'
import { conditionOptions, conditionSources } from './workflow-helpers.js'
import { choiceTypes, fieldTypes, fileTypes, libraryFieldTypes } from './workflow-demo.js'

const dateTypes = { date: 'Ngày/tháng/năm', month: 'Tháng/năm' }

export default {
  name: 'FieldCreationDialog',
  components: {
    Dialog,
    FormControls,
  },
  props: {
    type: {
      type: String,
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
  },
  emits: ['save', 'close'],
  data() {
    return {
      fieldTypes,
      field: { label: '', type: this.type },
      withDefault: false,
      withCondition: false,
      error: '',
      nameInputEl: null,
    }
  },
  computed: {
    temporal() {
      return Object.hasOwn(dateTypes, this.type)
    },
    types() {
      return this.temporal ? dateTypes : libraryFieldTypes
    },
    file() {
      return fileTypes.includes(this.field.type)
    },
    supportsDefault() {
      return !this.file
    },
    choice() {
      return choiceTypes.includes(this.field.type)
    },
    sources() {
      return conditionSources(this.fields)
    },
    condition() {
      return this.field.when?.[0]?.[0]
    },
    source() {
      return this.sources.find(item => item.id === this.condition?.fieldId)
    },
  },
  mounted() {
    this.nameInputEl = this.$refs.nameInput ?? null
  },
  methods: {
    conditionOptions,
    update(change) {
      this.field = { ...this.field, ...change }
      this.error = ''
    },
    save() {
      const label = this.field.label.trim()
      if (!label) {
        this.error = 'Vui lòng nhập tên trường.'
        this.$refs.nameInput?.focus()
        return
      }
      if (this.choice && !Object.keys(this.field.options || {}).length) {
        this.error = 'Vui lòng nhập ít nhất một lựa chọn.'
        return
      }
      if (
        this.withCondition &&
        (!this.source || !this.condition || !Object.hasOwn(conditionOptions(this.source), this.condition.value))
      ) {
        this.error = 'Vui lòng chọn trường và giá trị cho điều kiện.'
        return
      }
      if (
        this.supportsDefault &&
        this.withDefault &&
        this.field.options &&
        !Object.hasOwn(this.field.options, this.field.value || '')
      ) {
        this.error = 'Giá trị mặc định phải nằm trong danh sách lựa chọn.'
        return
      }
      this.$emit('save', {
        ...this.field,
        label,
        help: this.field.help?.trim() || undefined,
        value:
          this.supportsDefault && this.withDefault
            ? this.field.value || (this.field.type === 'checkbox' ? 'no' : undefined)
            : undefined,
        when: this.withCondition ? this.field.when : undefined,
      })
    },
    onTypeChange(event) {
      this.update({
        type: event.target.value,
        options: undefined,
        value: undefined,
        required: false,
        formula: undefined,
        columns: undefined,
      })
      this.withDefault = false
    },
    onOptionsInput(event) {
      const val = event.target.value
      const options = Object.fromEntries(
        val
          .split('\n')
          .map(value => value.trim())
          .filter(Boolean)
          .map(value => [value, value]),
      )
      this.update({ options, value: options[this.field.value || ''] ? this.field.value : undefined })
    },
    onConditionFieldChange(event) {
      const val = event.target.value
      const next = this.sources.find(item => item.id === val)
      this.update({
        when: next ? [[{ fieldId: next.id, value: Object.keys(conditionOptions(next))[0] }]] : undefined,
      })
    },
  },
}
</script>

<template>
  <Dialog :title="fieldTypes[type]" class-name="wf-new-field" :initial-focus-el="nameInputEl" @close="$emit('close')">
    <form @submit.prevent="save">
      <div class="dialog-body wf-new-field-body">
        <label class="wf-control">
          <span>Tên trường <span class="wf-required" aria-hidden="true">*</span></span>
          <input
            ref="nameInput"
            aria-label="Tên trường"
            placeholder="Nhập tên trường"
            required
            :maxlength="160"
            :value="field.label"
            @input="update({ label: $event.target.value })"
          />
        </label>

        <label class="wf-control">
          <span>Kiểu dữ liệu <span class="wf-required" aria-hidden="true">*</span></span>
          <select aria-label="Kiểu dữ liệu" :value="field.type" required @change="onTypeChange">
            <option v-for="[id, label] in Object.entries(types)" :key="id" :value="id">{{ label }}</option>
          </select>
        </label>

        <label class="wf-control">
          Hướng dẫn nhập
          <textarea
            placeholder="Nhập nội dung hướng dẫn"
            :value="field.help || ''"
            :maxlength="1000"
            @input="update({ help: $event.target.value })"
          />
        </label>

        <label v-if="choice" class="wf-control">
          Danh sách lựa chọn
          <textarea :key="field.type" placeholder="Mỗi lựa chọn trên một dòng" required @input="onOptionsInput" />
        </label>

        <label class="wf-check">
          <input
            type="checkbox"
            :checked="!!field.required"
            @change="update({ required: $event.target.checked })"
          />
          Trường bắt buộc
        </label>

        <template v-if="supportsDefault">
          <label class="wf-check">
            <input v-model="withDefault" type="checkbox" @change="error = ''" />Giá trị mặc định
          </label>
          <FormControls
            v-if="withDefault"
            :key="field.type"
            :field="{
              ...field,
              id: 'new-field-default',
              label: 'Nhập giá trị mặc định',
              type: field.type === 'multiple' ? 'select' : field.type,
              required: field.type !== 'checkbox',
              help: undefined,
            }"
            :value="field.value"
            :directory="directory"
            :editor="false"
            @update="value => update({ value: String(value) })"
          />
        </template>

        <label class="wf-check">
          <input v-model="withCondition" type="checkbox" @change="error = ''" /> Điều kiện
        </label>

        <div v-if="withCondition" class="wf-props">
          <template v-if="sources.length">
            <label class="wf-control">
              Trường điều kiện
              <select aria-label="Trường điều kiện" required :value="source?.id || ''" @change="onConditionFieldChange">
                <option value="">Chọn trường điều kiện</option>
                <option v-for="item in sources" :key="item.id" :value="item.id">{{ item.label }}</option>
              </select>
            </label>
            <label v-if="source" class="wf-control">
              Giá trị điều kiện
              <select
                aria-label="Giá trị điều kiện"
                required
                :value="condition?.value || ''"
                @change="update({ when: [[{ fieldId: source.id, value: $event.target.value }]] })"
              >
                <option v-for="[id, label] in Object.entries(conditionOptions(source))" :key="id" :value="id">{{ label }}</option>
              </select>
            </label>
          </template>
          <p v-else class="wf-empty">Biểu mẫu chưa có trường phù hợp để đặt điều kiện.</p>
        </div>

        <p v-if="error" class="form-error" role="alert">{{ error }}</p>
      </div>
      <footer class="dialog-actions">
        <button type="button" class="button" @click="$emit('close')">Hủy</button>
        <button type="submit" class="button primary">Lưu</button>
      </footer>
    </form>
  </Dialog>
</template>
