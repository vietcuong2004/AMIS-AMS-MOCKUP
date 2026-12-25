<template>
  <svg v-if="lang === 'vi'" viewBox="0 0 24 16" class="flag-svg" aria-hidden="true">
    <rect width="24" height="16" fill="#da251d" />
    <polygon points="12,3 13.3,7 17.5,7 14.1,9.4 15.4,13.4 12,11 8.6,13.4 9.9,9.4 6.5,7 10.7,7" fill="#ffff00" />
  </svg>
  <svg v-else-if="lang === 'en'" viewBox="0 0 24 16" class="flag-svg" aria-hidden="true">
    <rect width="24" height="16" fill="#012169" />
    <path d="M0 0L24 16M24 0L0 16" stroke="#fff" stroke-width="3.2" />
    <path d="M0 0L24 16M24 0L0 16" stroke="#c8102e" stroke-width="1.6" />
    <path d="M12 0V16M0 8H24" stroke="#fff" stroke-width="5" />
    <path d="M12 0V16M0 8H24" stroke="#c8102e" stroke-width="3" />
  </svg>
  <Languages v-else :size="17" />
</template>

<script>
import { Languages } from 'lucide-vue-next'

export default {
  name: 'FlagIcon',
  components: {
    Languages,
  },
  props: {
    lang: {
      type: String,
      required: true,
    },
  },
}
</script>
