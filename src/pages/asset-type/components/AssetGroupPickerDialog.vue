<template>
  <dialog ref="dialogRef" :class="'group-picker-dialog' + (maximized ? ' maximized' : '')" @close="$emit('close')">
    <div class="dialog-head group-picker-head">
      <h2>Nhóm tài sản</h2>
      <div class="group-picker-head-actions">
        <button
          type="button"
          class="icon-button"
          :aria-label="maximized ? 'Thu nhỏ' : 'Phóng to'"
          :title="maximized ? 'Thu nhỏ' : 'Phóng to'"
          @click="maximized = !maximized"
        >
          <Minimize2 v-if="maximized" :size="16" />
          <Maximize2 v-else :size="16" />
        </button>
        <button type="button" class="icon-button" aria-label="Đóng" @click="$emit('close')">
          <X :size="18" />
        </button>
      </div>
    </div>

    <div class="group-picker-toolbar">
      <label class="search group-picker-search">
        <Search :size="15" />
        <input v-model="query" type="search" placeholder="Tìm kiếm" autofocus />
        <button v-if="query" type="button" aria-label="Xóa tìm kiếm" @click="query = ''">
          <X :size="14" />
        </button>
      </label>
      <button type="button" class="group-add-outline-btn" @click="addOpen = true">
        <Plus :size="15" />
        <span>Thêm mới</span>
      </button>
    </div>

    <div class="group-picker-body">
      <div class="group-picker-table-wrap">
        <table class="group-picker-table">
          <thead>
            <tr>
              <th>Mã nhóm tài sản</th>
              <th>Tên nhóm tài sản</th>
              <th>Thuộc nhóm</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="visibleRows.length === 0">
              <td :colspan="3" class="empty-table-cell">Không tìm thấy nhóm tài sản phù hợp.</td>
            </tr>
            <tr
              v-for="{ item, depth, hasChildren } in visibleRows"
              v-else
              :key="item.id"
              :class="selectedId === item.id ? 'selected' : undefined"
              @click="selectedId = item.id"
              @dblclick="$emit('select', item); $emit('close')"
            >
              <td>
                <div :class="'tree-code-cell' + (depth > 0 ? ' child' : '')">
                  <button
                    v-if="hasChildren"
                    type="button"
                    class="tree-toggle-btn"
                    :aria-label="expandedParents[item.id] ? 'Thu gọn' : 'Mở rộng'"
                    @click.stop="expandedParents = { ...expandedParents, [item.id]: !expandedParents[item.id] }"
                  >
                    <ChevronDown v-if="expandedParents[item.id]" :size="14" />
                    <ChevronRight v-else :size="14" />
                  </button>
                  <span v-else class="tree-toggle-spacer" />
                  <span>{{ item.code }}</span>
                </div>
              </td>
              <td>{{ item.name }}</td>
              <td>{{ item.parentCode }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="group-picker-count">
        Tổng số bản ghi: <strong>{{ query.trim() ? visibleRows.length : groups.length }}</strong>
      </div>
    </div>

    <div class="dialog-actions">
      <button type="button" class="button" @click="$emit('close')">Hủy</button>
      <button
        type="button"
        class="button primary"
        :disabled="!selectedGroup"
        @click="if (selectedGroup) { $emit('select', selectedGroup); $emit('close') }"
      >
        Chọn
      </button>
    </div>

    <dialog v-if="addOpen" ref="addDialogRef" class="confirm-dialog" @close="addOpen = false">
      <div class="dialog-head">
        <div><h2>Thêm mới nhóm tài sản</h2></div>
        <button type="button" class="icon-button" aria-label="Đóng" @click="addOpen = false">
          <X :size="18" />
        </button>
      </div>
      <form @submit.prevent="handleAddGroup">
        <div class="dialog-body fields">
          <label class="span-two">
            <span>Tên nhóm tài sản <em class="req-star">*</em></span>
            <input v-model="newName" placeholder="VD: Thiết bị văn phòng" autofocus />
          </label>
          <label>
            <span>Mã nhóm tài sản <em class="req-star">*</em></span>
            <input v-model="newCode" placeholder="VD: TBVP" />
          </label>
          <label>
            <span>Thuộc nhóm</span>
            <select v-model="newParentId">
              <option value="">-- Nhóm gốc --</option>
              <option v-for="g in groups.filter(g => !g.parentId)" :key="g.id" :value="g.id">
                {{ g.code }} - {{ g.name }}
              </option>
            </select>
          </label>
          <p v-if="addError" class="form-error span-two" role="alert">{{ addError }}</p>
        </div>
        <div class="dialog-actions">
          <button type="button" class="button" @click="addOpen = false">Hủy</button>
          <button type="submit" class="button primary">Lưu</button>
        </div>
      </form>
    </dialog>
  </dialog>
</template>

<script>
import { ChevronDown, ChevronRight, Maximize2, Minimize2, Plus, Search, X } from 'lucide-vue-next'

export default {
  name: 'AssetGroupPickerDialog',
  components: {
    ChevronDown,
    ChevronRight,
    Maximize2,
    Minimize2,
    Plus,
    Search,
    X,
  },
  props: {
    groups: { type: Array, required: true },
    selectedGroupName: { type: String, default: '' },
  },
  emits: ['select', 'createGroup', 'close'],
  data() {
    return {
      query: '',
      maximized: false,
      expandedParents: { 'grp-l': true },
      selectedId: this.groups.find(g => g.name === this.selectedGroupName)?.id ?? '',
      addOpen: false,
      newName: '',
      newCode: '',
      newParentId: '',
      addError: '',
    }
  },
  computed: {
    childrenByParent() {
      const map = new Map()
      for (const item of this.groups) {
        if (item.parentId) {
          const list = map.get(item.parentId) ?? []
          list.push(item)
          map.set(item.parentId, list)
        }
      }
      return map
    },
    visibleRows() {
      const q = this.query.trim().toLowerCase()
      if (q) {
        return this.groups
          .filter(g => g.code.toLowerCase().includes(q) || g.name.toLowerCase().includes(q) || g.parentCode.toLowerCase().includes(q))
          .map(g => ({ item: g, depth: g.parentId ? 1 : 0, hasChildren: (this.childrenByParent.get(g.id)?.length ?? 0) > 0 }))
      }
      const result = []
      for (const item of this.groups) {
        if (item.parentId) continue
        const kids = this.childrenByParent.get(item.id) ?? []
        result.push({ item, depth: 0, hasChildren: kids.length > 0 })
        if (kids.length > 0 && this.expandedParents[item.id]) {
          for (const child of kids) {
            result.push({ item: child, depth: 1, hasChildren: false })
          }
        }
      }
      return result
    },
    selectedGroup() {
      return this.groups.find(g => g.id === this.selectedId)
    },
  },
  watch: {
    addOpen(val) {
      if (val) {
        this.$nextTick(() => {
          if (this.$refs.addDialogRef && !this.$refs.addDialogRef.open) this.$refs.addDialogRef.showModal()
        })
      }
    },
  },
  mounted() {
    if (this.$refs.dialogRef && !this.$refs.dialogRef.open) this.$refs.dialogRef.showModal()
  },
  methods: {
    handleAddGroup() {
      const tName = this.newName.trim()
      const tCode = this.newCode.trim()
      if (!tName) {
        this.addError = 'Tên nhóm tài sản không được để trống.'
        return
      }
      if (!tCode) {
        this.addError = 'Mã nhóm tài sản không được để trống.'
        return
      }
      if (this.groups.some(g => g.code.toLowerCase() === tCode.toLowerCase())) {
        this.addError = `Mã nhóm tài sản "${tCode}" đã tồn tại.`
        return
      }
      this.$emit(
        'createGroup',
        {
          code: tCode,
          name: tName,
          parentCode: tCode,
          parentId: this.newParentId || undefined,
        },
        created => {
          if (this.newParentId) this.expandedParents = { ...this.expandedParents, [this.newParentId]: true }
          this.selectedId = created.id
          this.newName = ''
          this.newCode = ''
          this.newParentId = ''
          this.addError = ''
          this.addOpen = false
        },
      )
    },
  },
}
</script>
