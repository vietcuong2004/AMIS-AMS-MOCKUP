import BaseAPI from './BaseAPI'

class CarBookingAPI extends BaseAPI {
  constructor() {
    super('')
  }

  getState() {
    return this.get('state')
  }

  createBooking(payload) {
    return this.post('bookings', payload)
  }

  updateBooking(id, payload) {
    return this.patch(`bookings/${id}`, payload)
  }
}

export default new CarBookingAPI()
