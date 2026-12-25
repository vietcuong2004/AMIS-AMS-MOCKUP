import MsDialog from '@/components/Dialog.vue'
import FlagIcon from '@/components/FlagIcon.vue'

export function registerGlobalComponents(app) {
  app.component('MsDialog', MsDialog)
  app.component('FlagIcon', FlagIcon)
}
