import AuthAPI from '@/apis/AuthAPI';
export default { namespaced: true, state: () => ({ user: null }), mutations: { SET_USER(state, user) { state.user = user; } }, actions: { async login({ commit }, credentials) { const response = await AuthAPI.login(credentials); commit('SET_USER', response.user ?? null); return response; } } };
// Assumes response.user; replace only after confirming backend contract.
