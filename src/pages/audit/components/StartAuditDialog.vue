<script>
import { mapGetters } from 'vuex'
import { FileSpreadsheet, Smartphone } from 'lucide-vue-next'
import Dialog from '@/components/Dialog.vue'
import { getAuditCopy } from '../audit-copy.js'

const guideUrl = 'https://helpamis.misa.vn/amis-ams/kb/thuc-hien-kiem-ke-tai-san-qua-mobile'
const storageKey = 'amis-ams.audit.skip-start-guide'

export function skipAuditStartGuide() {
  try {
    return window.localStorage.getItem(storageKey) === '1'
  } catch {
    return false
  }
}

export default {
  name: 'StartAuditDialog',
  components: {
    FileSpreadsheet,
    Smartphone,
    Dialog,
  },
  emits: ['close', 'confirm', 'export'],
  data() {
    return {
      guideUrl,
      skip: false,
    }
  },
  computed: {
    ...mapGetters('app', ['isEnglish']),
    t() {
      return getAuditCopy(this.isEnglish)
    },
  },
  methods: {
    confirm() {
      if (this.skip) {
        try {
          window.localStorage.setItem(storageKey, '1')
        } catch {
          // ignore storage errors
        }
      }
      this.$emit('confirm')
    },
  },
}
</script>

<template>
  <Dialog :title="t('startCount')" class-name="audit-start-dialog" :close-label="t('close')" @close="$emit('close')">
    <div class="dialog-body audit-start-body" data-no-translate>
      <p class="audit-start-intro">
        {{ t('startExplanationBefore') }} <strong>{{ t('startStatus') }}</strong>{{ t('startExplanationAfter') }}
      </p>
      <section class="audit-start-method audit-start-method-mobile">
        <span class="audit-start-icon" aria-hidden="true"><Smartphone :size="25" /></span>
        <div class="audit-start-method-copy">
          <h3>{{ t('mobileAudit') }}</h3>
          <p>{{ t('mobileAuditDescription') }}</p>
        </div>
        <a class="audit-start-qr-link" :href="guideUrl" target="_blank" rel="noopener noreferrer">
          <img src="/assets/audit-mobile-guide-qr.png" width="136" height="136" :alt="t('mobileGuideQr')" />
          <span>{{ t('mobileGuide') }}</span>
        </a>
      </section>
      <section class="audit-start-method">
        <span class="audit-start-icon" aria-hidden="true"><FileSpreadsheet :size="25" /></span>
        <div class="audit-start-method-copy">
          <h3>{{ t('manualAudit') }}</h3>
          <p>{{ t('manualAuditDescription') }}</p>
        </div>
        <button type="button" class="audit-start-link" @click="$emit('export')">{{ t('exportNow') }}</button>
      </section>
    </div>
    <div class="dialog-actions audit-start-footer" data-no-translate>
      <label class="audit-start-skip">
        <input v-model="skip" type="checkbox" />
        {{ t('skipStartGuide') }}
      </label>
      <button type="button" class="button" @click="$emit('close')">{{ t('close') }}</button>
      <button type="button" class="button primary" @click="confirm">{{ t('startCount') }}</button>
    </div>
  </Dialog>
</template>
