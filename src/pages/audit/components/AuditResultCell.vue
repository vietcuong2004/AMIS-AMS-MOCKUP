<script>
import { quantityFields, references } from '../operation-log-data.js'
import { isQuantityField, isReferenceField } from '../audit-result-columns.js'

export default {
  name: 'AuditResultCell',
  props: {
    field: {
      type: String,
      required: true,
    },
    actual: {
      type: Object,
      required: true,
    },
    label: {
      type: String,
      required: true,
    },
    form: {
      type: String,
      required: true,
    },
  },
  emits: ['focus', 'change'],
  data() {
    return {
      references,
      maxSafeInteger: Number.MAX_SAFE_INTEGER,
    }
  },
  methods: {
    isQuantityField,
    isReferenceField,
    onNumberFocus(event) {
      this.$emit('focus')
      event.currentTarget.select()
    },
    onNumberInput(event) {
      const target = event.currentTarget
      const value = target.valueAsNumber
      if (target.validity.badInput || (!Number.isNaN(value) && !Number.isSafeInteger(value))) return
      if (value < 0) return
      const next = { ...this.actual, [this.field]: Number.isNaN(value) ? 0 : value }
      const quantity = quantityFields.reduce((sum, key) => sum + next[key], 0)
      if (Number.isSafeInteger(quantity)) this.$emit('change', { ...next, quantity })
    },
    onSelectChange(event) {
      const val = event.currentTarget.value
      if (!isReferenceField(this.field)) return
      this.$emit('change', {
        ...this.actual,
        [this.field]: references[this.field].find(option => option.id === val) ?? null,
      })
    },
    onTextInput(event) {
      const val = event.currentTarget.value
      this.$emit('change', { ...this.actual, [this.field]: val })
    },
  },
}
</script>

<template>
  <input
    v-if="isQuantityField(field)"
    class="audit-grid-input audit-grid-number"
    type="number"
    :min="0"
    :max="maxSafeInteger"
    :step="1"
    :aria-label="label"
    :form="form"
    :value="actual[field]"
    @focus="onNumberFocus"
    @input="onNumberInput"
  />
  <select
    v-else-if="isReferenceField(field)"
    class="audit-grid-input"
    :aria-label="label"
    :form="form"
    :value="actual[field]?.id ?? ''"
    @focus="$emit('focus')"
    @change="onSelectChange"
  >
    <option value="">—</option>
    <option v-for="option in references[field]" :key="option.id" :value="option.id">{{ option.name }}</option>
  </select>
  <input
    v-else
    class="audit-grid-input"
    type="text"
    :aria-label="label"
    :form="form"
    :value="actual[field]"
    @focus="$emit('focus')"
    @input="onTextInput"
  />
</template>
