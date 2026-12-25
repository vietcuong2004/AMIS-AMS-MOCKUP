<script>
import { mapState } from 'vuex'
import { CarFront, Plus, Search } from 'lucide-vue-next'
import { matches } from '../car-assignment/booking/model.js'
import BookingForm from '../car-assignment/booking/BookingForm.vue'

export default {
  name: 'CarListPage',
  components: {
    CarFront,
    Plus,
    Search,
    BookingForm,
  },
  data() {
    return {
      creating: false,
    }
  },
  computed: {
    ...mapState('car', ['loading', 'loadError', 'vehicles', 'directory', 'today', 'calendar']),
    vehicleSearch() {
      return this.calendar.vehicleSearch
    },
    filteredVehicles() {
      return this.vehicles.filter(vehicle => matches(this.vehicleSearch, vehicle.name, vehicle.plate))
    },
  },
  mounted() {
    if (!this.vehicles.length) {
      this.$store.dispatch('car/fetchState')
    }
  },
  methods: {
    onSearchInput(e) {
      this.$store.commit('car/SET_CALENDAR_FIELD', { key: 'vehicleSearch', value: e.target.value })
    },
    viewCalendar(vehicleId) {
      this.$store.commit('car/SET_CALENDAR_FIELD', { key: 'selected', value: vehicleId })
      this.$router.push({ name: 'calendar' })
    },
    retry() {
      this.$store.dispatch('car/fetchState')
    },
    onSaved() {
      this.creating = false
      this.$store.commit('app/SET_NOTICE', 'Đã gửi yêu cầu đặt xe.')
    },
  },
}
</script>

<template>
  <div class="page-head">
    <div>
      <h1>Danh sách xe</h1>
      <p>Phương tiện do Phòng HCTH - Hà Nội quản lý.</p>
    </div>
    <div class="page-actions">
      <button class="button primary" @click="creating = true">
        <Plus :size="19" /> Đặt xe
      </button>
    </div>
  </div>
  <div v-if="loading" class="panel information">Đang tải lịch đội xe…</div>
  <div v-else-if="loadError" class="panel information" role="alert">
    {{ loadError }} <button class="button" @click="retry">Thử lại</button>
  </div>
  <section v-else class="panel list-panel">
    <div class="list-toolbar">
      <label class="search">
        <Search :size="17" />
        <input
          aria-label="Tìm phương tiện"
          placeholder="Tìm tên xe, biển số"
          :value="vehicleSearch"
          @input="onSearchInput"
        />
      </label>
    </div>
    <div class="fleet-cards">
      <article v-for="vehicle in filteredVehicles" :key="vehicle.id" class="fleet-card">
        <span class="vehicle-icon"><CarFront :size="20" /></span>
        <h2>{{ vehicle.name }}</h2>
        <p>{{ vehicle.plate }} · {{ vehicle.kind }}</p>
        <button class="button" @click="viewCalendar(vehicle.id)">Xem lịch xe</button>
      </article>
    </div>
    <div v-if="!filteredVehicles.length" class="calendar-empty">
      <CarFront :size="25" />Không tìm thấy xe.
    </div>
  </section>

  <BookingForm
    v-if="creating"
    :start="today + 'T08:00'"
    :people="directory.people"
    :requester="directory.requester"
    @close="creating = false"
    @save="onSaved"
  />
</template>
