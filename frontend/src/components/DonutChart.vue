<script setup lang="ts">
import { computed } from 'vue'

export interface DonutSegment {
  label: string
  value: number
  percent: number
  color: string
}

const props = defineProps<{
  centerValue: string
  centerSub?: string
  caption?: string
  captionDetail?: string
  segments: DonutSegment[]
}>()

const radius = 52
const circumference = 2 * Math.PI * radius

const arcs = computed(() => {
  const total = props.segments.reduce((sum, s) => sum + s.value, 0)
  let offset = 0
  return props.segments
    .filter((s) => s.value > 0)
    .map((segment) => {
      const fraction = total > 0 ? segment.value / total : 0
      const length = fraction * circumference
      const dashOffset = -offset
      offset += length
      return {
        ...segment,
        dasharray: `${length} ${circumference}`,
        dashoffset: dashOffset,
      }
    })
})
</script>

<template>
  <div class="donut-wrap">
    <div class="donut-visual">
      <div class="donut-svg-box">
        <svg viewBox="0 0 132 132" class="donut-svg" aria-hidden="true">
          <circle
            cx="66"
            cy="66"
            :r="radius"
            fill="none"
            stroke="#e8ece8"
            stroke-width="13"
          />
          <circle
            v-for="arc in arcs"
            :key="arc.label"
            cx="66"
            cy="66"
            :r="radius"
            fill="none"
            :stroke="arc.color"
            stroke-width="13"
            :stroke-dasharray="arc.dasharray"
            :stroke-dashoffset="arc.dashoffset"
            transform="rotate(-90 66 66)"
          />
        </svg>
        <div class="donut-center">
          <span class="donut-value">{{ centerValue }}</span>
          <span v-if="centerSub" class="donut-sub">{{ centerSub }}</span>
        </div>
      </div>
      <div v-if="caption || captionDetail" class="donut-caption">
        <span v-if="caption" class="donut-caption-title">{{ caption }}</span>
        <span v-if="captionDetail" class="donut-caption-detail">{{ captionDetail }}</span>
      </div>
    </div>

    <ul class="donut-legend">
      <li v-for="seg in segments" :key="seg.label" class="donut-legend-item">
        <span class="donut-dot" :style="{ backgroundColor: seg.color }" />
        <span class="donut-label">{{ seg.label }}</span>
        <span class="donut-pct">{{ seg.percent }}%</span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.donut-wrap {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
}

.donut-visual {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.donut-svg-box {
  position: relative;
  width: 128px;
  height: 128px;
}

.donut-svg {
  width: 100%;
  height: 100%;
  display: block;
}

.donut-center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.donut-value {
  font-size: 1.55rem;
  font-weight: 800;
  line-height: 1.1;
  letter-spacing: -0.02em;
  color: var(--hf-text);
}

.donut-sub {
  font-size: 0.72rem;
  color: var(--hf-text-muted);
  font-weight: 600;
  margin-top: 2px;
}

.donut-caption {
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.donut-caption-title {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--hf-text);
}

.donut-caption-detail {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--hf-green-dark);
}

.donut-legend {
  list-style: none;
  padding: 0;
  margin: 0;
  flex: 1;
  min-width: 145px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.donut-legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.84rem;
}

.donut-dot {
  width: 11px;
  height: 11px;
  border-radius: 50%;
  flex-shrink: 0;
  border: 1.5px solid var(--hf-border-strong);
}

.donut-label {
  color: var(--hf-text);
  font-weight: 500;
  flex: 1;
}

.donut-pct {
  font-weight: 700;
  color: var(--hf-text);
  font-variant-numeric: tabular-nums;
}
</style>
