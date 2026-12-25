import { createI18n } from 'vue-i18n'
import vi from './vi'
import en from './en'

const STORAGE_KEY = 'amis-ams-language'

export function loadInitialLanguage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'en' || saved === 'vi' || saved === 'other') return saved
  } catch {
    // ignore storage errors
  }
  return 'vi'
}

const initialLang = loadInitialLanguage()

const i18n = createI18n({
  legacy: true,
  locale: initialLang === 'en' ? 'en' : 'vi',
  fallbackLocale: 'vi',
  messages: {
    vi,
    en,
  },
})

export default i18n
