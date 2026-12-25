<template>
  <div
    v-if="current"
    class="dialog-backdrop"
    role="presentation"
    @click="onBackdropClick"
  >
    <div
      class="dialog"
      :style="{ width: 'min(420px, calc(100% - 24px))' }"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="ms-msgbox-title"
    >
      <div class="dialog-header asset-type-dialog-head">
        <h2 id="ms-msgbox-title">{{ current.title }}</h2>
        <button
          type="button"
          class="icon-button"
          aria-label="Đóng"
          @click="finish(false)"
        >
          <X :size="20" />
        </button>
      </div>
      <div :style="{ padding: '4px 24px 18px', fontSize: '13.5px', color: '#344054', lineHeight: 1.5 }">
        {{ current.message }}
      </div>
      <div class="dialog-footer asset-type-dialog-foot">
        <button
          v-if="!current.hideCancel"
          type="button"
          class="button at-cancel-btn"
          @click="finish(false)"
        >
          {{ current.cancelText || 'Hủy' }}
        </button>
        <button
          type="button"
          class="button primary"
          :style="current.danger ? { background: '#dc2626', borderColor: '#dc2626' } : undefined"
          @click="finish(true)"
        >
          {{ current.confirmText || 'Đồng ý' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { X } from 'lucide-vue-next'
import EventBusGlobal from '@/commons/EventBusGlobal'

export default {
  name: 'MessageBoxDialog',
  components: {
    X,
  },
  data() {
    return {
      current: null,
    }
  },
  mounted() {
    EventBusGlobal.$on('messagebox:open', this.handleOpen)
    document.addEventListener('keydown', this.handleKeyDown)
  },
  beforeUnmount() {
    EventBusGlobal.$off('messagebox:open', this.handleOpen)
    document.removeEventListener('keydown', this.handleKeyDown)
  },
  methods: {
    handleOpen(payload) {
      if (this.current) {
        this.current.resolve(false)
      }
      this.current = payload
    },
    handleKeyDown(event) {
      if (event.key === 'Escape' && this.current) {
        this.finish(false)
      }
    },
    onBackdropClick(event) {
      if (event.target === event.currentTarget) {
        this.finish(false)
      }
    },
    finish(result) {
      if (!this.current) return
      const resolve = this.current.resolve
      this.current = null
      resolve(result)
    },
  },
}
</script>
