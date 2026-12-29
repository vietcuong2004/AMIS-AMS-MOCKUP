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

<style>
.booking-people-picker {
  position: fixed;
  inset: auto;
  width: min(500px, calc(100% - 24px));
  margin: 0;
  padding: 16px 4px 4px;
  border: 0;
  border-radius: 8px;
  overflow: auto;
  box-shadow: 0 7px 28px #0002;
}
.booking-people-picker::backdrop { background: transparent; }
.booking-people-picker > input { display: block; width: calc(100% - 24px); margin: 0 12px 5px; }
.booking-people-list { max-height: min(300px, calc(100dvh - 164px)); min-height: 100px; overflow-y: auto; scrollbar-width: thin; }
.booking-person-columns { display: grid; grid-template-columns: 1fr 1.55fr 1.45fr; align-items: center; column-gap: 12px; padding: 5px 8px; text-align: left; }
.booking-person-columns > span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.booking-person-columns .person-name { display: flex; align-items: center; gap: 8px; }
.booking-person-columns .booking-avatar { width: 28px; height: 28px; }
.people-head { position: sticky; top: 0; z-index: 1; min-height: 30px; border-bottom: 1px solid #e7e8eb; color: #717680; background: #fff; font-weight: 600; }
.person-option { width: 100%; min-height: 44px; border: 0; border-bottom: 1px solid #eeeff1; background: #fff; color: #101828; }
.person-option:hover, .person-option[aria-pressed=true] { background: #e3f4ee; }
.person-option:nth-child(3n) .booking-avatar { background: #35ae9f; }
.person-option:nth-child(4n) .booking-avatar { background: #976adb; }
.person-option:nth-child(5n) .booking-avatar { background: #d85475; }
.people-empty { padding: 12px 8px; color: #717680; }
.booking-people-picker .dialog-actions { border: 0; padding: 8px 12px; }
.booking-people-picker .dialog-actions .button { min-width: 80px; min-height: 32px; font-weight: 540; }

@media (max-width: 570px) {
  .booking-person-columns { grid-template-columns: minmax(45px, .7fr) minmax(100px, 1.6fr) minmax(70px, 1fr); gap: 4px; }
}
</style>
