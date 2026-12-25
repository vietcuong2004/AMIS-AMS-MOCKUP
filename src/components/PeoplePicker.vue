<script>
import { matches } from '@/pages/car-management/car-assignment/booking/model.js'

export default {
  name: 'PeoplePicker',
  props: {
    picker: {
      type: Object,
      required: true,
    },
    people: {
      type: Array,
      required: true,
    },
    initial: {
      type: Array,
      required: true,
    },
    query: {
      type: String,
      default: '',
    },
  },
  emits: ['close', 'confirm'],
  data() {
    return {
      search: this.query,
      ids: [...this.initial],
    }
  },
  computed: {
    single() {
      return this.picker.role === 'leader'
    },
    filteredPeople() {
      return this.people.filter(person => matches(this.search, person.id, person.name, person.department))
    },
  },
  mounted() {
    const node = this.$refs.dialogRef
    if (!node) return
    node.showModal()
    this.place()
    window.addEventListener('resize', this.place)
    this.$refs.searchInputRef?.focus()
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.place)
    this.$refs.dialogRef?.close()
  },
  methods: {
    avatarInitials(name) {
      return name.trim().split(/\s+/).slice(-2).map(word => word[0]).join('').toUpperCase()
    },
    place() {
      const node = this.$refs.dialogRef
      if (!node) return
      const anchor = this.picker.trigger.getBoundingClientRect()
      const form = this.picker.trigger.closest('dialog')?.getBoundingClientRect()
      const margin = 12
      const left = form && window.innerWidth < 700 ? (window.innerWidth - node.offsetWidth) / 2 : anchor.left
      node.style.left = Math.max(margin, Math.min(left, window.innerWidth - node.offsetWidth - margin)) + 'px'
      node.style.top = Math.max(margin, Math.min(anchor.bottom + 12, window.innerHeight - node.offsetHeight - margin)) + 'px'
    },
    togglePerson(id) {
      if (this.ids.includes(id)) {
        this.ids = this.ids.filter(x => x !== id)
      } else if (this.single) {
        this.ids = [id]
      } else {
        this.ids = [...this.ids, id]
      }
    },
  },
}
</script>

<template>
  <dialog
    ref="dialogRef"
    class="booking-people-picker"
    :aria-label="single ? 'Chọn trưởng đoàn' : 'Chọn người tham gia'"
    @cancel.prevent="$emit('close')"
  >
    <input
      ref="searchInputRef"
      v-model="search"
      class="booking-input"
      placeholder="Thêm người"
      aria-label="Tìm người trong danh sách"
    />
    <div class="booking-people-list">
      <div class="booking-person-columns people-head">
        <span>Mã NV</span><span>Họ tên</span><span>Phòng ban</span>
      </div>
      <button
        v-for="person in filteredPeople"
        :key="person.id"
        class="booking-person-columns person-option"
        type="button"
        :aria-pressed="ids.includes(person.id)"
        @click="togglePerson(person.id)"
      >
        <span>{{ person.id }}</span>
        <span class="person-name">
          <span class="booking-avatar" aria-hidden="true">{{ avatarInitials(person.name) }}</span>
          {{ person.name }}
        </span>
        <span>{{ person.department }}</span>
      </button>
      <p v-if="!filteredPeople.length" class="people-empty">Không tìm thấy người phù hợp.</p>
    </div>
    <footer class="dialog-actions">
      <button type="button" class="button" @click="$emit('close')">Hủy</button>
      <button type="button" class="button primary" @click="$emit('confirm', ids)">Đồng ý</button>
    </footer>
  </dialog>
</template>
