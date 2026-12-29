<script>
import {
  BadgeCheck,
  Bell,
  Bus,
  CalendarDays,
  CarFront,
  ChevronDown,
  CircleUserRound,
  ClipboardList,
  Clock3,
  Hash,
  Search,
  UserRoundCheck,
  X,
} from 'lucide-vue-next'
import StatusBadge from '../booking/StatusBadge.vue'
import { addDays, calendarStatuses, formatDate, formatDuration, matches, roleLabels, shiftDate, statusLabel, tripDuration } from '../booking/model.js'
import './dispatch-panel.css'

const timeFilters = {
  all: 'Tất cả',
  today: 'Hôm nay',
  nextWeek: '7 ngày tới',
  month: 'Tháng này',
  custom: 'Khoảng ngày',
}

const workspaces = [
  ['requester', 'Tôi đặt'],
  ['coordinator', 'Điều phối và phê duyệt'],
  ['handover', 'Nhận và trả xe'],
  ['driver', 'Lái xe'],
]

const historyTime = new Intl.DateTimeFormat('vi-VN', {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: 'Asia/Ho_Chi_Minh',
})

export default {
  name: 'DispatchPage',
  components: {
    BadgeCheck,
    Bell,
    Bus,
    CalendarDays,
    CarFront,
    ChevronDown,
    CircleUserRound,
    ClipboardList,
    Clock3,
    Hash,
    Search,
    UserRoundCheck,
    X,
    StatusBadge,
  },
  props: {
    bookings: {
      type: Array,
      required: true,
    },
    today: {
      type: String,
      required: true,
    },
    requester: {
      type: String,
      required: true,
    },
    people: {
      type: Array,
      required: true,
    },
    initialRole: {
      type: String,
      required: true,
    },
    showNotifications: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['close', 'open', 'history'],
  data() {
    return {
      timeFilters,
      workspaces,
      historyTime,
      roleLabels,
      role: this.initialRole,
      selectedActor: '',
      general: false,
      notificationsOpen: this.showNotifications,
      search: '',
      status: '',
      time: 'all',
      start: '',
      end: '',
    }
  },
  computed: {
    firstDay() {
      if (this.time === 'today' || this.time === 'nextWeek') return this.today
      if (this.time === 'month') return this.today.slice(0, 7) + '-01'
      if (this.time === 'custom') return this.start
      return ''
    },
    endExclusive() {
      return {
        all: '',
        today: addDays(this.today, 1),
        nextWeek: addDays(this.today, 7),
        month: shiftDate(this.today, 'month', 1),
        custom: this.end ? addDays(this.end, 1) : '',
      }[this.time]
    },
    invalidRange() {
      return this.time === 'custom' && !!this.start && !!this.end && this.start > this.end
    },
    actors() {
      return [
        ...new Set(
          this.role === 'coordinator'
            ? this.people.map(person => person.name)
            : this.bookings
                .flatMap(item =>
                  this.role === 'driver'
                    ? [item.driver]
                    : this.role === 'approver'
                    ? [item.approver, item.rentalApprover]
                    : [],
                )
                .filter(Boolean),
        ),
      ].sort((a, b) => a.localeCompare(b, 'vi'))
    },
    actor() {
      return this.actors.includes(this.selectedActor) ? this.selectedActor : this.actors[0]
    },
    roleBookings() {
      return this.bookings.filter(item => {
        if (this.role === 'coordinator') return !item.coordinatorId || item.coordinator === this.actor
        if (this.role === 'requester') return item.requester === this.requester
        if (this.role === 'handover') return item.requester === this.requester && calendarStatuses.includes(item.status)
        if (this.role === 'driver') return !!this.actor && item.driver === this.actor && calendarStatuses.includes(item.status)
        if (this.role === 'approver') {
          return (
            (!!this.actor && (item.approver === this.actor || item.rentalApprover === this.actor)) ||
            (!this.bookingApprover(item) && this.hasAction(item))
          )
        }
        return true
      })
    },
    scope() {
      return this.general ? this.roleBookings : this.roleBookings.filter(this.hasAction)
    },
    statusOptions() {
      return [...new Set(this.scope.map(item => item.status))]
    },
    notifications() {
      return this.roleBookings
        .flatMap(booking =>
          (booking.history || []).flatMap((entry, index) => (entry.notify?.includes(this.role) ? [{ booking, entry, index }] : [])),
        )
        .sort((a, b) => b.entry.at.localeCompare(a.entry.at))
    },
    queue() {
      if (this.invalidRange) return []
      return this.scope
        .filter(
          item =>
            (!this.status || item.status === this.status) &&
            (!this.firstDay || item.end > this.firstDay + 'T00:00') &&
            (!this.endExclusive || item.start < this.endExclusive + 'T00:00') &&
            matches(this.search, item.title, item.purpose || '', item.id),
        )
        .sort((a, b) => b.start.localeCompare(a.start))
    },
  },
  watch: {
    role() { this.scrollListTop() },
    general() { this.scrollListTop() },
    search() { this.scrollListTop() },
    status() { this.scrollListTop() },
    time() { this.scrollListTop() },
    start() { this.scrollListTop() },
    end() { this.scrollListTop() },
  },
  mounted() {
    this.$refs.panelRef?.showModal()
  },
  beforeUnmount() {
    this.$refs.panelRef?.close()
  },
  methods: {
    formatDuration,
    statusLabel,
    tripDuration,
    scrollListTop() {
      this.$nextTick(() => this.$refs.listRef?.scrollTo(0, 0))
    },
    dateTime(value) {
      return value.slice(11) + ', ' + formatDate(value.slice(0, 10), { day: '2-digit', month: '2-digit', year: 'numeric' })
    },
    peopleCount(booking) {
      const passengers = booking.participants || booking.passengers.split(/[,;\n]/).map(name => name.trim()).filter(Boolean)
      return new Set([booking.leader || booking.requester, ...passengers]).size
    },
    bookingApprover(item) {
      return item.status === 'rentalPending' ? item.rentalApprover || item.approver : item.approver
    },
    hasAction(booking) {
      return (
        !!booking.actions?.some(action => action.role === this.role) &&
        (this.role !== 'approver' || !this.bookingApprover(booking) || this.bookingApprover(booking) === this.actor)
      )
    },
    selectTab(value) {
      this.general = value
      this.status = ''
    },
    selectRole(value) {
      this.role = value
      this.selectedActor = ''
      this.status = ''
    },
    onActorChange(e) {
      this.selectedActor = e.target.value
      this.status = ''
    },
    onBackdropClick(e) {
      if (e.target === e.currentTarget) this.$emit('close')
    },
  },
}
</script>

<template>
  <dialog
    ref="panelRef"
    class="dispatch-panel"
    aria-labelledby="dispatch-title"
    @close="$emit('close')"
    @click="onBackdropClick"
  >
    <section class="dispatch-content">
      <header class="dispatch-head">
        <h2 id="dispatch-title"><CarFront :size="18" />Chờ điều phối</h2>
        <div class="dispatch-head-actions">
          <button
            class="icon-button"
            type="button"
            aria-label="Thông báo theo vai trò"
            :aria-pressed="notificationsOpen"
            @click="notificationsOpen = !notificationsOpen"
          >
            <Bell :size="17" />
          </button>
          <button class="icon-button" type="button" aria-label="Đóng danh sách chờ điều phối" @click="$emit('close')">
            <X :size="18" />
          </button>
        </div>
      </header>

      <div class="dispatch-filters">
        <nav class="dispatch-workspaces" aria-label="Vai trò trong luồng đặt xe">
          <button
            v-for="[value, label] in workspaces"
            :key="value"
            type="button"
            :aria-pressed="value === role || (value === 'coordinator' && role === 'approver')"
            @click="selectRole(value)"
          >
            {{ label }}
          </button>
        </nav>

        <div v-if="role === 'coordinator' || role === 'approver'" class="dispatch-role-select">
          <label>
            Vai trò xử lý
            <select :value="role" @change="selectRole($event.target.value)">
              <option value="coordinator">HCTH</option>
              <option value="approver">Người phê duyệt</option>
            </select>
          </label>
        </div>

        <div v-if="(role === 'coordinator' || role === 'approver' || role === 'driver') && actors.length > 0" class="dispatch-role-select">
          <label>
            {{ roleLabels[role] }}
            <select
              :aria-label="roleLabels[role]"
              :value="actor"
              @change="onActorChange"
            >
              <option v-for="name in actors" :key="name">{{ name }}</option>
            </select>
          </label>
        </div>

        <template v-if="!notificationsOpen">
          <div class="dispatch-tabs" aria-label="Phạm vi yêu cầu">
            <button type="button" :aria-pressed="!general" @click="selectTab(false)">Cần xử lý</button>
            <button type="button" :aria-pressed="general" @click="selectTab(true)">Theo dõi chung</button>
          </div>
          <label class="search dispatch-search">
            <Search :size="16" />
            <input
              v-model="search"
              aria-label="Tìm yêu cầu"
              placeholder="Tìm kiếm theo mục đích, mã chuyến đi"
            />
            <button v-if="search" type="button" aria-label="Xóa tìm kiếm yêu cầu" @click="search = ''">
              <X :size="15" />
            </button>
          </label>
          <div class="dispatch-filter-row">
            <label>
              <select v-model="status" aria-label="Trạng thái điều phối">
                <option value="">Trạng thái: Tất cả</option>
                <option v-for="value in statusOptions" :key="value" :value="value">
                  Trạng thái: {{ statusLabel(value, role) }}
                </option>
              </select>
              <ChevronDown :size="14" aria-hidden="true" />
            </label>
            <label>
              <select v-model="time" aria-label="Thời gian">
                <option v-for="[value, label] in Object.entries(timeFilters)" :key="value" :value="value">
                  Thời gian: {{ label }}
                </option>
              </select>
              <ChevronDown :size="14" aria-hidden="true" />
            </label>
          </div>
          <div v-if="time === 'custom'" class="dispatch-date-range">
            <label>Từ ngày<input v-model="start" type="date" /></label>
            <label>Đến ngày<input v-model="end" type="date" /></label>
          </div>
          <p v-if="invalidRange" class="form-error" role="alert">Ngày kết thúc phải từ ngày bắt đầu trở đi.</p>
        </template>
      </div>

      <div v-if="notificationsOpen" ref="listRef" class="dispatch-list">
        <h3 class="dispatch-notification-heading ui-title-secondary">Thông báo</h3>
        <button
          v-for="{ booking, entry, index } in notifications"
          :key="booking.id + index"
          class="dispatch-notification"
          type="button"
          @click="$emit('open', booking, role, actor)"
        >
          <strong>{{ booking.title }}</strong>
          <span>{{ entry.label || statusLabel(entry.status, role) }} · {{ statusLabel(entry.status, role) }}</span>
          <span v-if="entry.details">Xe và tài xế: {{ entry.details }}</span>
          <span v-if="entry.reason">{{ entry.reason }}</span>
          <time :dateTime="entry.at">{{ historyTime.format(new Date(entry.at)) }}</time>
        </button>
        <p v-if="!notifications.length" class="dispatch-empty">Chưa có thông báo.</p>
      </div>

      <div v-else ref="listRef" class="dispatch-list">
        <article v-for="booking in queue" :key="booking.id" class="dispatch-card">
          <h3>
            <button class="dispatch-trip-title" type="button" @click="$emit('open', booking, role, actor)">
              {{ booking.title }}
            </button>
          </h3>
          <dl class="dispatch-card-info">
            <div><dt><Hash :size="14" /><span class="sr-only">Mã chuyến đi</span></dt><dd :title="booking.id">{{ booking.id }}</dd></div>
            <div><dt><CircleUserRound :size="17" /><span class="sr-only">Người đặt xe</span></dt><dd>{{ booking.requester }}</dd></div>
            <div>
              <dt><CalendarDays :size="17" /><span class="sr-only">Thời gian</span></dt>
              <dd><time :dateTime="booking.start">{{ dateTime(booking.start) }}</time> - <time :dateTime="booking.end">{{ dateTime(booking.end) }}</time></dd>
            </div>
            <div>
              <dt><CalendarDays :size="17" /><span class="sr-only">Thời lượng</span></dt>
              <dd>Tổng thời gian: {{ formatDuration(tripDuration(booking.start, booking.end)) }}</dd>
            </div>
            <div>
              <dt><Clock3 :size="17" /><span class="sr-only">Lộ trình</span></dt>
              <dd class="dispatch-route" :title="booking.origin + ' - ' + booking.destination">
                {{ booking.origin }} - {{ booking.destination }}
              </dd>
            </div>
            <div><dt><UserRoundCheck :size="16" /><span class="sr-only">Số người</span></dt><dd>{{ peopleCount(booking) }} người</dd></div>
          </dl>
          <span v-if="booking.status === 'rental' || booking.status === 'public'" class="dispatch-transport">
            <Bus v-if="booking.status === 'public'" :size="14" />
            <CarFront v-else :size="14" />
            {{ statusLabel(booking.status) }}
          </span>
          <StatusBadge v-else :status="booking.status" :label="statusLabel(booking.status, role)" />
          <footer class="dispatch-card-actions">
            <button class="dispatch-history-link" type="button" @click="$emit('history', booking)">
              <BadgeCheck :size="17" />Quá trình phê duyệt
            </button>
            <button v-if="hasAction(booking)" class="button" type="button" @click="$emit('open', booking, role, actor)">
              Xem yêu cầu
            </button>
          </footer>
        </article>
        <p v-if="!queue.length" class="dispatch-empty"><ClipboardList :size="23" />Không có yêu cầu phù hợp.</p>
      </div>
    </section>
  </dialog>
</template>
