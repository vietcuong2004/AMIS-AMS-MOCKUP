import CarBookingAPI from '@/apis/CarBookingAPI'
import { todayKey } from '@/pages/car-management/car-assignment/booking/model.js'

export default {
  namespaced: true,
  state() {
    const today = todayKey()
    return {
      today,
      vehicles: [],
      bookings: [],
      directory: {
        people: [],
        requester: '',
      },
      loading: true,
      loadError: '',
      calendar: {
        date: today,
        view: 'day',
        selected: '',
        vehicleSearch: '',
        status: '',
        expanded: true,
        fleetCollapsed: false,
      },
    }
  },
  mutations: {
    SET_LOADING(state, loading) {
      state.loading = loading
    },
    SET_LOAD_ERROR(state, error) {
      state.loadError = error
    },
    SET_STATE(state, payload) {
      state.vehicles = payload.vehicles || []
      state.bookings = payload.bookings || []
      state.directory = {
        people: payload.people || [],
        requester: payload.currentRequester || '',
      }
    },
    UPSERT_BOOKING(state, item) {
      const exists = state.bookings.some(b => b.id === item.id)
      state.bookings = exists
        ? state.bookings.map(b => (b.id === item.id ? item : b))
        : [...state.bookings, item]
    },
    SET_CALENDAR_FIELD(state, { key, value }) {
      state.calendar[key] = value
    },
  },
  actions: {
    async fetchState({ commit }, showLoading = true) {
      if (showLoading) commit('SET_LOADING', true)
      commit('SET_LOAD_ERROR', '')
      try {
        const data = await CarBookingAPI.getState()
        commit('SET_STATE', data)
      } catch (error) {
        commit('SET_LOAD_ERROR', error instanceof Error ? error.message : 'Có lỗi khi kết nối máy chủ.')
      } finally {
        commit('SET_LOADING', false)
      }
    },
    async createBooking({ commit }, payload) {
      const item = await CarBookingAPI.createBooking(payload)
      commit('UPSERT_BOOKING', item)
      return item
    },
    async updateBooking({ commit }, { id, payload }) {
      const item = await CarBookingAPI.updateBooking(id, payload)
      commit('UPSERT_BOOKING', item)
      return item
    },
  },
}
