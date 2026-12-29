<script>
import { X } from 'lucide-vue-next'

export default {
  name: 'ChartModal',
  components: {
    X,
  },
  props: {
    title: {
      type: String,
      required: true,
    },
    subtitle: {
      type: String,
      required: true,
    },
  },
  emits: ['close'],
  mounted() {
    if (this.$refs.dialogRef && !this.$refs.dialogRef.open) {
      this.$refs.dialogRef.showModal()
    }
  },
}
</script>

<template>
  <dialog ref="dialogRef" class="chart-max-dialog" @close="$emit('close')">
    <div class="dialog-head">
      <div>
        <h2>{{ title }}</h2>
        <p class="data-annotation">{{ subtitle }}</p>
      </div>
      <button type="button" class="icon-button" aria-label="Đóng" @click="$emit('close')">
        <X :size="18" />
      </button>
    </div>
    <div class="dialog-body">
      <slot />
    </div>
  </dialog>
</template>
