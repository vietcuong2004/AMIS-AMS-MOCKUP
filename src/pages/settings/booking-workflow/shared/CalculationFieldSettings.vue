<script>
import { Plus, Trash2 } from 'lucide-vue-next'
import { fieldId, formulaOperations, numericTypes } from './workflow-demo.js'

export default {
  name: 'CalculationFieldSettings',
  components: {
    Plus,
    Trash2,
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
    resolveSource: {
      type: Function,
      required: true,
    },
  },
  emits: ['update'],
  data() {
    return {
      formulaOperations,
    }
  },
  computed: {
    columns() {
      return this.field.columns || []
    },
    formula() {
      return this.field.formula ?? { operation: 'add', leftId: '', rightId: '' }
    },
    sources() {
      return this.fields.flatMap(item => {
        const source = this.resolveSource(item)
        return !item.hidden && source && !source.hidden ? [{ item, source }] : []
      })
    },
    numbers() {
      return this.sources.filter(entry => numericTypes.includes(entry.source.type))
    },
    tables() {
      return this.sources.filter(
        entry => entry.source.type === 'table' && entry.source.columns?.some(column => column.type !== 'text'),
      )
    },
    formulaColumns() {
      if (this.formula.operation !== 'sum') return []
      return (
        this.tables.find(entry => entry.item.id === this.formula.tableId)?.source.columns?.filter(
          column => column.type !== 'text',
        ) || []
      )
    },
  },
  methods: {
    changeColumn(id, change) {
      this.$emit('update', {
        columns: this.columns.map(item => (item.id === id ? { ...item, ...change } : item)),
      })
    },
    addColumn() {
      this.$emit('update', {
        columns: [...this.columns, { id: fieldId(), label: '', type: 'text' }],
      })
    },
    removeColumn(id) {
      this.$emit('update', {
        columns: this.columns.filter(item => item.id !== id),
      })
    },
    onOperationChange(e) {
      const operation = e.target.value
      this.$emit('update', {
        formula: operation === 'sum' ? { operation, tableId: '', columnId: '' } : { operation, leftId: '', rightId: '' },
      })
    },
    onSumTableChange(e) {
      this.$emit('update', {
        formula: { ...this.formula, operation: 'sum', tableId: e.target.value, columnId: '' },
      })
    },
    onSumColumnChange(e) {
      this.$emit('update', {
        formula: { ...this.formula, operation: 'sum', tableId: this.formula.tableId, columnId: e.target.value },
      })
    },
    onOperandChange(key, e) {
      this.$emit('update', {
        formula: { ...this.formula, [key]: e.target.value },
      })
    },
  },
}
</script>

<template>
  <fieldset v-if="field.type === 'table'" class="wf-calculation-settings">
    <legend>Cột trong bảng</legend>
    <div v-for="(column, index) in columns" :key="column.id" class="wf-column-config">
      <input
        :aria-label="'Tên cột ' + (index + 1)"
        placeholder="Tên cột"
        :maxlength="80"
        :value="column.label"
        @input="changeColumn(column.id, { label: $event.target.value })"
      />
      <select
        :aria-label="'Kiểu cột ' + (index + 1)"
        :value="column.type"
        @change="changeColumn(column.id, { type: $event.target.value })"
      >
        <option value="text">Một dòng</option>
        <option value="number">Số</option>
        <option value="money">Tiền tệ</option>
      </select>
      <button
        type="button"
        class="icon-button"
        :aria-label="'Xóa cột ' + (index + 1)"
        @click="removeColumn(column.id)"
      >
        <Trash2 :size="15" />
      </button>
    </div>
    <button type="button" class="button" @click="addColumn">
      <Plus :size="15" /> Thêm cột
    </button>
  </fieldset>

  <fieldset v-else-if="field.type === 'formula'" class="wf-calculation-settings">
    <legend>Cấu hình công thức</legend>
    <label class="wf-control">
      Phép tính
      <select aria-label="Phép tính" :value="formula.operation" @change="onOperationChange">
        <option v-for="[id, label] in Object.entries(formulaOperations)" :key="id" :value="id">{{ label }}</option>
      </select>
    </label>

    <template v-if="formula.operation === 'sum'">
      <label class="wf-control">
        Bảng nguồn
        <select aria-label="Bảng nguồn" :value="formula.tableId" @change="onSumTableChange">
          <option value="">Chọn bảng</option>
          <option v-for="{ item } in tables" :key="item.id" :value="item.id">{{ item.label }}</option>
        </select>
      </label>
      <label class="wf-control">
        Cột cần tính tổng
        <select
          aria-label="Cột cần tính tổng"
          :value="formula.columnId"
          :disabled="!formulaColumns.length"
          @change="onSumColumnChange"
        >
          <option value="">Chọn cột</option>
          <option v-for="column in formulaColumns" :key="column.id" :value="column.id">{{ column.label }}</option>
        </select>
      </label>
    </template>
    <template v-else>
      <label v-for="(key, index) in ['leftId', 'rightId']" :key="key" class="wf-control">
        Trường số {{ index + 1 }}
        <select
          :aria-label="'Trường số ' + (index + 1)"
          :value="formula[key]"
          @change="onOperandChange(key, $event)"
        >
          <option value="">Chọn trường số</option>
          <option v-for="{ item } in numbers" :key="item.id" :value="item.id">{{ item.label }}</option>
        </select>
      </label>
    </template>
  </fieldset>
</template>
