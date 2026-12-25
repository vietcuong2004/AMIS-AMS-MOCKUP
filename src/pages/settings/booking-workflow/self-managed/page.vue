<script>
import { mapState } from 'vuex'
import WorkflowSettingsEditor from '../shared/WorkflowSettingsEditor.vue'

export default {
  name: 'SelfManagedWorkflowPage',
  components: {
    WorkflowSettingsEditor,
  },
  computed: {
    ...mapState('car', ['vehicles', 'directory']),
  },
  mounted() {
    if (!this.vehicles.length) {
      this.$store.dispatch('car/fetchState')
    }
  },
  methods: {
    goBack() {
      this.$router.push({ name: 'workflow' })
    },
  },
}
</script>

<template>
  <WorkflowSettingsEditor
    process="selfManaged"
    :people="directory.people"
    :vehicles="vehicles"
    :requester="directory.requester"
    @close="goBack"
  />
</template>
