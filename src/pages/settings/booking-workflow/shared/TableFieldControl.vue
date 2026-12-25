<script>
import { Plus, Trash2 } from 'lucide-vue-next'
import { fieldId, tableRows } from './workflow-demo.js'

export default {
  name: 'TableFieldControl',
  components: {
    Plus,
    Trash2,
  },
  props: {
    field: {
      type: Object,
      required: true,
    },
    value: {
      type: [String, Array],
      default: undefined,
    },
  },
  emits: ['update'],
  computed: {
    columns() {
      return this.field.columns || []
    },
    rows() {
      return tableRows(this.value)
    },
  },
  methods: {
    save(next) {
      this.$emit('update', JSON.stringify(next))
    },
    onCellInput(rowId, columnId, val) {
      this.save(
        this.rows.map(item =>
          item.id === rowId ? { ...item, cells: { ...item.cells, [columnId]: val } } : item,
        ),
      )
    },
    addRow() {
      this.save([...this.rows, { id: fieldId(), cells: {} }])
    },
    removeRow(rowId) {
      this.save(this.rows.filter(item => item.id !== rowId))
    },
  },
}
</script>

<template>
  <p v-if="!columns.length" class="wf-empty">Chưa cấu hình cột cho bảng.</p>
  <div v-else class="wf-table-control">
    <div v-if="rows.length" class="wf-table-scroll">
      <table :aria-label="field.label">
        <thead>
          <tr>
            <th v-for="column in columns" :key="column.id" scope="col">{{ column.label }}</th>
            <th v-if="!field.readOnly" scope="col"><span class="sr-only">Thao tác</span></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in rows" :key="row.id">
            <td v-for="column in columns" :key="column.id">
              <template v-if="field.readOnly">{{ row.cells[column.id] || '—' }}</template>
              <input
                v-else
                class="booking-input"
                :aria-label="column.label + ', dòng ' + (index + 1)"
                :type="column.type === 'text' ? 'text' : 'number'"
                :step="column.type === 'number' ? 'any' : undefined"
                :value="row.cells[column.id] || ''"
                @input="onCellInput(row.id, column.id, $event.target.value)"
              />
            </td>
            <td v-if="!field.readOnly">
              <button
                type="button"
                class="icon-button"
                :aria-label="'Xóa dòng ' + (index + 1)"
                @click="removeRow(row.id)"
              >
                <Trash2 :size="15" />
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <button
      v-if="!field.readOnly"
      type="button"
      class="button"
      @click="addRow"
    >
      <Plus :size="15" /> Thêm dòng
    </button>
    <span v-if="!rows.length && field.readOnly">—</span>
  </div>
</template>
