<script>
import { CalendarDays } from 'lucide-vue-next'
import { addDays, dateOf, formatDate, monday, onDay, shiftDate, statuses, timeRange } from './booking/model.js'
import StatusBadge from './booking/StatusBadge.vue'
import TripPreview from './TripPreview.vue'

const hours = Array.from({ length: 24 }, (_, index) => index)
const hourLabel = hour => String(hour).padStart(2, '0') + ':00'
const minutes = time => Number(time.slice(0, 2)) * 60 + Number(time.slice(3))
const weekdays = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ Nhật']

export default {
  name: 'CarCalendar',
  components: {
    CalendarDays,
    StatusBadge,
    TripPreview,
  },
  props: {
    date: {
      type: String,
      required: true,
    },
    today: {
      type: String,
      required: true,
    },
    view: {
      type: String,
      required: true,
    },
    vehicles: {
      type: Array,
      required: true,
    },
    bookings: {
      type: Array,
      required: true,
    },
  },
  emits: ['open', 'dayClick', 'create'],
  data() {
    return {
      hours,
      statuses,
      transposed: false,
      previewId: 'cal-preview-' + Math.random().toString(36).slice(2, 9),
      activePreview: null,
      previewTimeout: null,
      previewObserver: null,
    }
  },
  computed: {
    monthly() {
      return this.view === 'month'
    },
    periodLabel() {
      return this.monthly ? 'tháng' : 'tuần'
    },
    periodDays() {
      const start = this.monthly ? this.date.slice(0, 7) + '-01' : monday(this.date)
      const dayCount = this.monthly ? Number(addDays(shiftDate(this.date, 'month', 1), -1).slice(8)) : 7
      const firstWeekday = (dateOf(start).getDay() + 6) % 7
      return Array.from({ length: dayCount }, (_, index) => ({
        label: weekdays[(firstWeekday + index) % 7],
        day: addDays(start, index),
      }))
    },
    periodColumns() {
      return this.transposed ? this.vehicles : this.periodDays
    },
    periodRows() {
      return this.transposed
        ? this.periodDays.map(day => ({ heading: day, cells: this.vehicles.map(vehicle => ({ day: day.day, vehicle })) }))
        : this.vehicles.map(vehicle => ({ heading: vehicle, cells: this.periodDays.map(day => ({ day: day.day, vehicle })) }))
    },
    tripsByVehicle() {
      return new Map(
        this.vehicles.map(vehicle => [
          vehicle.id,
          this.bookings.filter(item => item.vehicleId === vehicle.id).sort((left, right) => left.start.localeCompare(right.start)),
        ]),
      )
    },
    minWidth() {
      return this.transposed
        ? 120 + 200 * this.vehicles.length
        : this.monthly
        ? 120 + 150 * this.periodDays.length
        : undefined
    },
  },
  watch: {
    activePreview(val) {
      window.removeEventListener('scroll', this.dismissPreview, true)
      this.previewObserver?.disconnect()
      this.previewObserver = null
      if (val) {
        window.addEventListener('scroll', this.dismissPreview, true)
        this.previewObserver = new MutationObserver(() => {
          if (!val.anchor.isConnected) this.dismissPreview()
        })
        const cal = val.anchor.closest('.calendar-panel')
        if (cal) this.previewObserver.observe(cal, { childList: true, subtree: true })
      }
    },
    date: {
      immediate: true,
      handler() {
        this.syncScroll()
      },
    },
    'bookings.length'() {
      this.syncScroll()
    },
    transposed() {
      this.syncScroll()
    },
    view() {
      this.syncScroll()
    },
  },
  beforeUnmount() {
    this.cancelDismissal()
    window.removeEventListener('scroll', this.dismissPreview, true)
    this.previewObserver?.disconnect()
  },
  methods: {
    addDays,
    formatDate,
    onDay,
    timeRange,
    hourLabel,
    syncScroll() {
      if (this.view === 'day') this.scrollDayView()
      else this.$nextTick(() => this.$refs.periodScrollRef?.scrollTo(0, 0))
    },
    scrollDayView() {
      this.$nextTick(() => {
        if (!this.$refs.dayScrollRef || !this.$refs.timeAxisRef) return
        const earliest = this.bookings.reduce(
          (hour, trip) => (trip.start.startsWith(this.date) ? Math.min(hour, Number(trip.start.slice(11, 13))) : hour),
          6,
        )
        const ratio = Math.max(0, earliest - 0.8) / 24
        this.$refs.dayScrollRef.scrollTo({
          left: this.transposed ? 0 : this.$refs.timeAxisRef.offsetWidth * ratio,
          top: this.transposed ? this.$refs.timeAxisRef.offsetHeight * ratio : 0,
        })
      })
    },
    cancelDismissal() {
      window.clearTimeout(this.previewTimeout)
    },
    dismissPreview() {
      this.cancelDismissal()
      this.activePreview = null
    },
    scheduleDismissal() {
      this.cancelDismissal()
      this.previewTimeout = window.setTimeout(this.dismissPreview, 150)
    },
    showPreview(anchor, booking, day, vehicle) {
      this.cancelDismissal()
      this.activePreview = { anchor, booking, day, vehicle }
    },
    onTripPointerEnter(event, booking, day, vehicle) {
      if (event.pointerType !== 'touch') this.showPreview(event.currentTarget, booking, day, vehicle)
    },
    onTripPointerLeave(event) {
      const el = event.currentTarget
      if (event.pointerType !== 'touch' && !el.matches(':focus-visible')) this.scheduleDismissal()
    },
    onTripFocus(event, booking, day, vehicle) {
      const el = event.currentTarget
      if (el.matches(':focus-visible')) this.showPreview(el, booking, day, vehicle)
    },
    onTripKeyDown(event) {
      if (event.key === 'Escape') this.dismissPreview()
    },
    handleTimelineDblClick(event) {
      const el = event.currentTarget
      const bounds = el.getBoundingClientRect()
      const offset = this.transposed ? (event.clientY - bounds.top) / bounds.height : (event.clientX - bounds.left) / bounds.width
      const hour = Math.min(23, Math.max(0, Math.floor(offset * 24)))
      this.$emit('create', this.date + 'T' + hourLabel(hour))
    },
    dayTripStyle(item) {
      const range = timeRange(item, this.date)
      const [start, end] = range.split(' – ')
      const offset = (minutes(start) / 1440) * 100
      const length = ((minutes(end) - minutes(start)) / 1440) * 100
      const position = 'calc(' + offset + '% + 2px)'
      const size = 'calc(' + length + '% - 4px)'
      return this.transposed ? { top: position, height: size } : { left: position, width: size }
    },
    openBooking(booking) {
      this.dismissPreview()
      this.$emit('open', booking)
    },
  },
}
</script>

