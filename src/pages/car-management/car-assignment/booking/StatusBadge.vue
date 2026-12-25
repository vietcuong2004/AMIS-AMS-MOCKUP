<script>
import { statuses } from './model.js'

export default {
  name: 'StatusBadge',
  props: {
    status: {
      type: String,
      required: true,
    },
    label: {
      type: String,
      default: undefined,
    },
  },
  data() {
    return {
      statuses,
    }
  },
}
</script>

<template>
  <span :class="'status ' + status"><i />{{ label ?? statuses[status] }}</span>
</template>
