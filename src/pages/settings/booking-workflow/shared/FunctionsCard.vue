<script>
import { Settings } from 'lucide-vue-next'
import { primaryAction } from './workflow-actions.js'

export default {
  name: 'FunctionsCard',
  components: {
    Settings,
  },
  props: {
    actions: {
      type: Array,
      required: true,
    },
    preferences: {
      type: Object,
      required: true,
    },
    active: {
      type: String,
      required: true,
    },
    expanded: {
      type: Boolean,
      required: true,
    },
  },
  emits: ['settings', 'action'],
  methods: {
    primaryAction,
  },
}
</script>

<template>
  <section class="wf-pane wf-functions" aria-label="Chức năng tại bước">
    <div class="wf-pane-head">
      <h3>Chức năng tại bước</h3>
      <button
        type="button"
        class="icon-button"
        aria-label="Thiết lập chức năng tại bước"
        :aria-expanded="expanded"
        @click="$emit('settings')"
      >
        <Settings :size="17" />
      </button>
    </div>
    <p>Tại bước này, bạn có thể thực hiện các thao tác.</p>
    <div class="wf-function-buttons">
      <button
        v-for="action in actions"
        :key="action.id"
        type="button"
        :class="'button' + (primaryAction(action) ? ' primary' : '')"
        :aria-pressed="active === action.id"
        @click="$emit('action', action.id)"
      >
        {{ preferences[action.id]?.label ?? action.label }}
      </button>
    </div>
  </section>
</template>
