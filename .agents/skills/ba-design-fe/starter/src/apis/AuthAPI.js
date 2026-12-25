import BaseAPI from './BaseAPI';
class AuthAPI extends BaseAPI { login(credentials) { return this.post('/auth/login', credentials); } }
export default new AuthAPI();
// Endpoint and response schema are EXAMPLES. Confirm with backend before production use.
