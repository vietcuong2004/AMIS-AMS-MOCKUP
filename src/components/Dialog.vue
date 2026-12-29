<template>
  <dialog
    ref="dialogRef"
    :class="className"
    :aria-labelledby="titleId"
    @close="$emit('close')"
    @cancel="onCancel"
  >
    <header class="dialog-head">
      <div>
        <h2 :id="titleId"><slot name="titleIcon" />{{ title }}</h2>
        <p v-if="subtitle">{{ subtitle }}</p>
      </div>
      <slot name="headerActions" />
      <button
        type="button"
        class="icon-button"
        :disabled="busy"
        :aria-label="closeLabel"
        @click="$emit('close')"
      >
        <X :size="20" />
      </button>
    </header>
    <slot />
  </dialog>
</template>

<script>
import { X } from 'lucide-vue-next'

let nextDialogId = 1

export default {
  name: 'MsDialog',
  components: {
    X,
  },
  props: {
    title: { type: String, required: true },
    subtitle: { type: String, default: '' },
    className: { type: String, default: '' },
    busy: { type: Boolean, default: false },
    initialFocusEl: { type: Object, default: null },
    closeLabel: { type: String, default: 'Đóng hộp thoại' },
  },
  emits: ['close'],
  data() {
    return {
      titleId: `ms-dialog-title-${nextDialogId++}`,
    }
  },
  mounted() {
    const node = this.$refs.dialogRef
    node?.showModal()
    this.initialFocusEl?.focus()
  },
  beforeUnmount() {
    this.$refs.dialogRef?.close()
  },
  methods: {
    onCancel(event) {
      if (this.busy) event.preventDefault()
    },
  },
}
</script>
