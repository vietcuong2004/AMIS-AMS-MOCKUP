export class ApiError extends Error { constructor(message, status, payload) { super(message); this.name = 'ApiError'; this.status = status; this.payload = payload; } }
export default class BaseAPI {
  constructor(baseUrl = import.meta.env.VITE_API_BASE_URL || '/api') { this.baseUrl = baseUrl.replace(/\/$/, ''); }
  async request(path, { method = 'GET', body, headers = {}, signal } = {}) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    const abort = () => controller.abort();
    signal?.addEventListener('abort', abort, { once: true });
    try {
      const response = await fetch(`${this.baseUrl}${path.startsWith('/') ? path : `/${path}`}`, {
        method, credentials: 'same-origin', signal: controller.signal,
        headers: { ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...headers },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      });
      const raw = await response.text();
      let payload; try { payload = raw ? JSON.parse(raw) : null; } catch { payload = raw; }
      if (!response.ok) throw new ApiError('HTTP request failed', response.status, payload);
      return payload;
    } finally { clearTimeout(timeout); signal?.removeEventListener('abort', abort); }
  }
  get(path, options) { return this.request(path, { ...options, method: 'GET' }); }
  post(path, body, options) { return this.request(path, { ...options, method: 'POST', body }); }
  put(path, body, options) { return this.request(path, { ...options, method: 'PUT', body }); }
  delete(path, options) { return this.request(path, { ...options, method: 'DELETE' }); }
  // Backend-specific getList uses POST by project convention.
  getList(path, filters, options) { return this.post(path, filters, options); }
}
