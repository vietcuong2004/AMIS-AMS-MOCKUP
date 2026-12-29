<script>
import { formatAxisTick } from '../overview-data.js'

export default {
  name: 'BarChart',
  props: {
    data: {
      type: Array,
      required: true,
    },
    maxValue: {
      type: Number,
      required: true,
    },
    ticks: {
      type: Array,
      required: true,
    },
    barWidth: {
      type: Number,
      required: true,
    },
    height: {
      type: Number,
      default: 246,
    },
    soft: {
      type: Boolean,
      default: false,
    },
    unit: {
      type: String,
      default: 'tài sản',
    },
    ariaLabel: {
      type: String,
      required: true,
    },
  },
  data() {
    return {
      hovered: null,
      width: 560,
      padTop: 14,
      padRight: 14,
      padBottom: 34,
      padLeft: 44,
    }
  },
  computed: {
    plotW() {
      return this.width - this.padLeft - this.padRight
    },
    plotH() {
      return this.height - this.padTop - this.padBottom
    },
    slotW() {
      return this.plotW / this.data.length
    },
    activeDatum() {
      return this.hovered !== null ? this.data[this.hovered] : null
    },
    activeX() {
      return this.hovered !== null
        ? ((this.padLeft + this.slotW * this.hovered + this.slotW / 2) / this.width) * 100
        : 0
    },
    activeY() {
      return this.hovered !== null
        ? ((this.padTop + this.plotH * (1 - this.data[this.hovered].value / this.maxValue)) / this.height) * 100
        : 0
    },
  },
  methods: {
    formatAxisTick,
    barPath(index, value) {
      const rawBarH = (value / this.maxValue) * this.plotH
      const barH = value === 0 ? 1.5 : Math.max(3, rawBarH)
      const clampedBarW = Math.min(this.barWidth, this.slotW - 10)
      const x = this.padLeft + this.slotW * index + (this.slotW - clampedBarW) / 2
      const y = this.padTop + this.plotH - barH
      const r = value === 0 ? 0.75 : Math.min(4, clampedBarW / 4, barH)
      return `M${x},${y + barH}V${y + r}Q${x},${y} ${x + r},${y}H${x + clampedBarW - r}Q${x + clampedBarW},${y} ${x + clampedBarW},${y + r}V${y + barH}Z`
    },
  },
}
</script>

<template>
  <div class="chart-stage" @mouseleave="hovered = null">
    <svg class="chart-svg" :viewBox="`0 0 ${width} ${height}`" role="img" :aria-label="ariaLabel">
      <g v-for="tick in ticks" :key="tick">
        <line
          class="chart-gridline"
          :x1="padLeft"
          :x2="width - padRight"
          :y1="padTop + plotH * (1 - tick / maxValue)"
          :y2="padTop + plotH * (1 - tick / maxValue)"
        />
        <text
          class="chart-axis-text data-annotation"
          :x="padLeft - 8"
          :y="padTop + plotH * (1 - tick / maxValue) + 4"
          text-anchor="end"
        >
          {{ formatAxisTick(tick) }}
        </text>
      </g>
      <g v-for="(item, index) in data" :key="item.label" @mouseenter="hovered = index">
        <path
          :d="barPath(index, item.value)"
          :class="'chart-bar' + (soft ? ' soft' : '') + (hovered === index ? ' hovered' : '')"
        />
        <text
          class="chart-axis-text data-annotation"
          :x="padLeft + slotW * index + slotW / 2"
          :y="height - 10"
          text-anchor="middle"
        >
          <title>{{ item.label }}</title>
          {{ item.shortLabel }}
        </text>
      </g>
    </svg>
    <div
      v-if="activeDatum"
      class="chart-tooltip data-annotation"
      :style="{ left: `${Math.min(86, Math.max(14, activeX))}%`, top: `${activeY}%` }"
    >
      <strong>{{ activeDatum.label }}</strong>
      <div class="chart-tooltip-val">
        <i class="chart-tooltip-dot" />
        <span>Số lượng:</span>
        <b>{{ formatAxisTick(activeDatum.value) }} {{ unit }}</b>
      </div>
    </div>
  </div>
</template>
