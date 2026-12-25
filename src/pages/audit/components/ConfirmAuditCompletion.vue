<script>
import { mapGetters } from 'vuex'
import { CircleAlert } from 'lucide-vue-next'
import Dialog from '@/components/Dialog.vue'
import { getAuditCopy } from '../audit-copy.js'

export default {
  name: 'ConfirmAuditCompletion',
  components: {
    CircleAlert,
    Dialog,
  },
  props: {
    pending: {
      type: Number,
      required: true,
    },
    total: {
      type: Number,
      required: true,
    },
    pendingComponents: {
      type: Number,
      required: true,
    },
    totalWithComponents: {
      type: Number,
      required: true,
    },
  },
  emits: ['close', 'confirm'],
  data() {
    return {
      matchBook: false,
      deferButtonEl: null,
    }
  },
  computed: {
    ...mapGetters('app', ['isEnglish']),
    t() {
      return getAuditCopy(this.isEnglish)
    },
  },
  mounted() {
    this.deferButtonEl = this.$refs.deferButton ?? null
  },
}
</script>

<template>
  <Dialog
    :title="t('complete')"
    class-name="audit-completion-dialog audit-completion-confirm"
    :close-label="t('close')"
    :initial-focus-el="deferButtonEl"
    @close="$emit('close')"
  >
    <form data-no-translate @submit.prevent="$emit('confirm', matchBook)">
      <div class="dialog-body audit-completion-body">
        <p>
          <strong>{{ pending }}/{{ total }}</strong> {{ t('uncheckedAssetsCount') }}
          <template v-if="totalWithComponents > 0">
            {{ ' ' }}<strong>{{ pendingComponents }}/{{ totalWithComponents }}</strong> {{ t('uncheckedComponentAssetsCount') }}
          </template>
        </p>
        <p>{{ t(pending || pendingComponents ? 'completeRemainingAssets' : 'completeCheckedAssets') }}</p>
        <label v-if="pending > 0" class="audit-completion-checkbox">
          <input v-model="matchBook" type="checkbox" />{{ t('matchUncheckedBook') }}
        </label>
        <p class="audit-completion-warning">
          <CircleAlert :size="16" aria-hidden="true" />{{ t('completeLocksResults') }}
        </p>
      </div>
      <div class="dialog-actions">
        <button ref="deferButton" type="button" class="button" @click="$emit('close')">{{ t('completeLater') }}</button>
        <button type="submit" class="button primary">{{ t('complete') }}</button>
      </div>
    </form>
  </Dialog>
</template>
