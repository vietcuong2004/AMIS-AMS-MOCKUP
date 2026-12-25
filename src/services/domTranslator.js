import { translateViToEn } from '@/i18ns/translations'

const TRANSLATABLE_ATTRS = ['placeholder', 'title', 'aria-label']

function isAlwaysSkipped(el) {
  if (!el) return true
  return Boolean(el.closest('script, style, code, pre, [data-no-translate]'))
}

export function createDomTranslator() {
  const originalTextMap = new WeakMap()
  const originalAttrMap = new WeakMap()
  let applying = false
  let observer = null

  function apply(language, headerLanguage) {
    if (typeof document === 'undefined' || !document.body) return
    observer?.disconnect()
    observer = null

    document.documentElement.lang = language === 'en' ? 'en' : 'vi'

    const uiEnglish = language === 'en'
    const theadEnglish = headerLanguage === 'en'

    function shouldTranslateElement(el) {
      if (isAlwaysSkipped(el)) return false
      const thead = el.closest('thead')
      if (thead && !thead.hasAttribute('data-translate-thead')) {
        return theadEnglish
      }
      return uiEnglish
    }

    function applyTextNode(node) {
      if (isAlwaysSkipped(node.parentElement)) return
      const current = node.nodeValue ?? ''
      if (!current.trim()) return

      if (!originalTextMap.has(node)) {
        originalTextMap.set(node, current)
      }
      const orig = originalTextMap.get(node) ?? current
      const target = shouldTranslateElement(node.parentElement) ? translateViToEn(orig) : orig
      if (target !== current) {
        node.nodeValue = target
      }
    }

    function applyElementAttrs(el) {
      if (isAlwaysSkipped(el)) return
      const translate = shouldTranslateElement(el)
      let saved = originalAttrMap.get(el)
      for (const attr of TRANSLATABLE_ATTRS) {
        const val = el.getAttribute(attr)
        if (!val) continue
        if (!saved) {
          saved = {}
          originalAttrMap.set(el, saved)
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

    function walkAndApply(root) {
      const textWalker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
      let current
      while ((current = textWalker.nextNode())) {
        applyTextNode(current)
      }

      if (root instanceof Element) {
        applyElementAttrs(root)
        root.querySelectorAll('*').forEach(el => applyElementAttrs(el))
      }
    }

    applying = true
    try {
      walkAndApply(document.body)
    } finally {
      applying = false
    }

    if (!uiEnglish && !theadEnglish) {
      return
    }

    observer = new MutationObserver(mutations => {
      if (applying) return
      applying = true
      try {
        for (const mutation of mutations) {
          if (mutation.type === 'childList') {
            mutation.addedNodes.forEach(added => {
              if (added.nodeType === Node.TEXT_NODE) {
                if (!isAlwaysSkipped(added.parentElement)) {
                  originalTextMap.set(added, added.nodeValue ?? '')
                  applyTextNode(added)
                }
              } else if (added.nodeType === Node.ELEMENT_NODE) {
                walkAndApply(added)
              }
            })
          } else if (mutation.type === 'characterData' && mutation.target.nodeType === Node.TEXT_NODE) {
            const tn = mutation.target
            if (!isAlwaysSkipped(tn.parentElement)) {
              originalTextMap.set(tn, tn.nodeValue ?? '')
              applyTextNode(tn)
            }
          } else if (mutation.type === 'attributes' && mutation.target instanceof Element && mutation.attributeName) {
            const el = mutation.target
            if (!isAlwaysSkipped(el)) {
              const attr = mutation.attributeName
              const val = el.getAttribute(attr)
              if (val) {
                let saved = originalAttrMap.get(el)
                if (!saved) {
                  saved = {}
                  originalAttrMap.set(el, saved)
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
        applying = false
      }
    })

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: [...TRANSLATABLE_ATTRS],
    })
  }

  function stop() {
    observer?.disconnect()
    observer = null
  }

  return { apply, stop }
}
