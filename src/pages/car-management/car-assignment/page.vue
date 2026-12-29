<script>
import { mapState } from 'vuex'
import { CarFront, ChevronDown, ChevronLeft, ChevronRight, PanelLeftClose, Plus, RefreshCw, Search, X } from 'lucide-vue-next'
import Calendar from './Calendar.vue'
import BookingForm from './booking/BookingForm.vue'
import BookingDialog from './booking/BookingDialog.vue'
import DispatchPage from './dispatch/DispatchPage.vue'
import ApprovalHistoryDialog from './dispatch/ApprovalHistoryDialog.vue'
import { calendarStatuses, formatDate, formatMonth, formatWeek, matches, onDay, shiftDate, statuses } from './booking/model.js'

const views = { day: 'Ngày', week: 'Tuần', month: 'Tháng' }

export default {
  name: 'CarAssignmentPage',
  components: {
    CarFront,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    PanelLeftClose,
    Plus,
    RefreshCw,
    Search,
    X,
    Calendar,
    BookingForm,
    BookingDialog,
    DispatchPage,
    ApprovalHistoryDialog,
  },
  data() {
    return {
      views,
      calendarStatuses,
      statuses,
      creatingStart: null,
      openedBooking: null,
      openedRole: undefined,
      openedActor: undefined,
      historyBooking: null,
      dispatchOpen: false,
    }
  },
  computed: {
    ...mapState('car', ['today', 'vehicles', 'bookings', 'directory', 'loading', 'loadError', 'calendar']),
    isDispatchRoute() {
      return Boolean(this.$route?.meta?.dispatch)
    },
    filteredVehicles() {
      return this.vehicles.filter(vehicle => matches(this.calendar.vehicleSearch, vehicle.name, vehicle.plate))
    },
    visibleVehicles() {
      return this.filteredVehicles.filter(vehicle => !this.calendar.selected || vehicle.id === this.calendar.selected)
    },
    period() {
      const v = this.calendar.view
      const d = this.calendar.date
      return v === 'month'
        ? formatMonth(d)
        : v === 'week'
        ? formatWeek(d)
        : formatDate(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    },
    scheduled() {
      return this.bookings.filter(
        item =>
          calendarStatuses.includes(item.status) &&
          this.visibleVehicles.some(vehicle => vehicle.id === item.vehicleId) &&
          (!this.calendar.status || item.status === this.calendar.status),
      )
    },
    dayBookings() {
      return this.scheduled.filter(item => onDay(item, this.calendar.date))
    },
  },
  watch: {
    isDispatchRoute: {
      immediate: true,
      handler(val) {
        if (val) this.dispatchOpen = true
      },
    },
  },
  mounted() {
    if (!this.vehicles.length) {
      this.$store.dispatch('car/fetchState')
    }
  },
  methods: {
    shiftDate,
    setCal(key, value) {
      this.$store.commit('car/SET_CALENDAR_FIELD', { key, value })
    },
    onSearchInput(e) {
      this.setCal('vehicleSearch', e.target.value)
      this.setCal('selected', '')
    },
    onDateChange(e) {
      const v = e.target.value
      if (v) this.setCal('date', v)
    },
    refresh() {
      this.$store.dispatch('car/fetchState', false)
    },
    openCreate(start) {
      this.creatingStart = start || this.calendar.date + 'T08:00'
    },
    openBooking(booking, role, actor) {
      this.openedBooking = booking
      this.openedRole = role
      this.openedActor = actor
    },
    closeDispatch() {
      this.dispatchOpen = false
      if (this.isDispatchRoute) {
        this.$router.push({ name: 'calendar' })
      }
    },
    onBookingSaved() {
      this.creatingStart = null
      this.openedBooking = null
      this.$store.commit('app/SET_NOTICE', 'Đã cập nhật lịch đặt xe.')
    },
  },
}
</script>

<template>
  <div v-if="loading" class="panel information">Đang tải lịch đội xe…</div>
  <div v-else-if="loadError" class="panel information" role="alert">
    {{ loadError }} <button class="button" @click="$store.dispatch('car/fetchState')">Thử lại</button>
  </div>
  <div v-else :class="'board' + (calendar.fleetCollapsed ? ' fleet-collapsed' : '')">
    <aside class="panel fleet-filter" aria-label="Lọc theo phương tiện">
      <template v-if="!calendar.fleetCollapsed">
        <label class="search">
          <Search :size="16" />
          <input
            aria-label="Tìm phương tiện"
            placeholder="Tìm kiếm tài nguyên"
            :value="calendar.vehicleSearch"
            @input="onSearchInput"
          />
          <button v-if="calendar.vehicleSearch" aria-label="Xóa tìm kiếm" @click="setCal('vehicleSearch', '')">
            <X :size="14" />
          </button>
        </label>
        <button class="fleet-option all" :aria-pressed="!calendar.selected" @click="setCal('selected', '')">
          <CarFront :size="17" /> Tất cả xe
        </button>
        <button
          class="fleet-group"
          :aria-expanded="calendar.expanded"
          @click="setCal('expanded', !calendar.expanded)"
        >
          <ChevronDown :size="14" :class="calendar.expanded ? '' : 'collapsed'" /> Phòng HCTH - Hà Nội
          <span class="count">{{ vehicles.length }}</span>
        </button>
        <template v-if="calendar.expanded">
          <button
            v-for="vehicle in filteredVehicles"
            :key="vehicle.id"
            :class="'fleet-option ' + (calendar.selected === vehicle.id ? 'chosen' : '')"
            :aria-pressed="calendar.selected === vehicle.id"
            :title="vehicle.name + ' (' + vehicle.plate + ')'"
            @click="setCal('selected', vehicle.id)"
          >
            <span>{{ vehicle.name }} ({{ vehicle.plate }})</span>
          </button>
          <p v-if="!filteredVehicles.length" class="small-empty">Không tìm thấy xe.</p>
        </template>
      </template>
      <button
        class="collapse-button"
        :aria-label="calendar.fleetCollapsed ? 'Mở danh sách xe' : 'Thu gọn danh sách xe'"
        @click="setCal('fleetCollapsed', !calendar.fleetCollapsed)"
      >
        <PanelLeftClose :size="17" />
      </button>
    </aside>

    <section class="panel calendar-panel" aria-label="Lịch điều phối">
      <div class="calendar-toolbar">
        <div class="date-toolbar">
          <button class="button today-button" @click="setCal('date', today)">Hôm nay</button>
          <div class="arrows">
            <button
              class="icon-button"
              aria-label="Kỳ trước"
              @click="setCal('date', shiftDate(calendar.date, calendar.view, -1))"
            >
              <ChevronLeft :size="17" />
            </button>
            <button
              class="icon-button"
              aria-label="Kỳ sau"
              @click="setCal('date', shiftDate(calendar.date, calendar.view, 1))"
            >
              <ChevronRight :size="17" />
            </button>
          </div>
          <label class="date-control">
            <span class="ui-title">{{ period }}</span>
            <ChevronDown :size="15" />
            <input
              type="date"
              aria-label="Chọn ngày"
              :value="calendar.date"
              @change="onDateChange"
            />
          </label>
        </div>

        <div class="view-toolbar">
          <button
            class="icon-button refresh-button"
            aria-label="Làm mới lịch"
            title="Làm mới lịch"
            @click="refresh"
          >
            <RefreshCw :size="16" />
          </button>
          <label class="select-control">
            <select
              aria-label="Lọc theo trạng thái lịch"
              :value="calendar.status"
              @change="setCal('status', $event.target.value)"
            >
              <option value="">Tất cả lịch</option>
              <option v-for="value in calendarStatuses" :key="value" :value="value">{{ statuses[value] }}</option>
            </select>
            <ChevronDown :size="14" />
          </label>
          <div class="segments" aria-label="Chế độ lịch">
            <button
              v-for="value in Object.keys(views)"
              :key="value"
              :aria-pressed="value === calendar.view"
              @click="setCal('view', value)"
            >
              {{ views[value] }}
            </button>
          </div>
          <button class="button primary" @click="openCreate()">
            <Plus :size="17" /> Đặt xe
          </button>
          <button class="button dispatch-button" @click="dispatchOpen = true">
            Chờ điều phối
          </button>
        </div>
      </div>

      <Calendar
        :date="calendar.date"
        :today="today"
        :view="calendar.view"
        :vehicles="visibleVehicles"
        :bookings="calendar.view === 'day' ? dayBookings : scheduled"
        @open="b => openBooking(b)"
        @create="s => openCreate(s)"
        @day-click="day => { setCal('date', day); setCal('view', 'day') }"
      />
    </section>
  </div>

  <BookingForm
    v-if="creatingStart"
    :start="creatingStart"
    :people="directory.people"
    :requester="directory.requester"
    @close="creatingStart = null"
    @save="onBookingSaved"
  />

  <BookingDialog
    v-if="openedBooking"
    :item="openedBooking"
    :vehicles="vehicles"
    :people="directory.people"
    :role="openedRole"
    :actor="openedActor"
    @close="openedBooking = null"
    @save="onBookingSaved"
  />

  <DispatchPage
    v-if="dispatchOpen"
    :bookings="bookings"
    :today="today"
    :requester="directory.requester"
    :people="directory.people"
    initial-role="coordinator"
    :show-notifications="false"
    @close="closeDispatch"
    @open="(b, r, a) => openBooking(b, r, a)"
    @history="b => { historyBooking = b }"
  />

  <ApprovalHistoryDialog
    v-if="historyBooking"
    :booking="historyBooking"
    @close="historyBooking = null"
  />
</template>
