import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { translateViToEn } from './translations'

export type AppLanguage = 'vi' | 'en' | 'other'
export type HeaderLanguage = 'vi' | 'en'

const STORAGE_KEY = 'amis-ams-language'
const HEADER_STORAGE_KEY = 'amis-ams-header-language'
const TRANSLATABLE_ATTRS = ['placeholder', 'title', 'aria-label'] as const

interface I18nContextValue {
  language: AppLanguage
  headerLanguage: HeaderLanguage
  isEnglish: boolean
  setLanguage: (lang: AppLanguage) => void
  syncHeaderLanguage: (targetLang?: HeaderLanguage) => void
  t: (viText: string) => string
}

const I18nContext = createContext<I18nContextValue>({
  language: 'vi',
  headerLanguage: 'vi',
  isEnglish: false,
  setLanguage: () => {},
  syncHeaderLanguage: () => {},
  t: (viText: string) => viText,
})

function loadInitialLanguage(): AppLanguage {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'en' || saved === 'vi' || saved === 'other') return saved
  } catch {
    // ignore storage errors
  }
  return 'vi'
}

function loadInitialHeaderLanguage(): HeaderLanguage {
  try {
    const saved = localStorage.getItem(HEADER_STORAGE_KEY)
    if (saved === 'en' || saved === 'vi') return saved
  } catch {
    // ignore storage errors
  }
  return 'vi'
}

function isAlwaysSkipped(el: Element | null): boolean {
  if (!el) return true
  return Boolean(el.closest('script, style, code, pre, [data-no-translate]'))
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<AppLanguage>(loadInitialLanguage)
  const [headerLanguage, setHeaderLanguageState] = useState<HeaderLanguage>(loadInitialHeaderLanguage)
  const originalTextMap = useRef(new WeakMap<Text, string>())
  const originalAttrMap = useRef(new WeakMap<Element, Record<string, string>>())
  const applyingRef = useRef(false)

  const setLanguage = useCallback((next: AppLanguage) => {
    setLanguageState(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // ignore storage errors
    }
  }, [])

  const syncHeaderLanguage = useCallback(
    (targetLang?: HeaderLanguage) => {
      const next: HeaderLanguage = targetLang ?? (language === 'en' ? 'en' : 'vi')
      setHeaderLanguageState(next)
      try {
        localStorage.setItem(HEADER_STORAGE_KEY, next)
      } catch {
        // ignore storage errors
      }
    },
    [language],
  )

  const t = useCallback(
    (viText: string) => (language === 'en' ? translateViToEn(viText) : viText),
    [language],
  )

  useEffect(() => {
    document.documentElement.lang = language === 'en' ? 'en' : 'vi'

    const textMap = originalTextMap.current
    const attrMap = originalAttrMap.current
    const uiEnglish = language === 'en'
    const theadEnglish = headerLanguage === 'en'

    function shouldTranslateElement(el: Element | null): boolean {
      if (isAlwaysSkipped(el)) return false
      const thead = el!.closest('thead')
      if (thead && !thead.hasAttribute('data-translate-thead')) {
        return theadEnglish
      }
      return uiEnglish
    }

    function applyTextNode(node: Text) {
      if (isAlwaysSkipped(node.parentElement)) return
      const current = node.nodeValue ?? ''
      if (!current.trim()) return

      if (!textMap.has(node)) {
        textMap.set(node, current)
      }
      const orig = textMap.get(node) ?? current
      const target = shouldTranslateElement(node.parentElement) ? translateViToEn(orig) : orig
      if (target !== current) {
        node.nodeValue = target
      }
    }

    function applyElementAttrs(el: Element) {
      if (isAlwaysSkipped(el)) return
      const translate = shouldTranslateElement(el)
      let saved = attrMap.get(el)
      for (const attr of TRANSLATABLE_ATTRS) {
        const val = el.getAttribute(attr)
        if (!val) continue
        if (!saved) {
          saved = {}
          attrMap.set(el, saved)
        }
        if (!(attr in saved)) {
          saved[attr] = val
        }
        const orig = saved[attr]
        const target = translate ? translateViToEn(orig) : orig
        if (target !== val) {
          el.setAttribute(attr, target)
        }
      }
    }

    function walkAndApply(root: Node) {
      const textWalker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
      let current: Node | null
      while ((current = textWalker.nextNode())) {
        applyTextNode(current as Text)
      }

      if (root instanceof Element) {
        applyElementAttrs(root)
        root.querySelectorAll('*').forEach(el => applyElementAttrs(el))
      }
    }

    applyingRef.current = true
    try {
      walkAndApply(document.body)
    } finally {
      applyingRef.current = false
    }

    if (!uiEnglish && !theadEnglish) {
      return
    }

    const observer = new MutationObserver(mutations => {
      if (applyingRef.current) return
      applyingRef.current = true
      try {
        for (const mutation of mutations) {
          if (mutation.type === 'childList') {
            mutation.addedNodes.forEach(added => {
              if (added.nodeType === Node.TEXT_NODE) {
                const tn = added as Text
                if (!isAlwaysSkipped(tn.parentElement)) {
                  textMap.set(tn, tn.nodeValue ?? '')
                  applyTextNode(tn)
                }
              } else if (added.nodeType === Node.ELEMENT_NODE) {
                walkAndApply(added)
              }
            })
          } else if (mutation.type === 'characterData' && mutation.target.nodeType === Node.TEXT_NODE) {
            const tn = mutation.target as Text
            if (!isAlwaysSkipped(tn.parentElement)) {
              textMap.set(tn, tn.nodeValue ?? '')
              applyTextNode(tn)
            }
          } else if (mutation.type === 'attributes' && mutation.target instanceof Element && mutation.attributeName) {
            const el = mutation.target
            if (!isAlwaysSkipped(el)) {
              const attr = mutation.attributeName
              const val = el.getAttribute(attr)
              if (val) {
                let saved = attrMap.get(el)
                if (!saved) {
                  saved = {}
                  attrMap.set(el, saved)
                }
                saved[attr] = val
                const target = shouldTranslateElement(el) ? translateViToEn(val) : val
                if (target !== val) {
                  el.setAttribute(attr, target)
                }
              }
            }
          }
        }
      } finally {
        applyingRef.current = false
      }
    })

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: [...TRANSLATABLE_ATTRS],
    })

    return () => observer.disconnect()
  }, [language, headerLanguage])

  return (
    <I18nContext.Provider value={{ language, headerLanguage, isEnglish: language === 'en', setLanguage, syncHeaderLanguage, t }}>
      {children}
    </I18nContext.Provider>
  )
}

export function useI18n() {
  return useContext(I18nContext)
}
