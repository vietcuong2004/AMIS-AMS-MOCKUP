<script>
import { formatAxisTick, unitUsageData, usageSeries } from '../overview-data.js'

export default {
  name: 'StackedUnitChart',
  data() {
    const width = 1140
    const height = 286
    const padTop = 16
    const padRight = 16
    const padBottom = 102
    const padLeft = 44
    const plotW = width - padLeft - padRight
    const plotH = height - padTop - padBottom
    return {
      hovered: null,
      hidden: {},
      width,
      height,
      padTop,
      padRight,
      padBottom,
      padLeft,
      plotW,
      plotH,
      maxValue: 800,
      ticks: [0, 200, 400, 600, 800],
      slotW: plotW / unitUsageData.length,
      barW: 14,
      unitUsageData,
      usageSeries,
    }
  },
  computed: {
    visibleSeries() {
      return this.usageSeries.filter(series => !this.hidden[series.key])
    },
    activeDatum() {
      return this.hovered !== null ? this.unitUsageData[this.hovered] : null
    },
    activeTotal() {
      return this.activeDatum ? this.totalOf(this.activeDatum) : 0
    },
    activeX() {
      return this.hovered !== null
        ? ((this.padLeft + this.slotW * this.hovered + this.slotW / 2) / this.width) * 100
        : 0
    },
    activeY() {
      return this.hovered !== null
        ? ((this.padTop + this.plotH * (1 - Math.min(this.activeTotal, this.maxValue) / this.maxValue)) / this.height) * 100
        : 0
    },
  },
  methods: {
    formatAxisTick,
    totalOf(datum) {
      return this.visibleSeries.reduce((sum, series) => sum + datum[series.key], 0)
    },
    segmentsFor(datum, index) {
      const cx = this.padLeft + this.slotW * index + this.slotW / 2
      const x = cx - this.barW / 2
      let currentY = this.padTop + this.plotH
      const raw = this.visibleSeries
        .filter(series => datum[series.key] > 0)
        .map(series => {
          const segH = Math.max(2, (datum[series.key] / this.maxValue) * this.plotH)
          currentY -= segH
          return { key: series.key, color: series.color, y: currentY, h: segH }
        })
      return raw.map((seg, segIdx) => {
        const isTop = segIdx === raw.length - 1
        const drawH = Math.max(1.5, seg.h - (segIdx > 0 ? 1 : 0))
        const drawY = seg.y
        const r = isTop ? Math.min(2.5, drawH / 2) : 0
        const d = isTop
          ? `M${x},${drawY + drawH}V${drawY + r}Q${x},${drawY} ${x + r},${drawY}H${x + this.barW - r}Q${x + this.barW},${drawY} ${x + this.barW},${drawY + r}V${drawY + drawH}Z`
          : `M${x},${drawY}H${x + this.barW}V${drawY + drawH}H${x}Z`
        return { key: seg.key, color: seg.color, d }
      })
    },
    toggleSeries(key) {
      this.hidden = { ...this.hidden, [key]: !this.hidden[key] }
    },
  },
}
</script>

<template>
  <div class="stacked-chart-wrap">
    <div class="chart-stage" @mouseleave="hovered = null">
      <svg
        class="chart-svg"
        :viewBox="`0 0 ${width} ${height}`"
        role="img"
        aria-label="Biểu đồ tổng hợp tình hình sử dụng tài sản theo đơn vị quản lý"
      >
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

        <g v-for="(datum, index) in unitUsageData" :key="datum.name" class="stacked-col" @mouseenter="hovered = index">
          <rect :x="padLeft + slotW * index" :y="padTop" :width="slotW" :height="plotH" fill="transparent" />
          <rect
            v-if="segmentsFor(datum, index).length === 0"
            :x="padLeft + slotW * index + slotW / 2 - barW / 2"
            :y="padTop + plotH - 1.5"
            :width="barW"
            height="1.5"
            fill="#d0d5dd"
          />
          <path
            v-for="seg in segmentsFor(datum, index)"
            :key="seg.key"
            :d="seg.d"
            :fill="seg.color"
            :opacity="hovered === null || hovered === index ? 1 : 0.65"
          />
          <text
            class="chart-axis-text stacked-x-label data-annotation"
            :transform="`translate(${padLeft + slotW * index + slotW / 2 + 2}, ${padTop + plotH + 10}) rotate(-42)`"
            text-anchor="end"
          >
            <title>{{ datum.fullName }}</title>
            {{ datum.name }}
          </text>
        </g>
      </svg>

      <div
        v-if="activeDatum"
        class="chart-tooltip data-annotation"
        :style="{ left: `${Math.min(86, Math.max(14, activeX))}%`, top: `${activeY}%` }"
      >
        <strong>{{ activeDatum.fullName }}</strong>
        <div class="stacked-tooltip-list">
          <div v-for="series in visibleSeries" :key="series.key" class="stacked-tooltip-row">
            <i :style="{ background: series.color }" />
            <span>{{ series.label }}:</span>
            <b>{{ formatAxisTick(activeDatum[series.key]) }}</b>
          </div>
        </div>
      </div>
    </div>

    <div class="chart-legend" role="group" aria-label="Chú thích trạng thái tài sản">
      <button
        v-for="series in usageSeries"
        :key="series.key"
        type="button"
        :class="'legend-item' + (hidden[series.key] ? ' muted' : '')"
        :aria-pressed="!hidden[series.key]"
        @click="toggleSeries(series.key)"
      >
        <i :style="{ background: series.color }" />
        <span class="data-annotation">{{ series.label }}</span>
      </button>
    </div>
  </div>
</template>
