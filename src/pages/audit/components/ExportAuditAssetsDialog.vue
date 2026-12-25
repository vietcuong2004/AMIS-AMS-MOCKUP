<script>
import { mapGetters } from 'vuex'
import Dialog from '@/components/Dialog.vue'
import { getAuditCopy } from '../audit-copy.js'

export default {
  name: 'ExportAuditAssetsDialog',
  components: {
    Dialog,
  },
  emits: ['close', 'export'],
  data() {
    return {
      byGroup: false,
      formatName: 'export-fmt-' + Math.random().toString(36).slice(2, 9),
      firstOptionEl: null,
    }
  },
  computed: {
    ...mapGetters('app', ['isEnglish']),
    t() {
      return getAuditCopy(this.isEnglish)
    },
  },
  mounted() {
    this.firstOptionEl = this.$refs.firstOption ?? null
  },
  methods: {
    onSubmit() {
      this.$emit('export', this.byGroup)
      this.$emit('close')
    },
  },
}
</script>

<template>
  <Dialog
    :title="t('exportAssetList')"
    class-name="audit-export-dialog"
    :close-label="t('close')"
    :initial-focus-el="firstOptionEl"
    @close="$emit('close')"
  >
    <form data-no-translate @submit.prevent="onSubmit">
      <div class="dialog-body">
        <fieldset class="audit-export-options">
          <legend>{{ t('chooseAssetExportFormat') }}</legend>
          <label>
            <input ref="firstOption" type="radio" :name="formatName" :checked="!byGroup" @change="byGroup = false" />
            {{ t('exportAssetsOneFile') }}
          </label>
          <label>
            <input type="radio" :name="formatName" :checked="byGroup" @change="byGroup = true" />
            {{ t('exportAssetsByGroup') }}
          </label>
        </fieldset>
      </div>
      <div class="dialog-actions">
        <button type="button" class="button" @click="$emit('close')">{{ t('cancelExport') }}</button>
        <button type="submit" class="button primary">{{ t('export') }}</button>
      </div>
    </form>
  </Dialog>
</template>
