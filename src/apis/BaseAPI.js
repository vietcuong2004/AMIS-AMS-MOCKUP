import axios from 'axios'

export const browserDemo = import.meta.env.MODE === 'demo'

const httpClient = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

export default class BaseAPI {
  constructor(controller = '') {
    this.controller = controller
  }

  endpoint(subPath = '') {
    const base = this.controller ? `/${this.controller}` : ''
    const suffix = subPath ? `/${subPath}` : ''
    return `${base}${suffix}`
  }

  async request(method, subPath = '', data = undefined) {
    const path = [this.controller, subPath].filter(Boolean).join('/')
    if (browserDemo) {
      const { demoRequest } = await import('@/pages/car-management/car-assignment/booking/demo-bookings.js')
      return await demoRequest(path, method.toUpperCase(), data)
    }

    try {
      const response = await httpClient.request({
        url: this.endpoint(subPath),
        method,
        data,
      })
      return response.data
    } catch (error) {
      const serverMsg = error?.response?.data?.message
      throw new Error(serverMsg || error?.message || 'Có lỗi khi kết nối máy chủ.')
    }
  }

  get(subPath = '') {
    return this.request('GET', subPath)
  }

  post(subPath = '', body = {}) {
    return this.request('POST', subPath, body)
  }

  patch(subPath = '', body = {}) {
    return this.request('PATCH', subPath, body)
  }

  put(subPath = '', body = {}) {
    return this.request('PUT', subPath, body)
  }

  delete(subPath = '') {
    return this.request('DELETE', subPath)
  }

  getList(payload = {}) {
    return this.post('list', payload)
  }
}