<template>
  <div
    v-if="view === 'day'"
    ref="dayScrollRef"
    class="schedule-scroll"
    tabindex="0"
    :aria-label="transposed ? 'Lịch trong ngày, phương tiện theo cột' : 'Lịch trong ngày, phương tiện theo hàng'"
  >
    <div
      :class="transposed ? 'day-columns' : 'schedule-grid'"
      :style="transposed ? { gridTemplateColumns: '64px repeat(' + Math.max(1, vehicles.length) + ', minmax(200px, 1fr))' } : undefined"
    >
      <div class="schedule-head vehicle-label schedule-corner">
        <button
          class="axis-toggle"
          type="button"
          aria-label="Đổi hàng và cột"
          :aria-pressed="transposed"
          :title="transposed ? 'Hiển thị xe theo hàng' : 'Hiển thị xe theo cột'"
          @click="transposed = !transposed"
        >
          <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 8V6a2 2 0 0 1 2-2h3m-2-2 2 2-2 2M5 7 3 9 1 7" stroke-width="1.4" />
            <rect x="13.5" y="1" width="5" height="5" rx=".5" fill="currentColor" />
            <rect x="13.5" y="6" width="5" height="5" rx=".5" />
            <rect x="1.5" y="13.5" width="5" height="5" rx=".5" fill="currentColor" />
            <rect x="6.5" y="13.5" width="5" height="5" rx=".5" />
          </svg>
        </button>
      </div>

      <template v-if="transposed">
        <div v-for="vehicle in vehicles" :key="vehicle.id" class="schedule-head day-vehicle-heading">
          <div class="vehicle-heading">
            <strong :title="vehicle.name">{{ vehicle.name }}</strong>
            <small>{{ vehicle.plate }}</small>
          </div>
        </div>
        <div v-if="!vehicles.length" class="schedule-head day-vehicle-heading" />
        <div v-if="vehicles.length > 0" ref="timeAxisRef" class="day-time-axis vehicle-label">
          <span v-for="hour in hours" :key="hour">{{ hourLabel(hour) }}</span>
        </div>
      </template>
      <template v-else>
        <div class="schedule-head date-ribbon">
          <span>{{ formatDate(date, { day: '2-digit', month: '2-digit', year: 'numeric' }) }}</span>
        </div>
        <div ref="timeAxisRef" class="schedule-head hours">
          <span v-for="hour in hours" :key="hour">{{ hourLabel(hour) }}</span>
        </div>
      </template>

      <div v-for="vehicle in vehicles" :key="vehicle.id" class="schedule-row">
        <div v-if="!transposed" class="vehicle-label">
          <div class="vehicle-heading">
            <strong :title="vehicle.name">{{ vehicle.name }}</strong>
            <small>{{ vehicle.plate }}</small>
          </div>
        </div>
        <div class="timeline" @dblclick="handleTimelineDblClick">
          <button
            v-for="item in bookings.filter(b => b.vehicleId === vehicle.id)"
            :key="item.id"
            :class="'trip ' + item.status"
            :style="dayTripStyle(item)"
            :aria-describedby="activePreview?.booking.id === item.id && activePreview.day === date ? previewId : undefined"
            :aria-label="item.title + ', ' + timeRange(item, date) + ', ' + statuses[item.status]"
            @click="openBooking(item)"
            @dblclick.stop
            @pointerenter="onTripPointerEnter($event, item, date, vehicle)"
            @pointerleave="onTripPointerLeave"
            @focus="onTripFocus($event, item, date, vehicle)"
            @blur="dismissPreview"
            @keydown="onTripKeyDown"
          >
            <StatusBadge :status="item.status" />
            <div class="trip-title"><strong>{{ item.title }}</strong></div>
            <div class="trip-meta">
              <span>{{ timeRange(item, date) }}</span>
              <span class="trip-person">
                <span class="trip-avatar" aria-hidden="true">{{ item.requester.trim().split(/\s+/).at(-1)?.[0] }}</span>
                {{ item.requester }}
              </span>
            </div>
          </button>
        </div>
      </div>

      <div v-if="!vehicles.length" class="calendar-empty">
        <CalendarDays :size="25" /> Không có phương tiện phù hợp.
      </div>
    </div>
  </div>

  <div
    v-else
    ref="periodScrollRef"
    class="period-scroll matrix-scroll"
    tabindex="0"
    :aria-label="'Lịch ' + periodLabel + ', phương tiện theo ' + (transposed ? 'cột' : 'hàng')"
  >
    <table
      :class="'matrix-grid' + (monthly ? ' month-grid' : ' week-grid')"
      :aria-label="'Lịch phân xe theo ' + periodLabel"
      :style="minWidth === undefined ? undefined : { minWidth: `${minWidth}px` }"
    >
      <colgroup>
        <col class="matrix-vehicle-column" />
        <col :span="Math.max(1, periodColumns.length)" />
      </colgroup>
      <thead>
        <tr>
          <th class="vehicle-label schedule-corner matrix-corner">
            <button
              class="axis-toggle"
              type="button"
              aria-label="Đổi hàng và cột"
              :aria-pressed="transposed"
              :title="transposed ? 'Hiển thị xe theo hàng' : 'Hiển thị xe theo cột'"
              @click="transposed = !transposed"
            >
              <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 8V6a2 2 0 0 1 2-2h3m-2-2 2 2-2 2M5 7 3 9 1 7" stroke-width="1.4" />
                <rect x="13.5" y="1" width="5" height="5" rx=".5" fill="currentColor" />
                <rect x="13.5" y="6" width="5" height="5" rx=".5" />
                <rect x="1.5" y="13.5" width="5" height="5" rx=".5" fill="currentColor" />
                <rect x="6.5" y="13.5" width="5" height="5" rx=".5" />
              </svg>
            </button>
          </th>
          <template v-for="column in periodColumns" :key="'day' in column ? column.day : column.id">
            <th v-if="'day' in column" scope="col">
              <button
                :class="'matrix-day-button' + (column.day === today ? ' today' : '')"
                :aria-current="column.day === today ? 'date' : undefined"
                :aria-label="'Mở lịch ngày ' + formatDate(column.day, { dateStyle: 'full' })"
                @click="$emit('dayClick', column.day)"
              >
                <span>{{ column.label }}</span><strong>{{ Number(column.day.slice(8)) }}</strong>
              </button>
            </th>
            <th v-else class="matrix-vehicle-heading" scope="col">
              <div class="vehicle-heading">
                <strong :title="column.name">{{ column.name }}</strong>
                <small>{{ column.plate }}</small>
              </div>
            </th>
          </template>
          <th v-if="!periodColumns.length" scope="col" aria-label="Phương tiện" />
        </tr>
      </thead>
      <tbody>
        <template v-if="vehicles.length > 0">
          <tr v-for="{ heading, cells } in periodRows" :key="'day' in heading ? heading.day : heading.id">
            <th v-if="'day' in heading" scope="row" class="vehicle-label matrix-row-day">
              <button
                :class="'matrix-day-button' + (heading.day === today ? ' today' : '')"
                :aria-current="heading.day === today ? 'date' : undefined"
                :aria-label="'Mở lịch ngày ' + formatDate(heading.day, { dateStyle: 'full' })"
                @click="$emit('dayClick', heading.day)"
              >
                <span>{{ heading.label }}</span><strong>{{ Number(heading.day.slice(8)) }}</strong>
              </button>
            </th>
            <th v-else scope="row" class="vehicle-label matrix-vehicle">
              <div class="vehicle-heading">
                <strong :title="heading.name">{{ heading.name }}</strong>
                <small>{{ heading.plate }}</small>
              </div>
            </th>
            <td v-for="{ day, vehicle } in cells" :key="day + vehicle.id">
              <div class="matrix-cell" @dblclick="$emit('create', day + 'T08:00')">
                <button
                  v-for="item in (tripsByVehicle.get(vehicle.id) || []).filter(t => onDay(t, day))"
                  :key="item.id"
                  :class="'matrix-trip ' + item.status + (!monthly && item.start <= day + 'T00:00' && item.end >= addDays(day, 1) + 'T00:00' ? ' full-day' : '')"
                  :aria-describedby="activePreview?.booking.id === item.id && activePreview.day === day ? previewId : undefined"
                  :aria-label="item.title + ', ' + timeRange(item, day) + ', ' + statuses[item.status]"
                  @click="openBooking(item)"
                  @dblclick.stop
                  @pointerenter="onTripPointerEnter($event, item, day, vehicle)"
                  @pointerleave="onTripPointerLeave"
                  @focus="onTripFocus($event, item, day, vehicle)"
                  @blur="dismissPreview"
                  @keydown="onTripKeyDown"
                >
                  <span class="matrix-trip-dot" aria-hidden="true" />
                  <strong>{{ item.title }}</strong>
                  <time>{{ timeRange(item, day).split(' – ')[0] }}</time>
                </button>
              </div>
            </td>
          </tr>
        </template>
        <tr v-else>
          <td :colspan="Math.max(1, periodColumns.length) + 1">
            <div class="calendar-empty">
              <CalendarDays :size="25" /> Không có phương tiện phù hợp.
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>

  <TripPreview
    :id="previewId"
    :active="activePreview"
    @enter="cancelDismissal"
    @leave="scheduleDismissal"
  />
</template>
