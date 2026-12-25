<script>
import { mapGetters } from 'vuex'
import { CircleMinus, CirclePlus, LocateFixed, Percent, Repeat2 } from 'lucide-vue-next'
import { getAuditCopy } from '../audit-copy.js'
import { auditDifferences } from '../audit-differences.js'

function groupProgress(assets, results, groupKey, completed) {
  const groups = new Map()
  for (const asset of assets) {
    const name = asset[groupKey]
    groups.set(name, (groups.get(name) ?? true) && (completed || !!results[asset.id]?.checked))
  }
  return { done: [...groups.values()].filter(Boolean).length, total: groups.size }
}

export default {
  name: 'AuditProgress',
  components: {
    CircleMinus,
    CirclePlus,
    LocateFixed,
    Percent,
    Repeat2,
  },
  props: {
    assets: {
      type: Array,
      required: true,
    },
    results: {
      type: Object,
      required: true,
    },
    completed: {
      type: Boolean,
      required: true,
    },
  },
  computed: {
    ...mapGetters('app', ['isEnglish']),
    t() {
      return getAuditCopy(this.isEnglish)
    },
    counts() {
      return auditDifferences(this.assets, this.results, this.completed)
    },
    totalQuantity() {
      return this.assets.reduce((sum, asset) => sum + asset.quantity, 0)
    },
    checkedQuantity() {
      return this.completed
        ? this.totalQuantity
        : this.assets.reduce((sum, asset) => sum + (this.results[asset.id]?.checked ? asset.quantity : 0), 0)
    },
    metrics() {
      return [
        { label: 'quantityDifference', count: this.completed ? this.counts.quantityDelta : this.counts.quantity, icon: 'CircleMinus', tone: 'red' },
        { label: 'assignmentChange', count: this.counts.assignment, icon: 'Repeat2', tone: 'amber' },
        { label: 'locationChange', count: this.counts.location, icon: 'LocateFixed', tone: 'green' },
        { label: 'conditionChange', count: this.counts.condition, icon: 'Percent', tone: 'gray' },
        { label: 'outsideAssets', count: 0, icon: 'CirclePlus', tone: 'blue' },
      ]
    },
    progress() {
      return [
        { label: 'totalQuantity', done: this.checkedQuantity, total: this.totalQuantity },
        { label: 'assetType', ...groupProgress(this.assets, this.results, 'assetType', this.completed) },
        { label: 'assetLocation', ...groupProgress(this.assets, this.results, 'location', this.completed) },
      ]
    },
  },
}
</script>

<template>
  <div class="audit-progress" :aria-label="t('countProgress')">
    <dl class="audit-progress-metrics">
      <div v-for="{ label, count, icon, tone } in metrics" :key="label" :data-tone="tone">
        <dt>{{ t(label) }} <component :is="icon" :size="16" aria-hidden="true" /></dt>
        <dd>{{ count }}</dd>
      </div>
    </dl>
    <dl class="audit-progress-ratios">
      <div v-for="{ label, done, total } in progress" :key="label">
        <dt>{{ t(label) }}</dt>
        <dd>
          <span>{{ done }}/{{ total }}</span>
          <span class="audit-progress-percent">{{ total ? Math.round((100 * done) / total) : 0 }}%</span>
        </dd>
      </div>
    </dl>
  </div>
</template>
