import { translateViToEn } from '@/i18ns/translations'

const STORAGE_KEY = 'amis-ams-language'
const HEADER_STORAGE_KEY = 'amis-ams-header-language'

const organizations = [
  'Công Ty Thương mại Dịch vụ Đông Phong (Test G1)',
  'Chi nhánh Hà Nội - Đông Phong',
  'Chi nhánh TP. Hồ Chí Minh - Đông Phong',
]

function loadInitialLanguage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'en' || saved === 'vi' || saved === 'other') return saved
  } catch {
    // ignore storage errors
  }
  return 'vi'
}

function loadInitialHeaderLanguage() {
  try {
    const saved = localStorage.getItem(HEADER_STORAGE_KEY)
    if (saved === 'en' || saved === 'vi') return saved
  } catch {
    // ignore storage errors
  }
  return 'vi'
}

export default {
  namespaced: true,
  state() {
    return {
      language: loadInitialLanguage(),
      headerLanguage: loadInitialHeaderLanguage(),
      organization: organizations[0],
      organizations,
      notice: '',
      unsaved: false,
      avaDrawerOpen: false,
      selfStudyOpen: false,
      processAction: null,
      assetAction: null,
    }
  },
  getters: {
    isEnglish: state => state.language === 'en',
    tText: state => viText => (state.language === 'en' ? translateViToEn(viText) : viText),
  },
  mutations: {
    SET_LANGUAGE(state, lang) {
      state.language = lang
      try {
        localStorage.setItem(STORAGE_KEY, lang)
      } catch {
        // ignore
      }
    },
    SET_HEADER_LANGUAGE(state, lang) {
      state.headerLanguage = lang
      try {
        localStorage.setItem(HEADER_STORAGE_KEY, lang)
      } catch {
        // ignore
      }
    },
    SET_ORGANIZATION(state, organization) {
      state.organization = organization
    },
    SET_NOTICE(state, notice) {
      state.notice = notice
    },
    SET_UNSAVED(state, unsaved) {
      state.unsaved = Boolean(unsaved)
    },
    SET_AVA_DRAWER_OPEN(state, open) {
      state.avaDrawerOpen = Boolean(open)
    },
    SET_SELF_STUDY_OPEN(state, open) {
      state.selfStudyOpen = Boolean(open)
    },
    SET_PROCESS_ACTION(state, action) {
      state.processAction = action
    },
    SET_ASSET_ACTION(state, action) {
      state.assetAction = action
    },
  },
  actions: {
    setLanguage({ commit }, lang) {
      commit('SET_LANGUAGE', lang)
    },
    syncHeaderLanguage({ commit, state }, targetLang) {
      const next = targetLang ?? (state.language === 'en' ? 'en' : 'vi')
      commit('SET_HEADER_LANGUAGE', next)
    },
  },
}
