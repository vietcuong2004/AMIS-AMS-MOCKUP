<script>
import { formatDate } from './booking/model.js'

export default {
  name: 'TripPreview',
  props: {
    id: {
      type: String,
      required: true,
    },
    active: {
      type: Object,
      default: null,
    },
  },
  emits: ['enter', 'leave'],
  watch: {
    active: {
      immediate: true,
      handler(val) {
        window.removeEventListener('resize', this.place)
        if (val) {
          this.$nextTick(() => this.place())
          window.addEventListener('resize', this.place)
        }
      },
    },
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.place)
  },
  methods: {
    tripDate(value) {
      return (
        formatDate(value.slice(0, 10), {
          weekday: 'long',
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
        }) +
        ' ' +
        value.slice(11)
      )
    },
    initialOf(name) {
      return name ? name.trim().split(/\s+/).at(-1)?.[0] ?? '' : ''
    },
    place() {
      const node = this.$refs.panel
      const active = this.active
      if (!node || !active) return
      const bounds = active.anchor.getBoundingClientRect()
      const { offsetWidth: width, offsetHeight: height } = node
      const gap = 8
      const right = bounds.right + gap
      const left = bounds.left - width - gap
      const horizontal =
        right + width <= window.innerWidth - gap
          ? right
          : left >= gap
          ? left
          : Math.max(gap, Math.min(bounds.left, window.innerWidth - width - gap))
      const vertical =
        horizontal === right || horizontal === left
          ? (bounds.top + bounds.bottom - height) / 2
          : bounds.bottom + gap + height < window.innerHeight
          ? bounds.bottom + gap
          : bounds.top - height - gap
      node.style.left = horizontal + 'px'
      node.style.top = Math.max(gap, Math.min(vertical, window.innerHeight - height - gap)) + 'px'
    },
  },
}
</script>

<template>
  <Teleport to="body">
    <aside
      v-if="active"
      :id="id"
      ref="panel"
      role="tooltip"
      class="trip-preview"
      @pointerenter="$emit('enter')"
      @pointerleave="$emit('leave')"
    >
      <h3 class="ui-title-secondary">{{ active.booking.title }}</h3>
      <dl>
        <div><dt>Mã chuyến đi</dt><dd>{{ active.booking.id }}</dd></div>
        <div>
          <dt>Thời gian</dt>
          <dd class="preview-times">
            <time :dateTime="active.booking.start">{{ tripDate(active.booking.start) }}</time>
            <time :dateTime="active.booking.end">{{ tripDate(active.booking.end) }}</time>
          </dd>
        </div>
        <div>
          <dt>Xe</dt>
          <dd>{{ active.vehicle ? active.vehicle.name + ' - ' + active.vehicle.plate : '—' }}</dd>
        </div>
        <div>
          <dt>Tài xế</dt>
          <dd>
            <span class="preview-person">
              <span class="preview-avatar" aria-hidden="true">{{ initialOf(active.booking.driver) }}</span>
              <span>{{ active.booking.driver || '—' }}</span>
            </span>
          </dd>
        </div>
        <div>
          <dt>Người đặt xe</dt>
          <dd>
            <span class="preview-person">
              <span class="preview-avatar" aria-hidden="true">{{ initialOf(active.booking.requester) }}</span>
              <span>{{ active.booking.requester || '—' }}</span>
            </span>
          </dd>
        </div>
      </dl>
    </aside>
  </Teleport>
</template>
