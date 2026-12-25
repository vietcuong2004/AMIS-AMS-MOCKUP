<script>
import { mapGetters } from 'vuex'
import { Check } from 'lucide-vue-next'
import Dialog from '@/components/Dialog.vue'
import { getAuditCopy } from '../audit-copy.js'

export default {
  name: 'AuditCompletionReport',
  components: {
    Check,
    Dialog,
  },
  props: {
    differences: {
      type: Object,
      required: true,
    },
  },
  emits: ['close'],
  data() {
    return {
      closeButtonEl: null,
    }
  },
  computed: {
    ...mapGetters('app', ['isEnglish']),
    t() {
      return getAuditCopy(this.isEnglish)
    },
    stats() {
      return [
        ['quantityDifference', this.differences.quantity],
        ['locationChange', this.differences.location],
        ['assignmentChange', this.differences.assignment],
        ['conditionChange', this.differences.condition],
      ]
    },
  },
  mounted() {
    this.closeButtonEl = this.$refs.closeButton ?? null
  },
}
</script>

<template>
  <Dialog
    :title="t('complete')"
    :subtitle="t('completionReport')"
    class-name="audit-completion-dialog audit-completion-report"
    :close-label="t('close')"
    :initial-focus-el="closeButtonEl"
    @close="$emit('close')"
  >
    <template #headerActions>
      <span class="audit-completion-icon" aria-hidden="true"><Check :size="34" :stroke-width="2" /></span>
    </template>
    <div class="dialog-body audit-completion-body" data-no-translate>
      <dl class="audit-completion-stats">
        <div v-for="[label, value] in stats" :key="label">
          <dt>{{ t(label) }}</dt>
          <dd>{{ value }} {{ t('assets') }}</dd>
        </div>
      </dl>
    </div>
    <div class="dialog-actions" data-no-translate>
      <button ref="closeButton" type="button" class="button" @click="$emit('close')">{{ t('close') }}</button>
    </div>
  </Dialog>
</template>
