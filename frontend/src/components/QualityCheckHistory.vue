<script setup lang="ts">
import type { QualityCheck } from '../types'
import { formatDate } from '../utils/formatDate'

defineProps<{ checks: QualityCheck[] }>()

function scoreClass(score: number): string {
  if (score >= 7) return 'hf-badge--good'
  if (score >= 4) return 'hf-badge--warn'
  return 'hf-badge--danger'
}
</script>

<template>
  <section class="hf-card qc-history">
    <div class="hf-card-header">
      <h2 class="hf-card-title">Quality Check History</h2>
      <span class="hf-badge hf-badge--muted">{{ checks.length }} logged</span>
    </div>

    <p v-if="checks.length === 0" class="empty">No quality checks recorded yet.</p>

    <ul v-else class="qc-list">
      <li v-for="check in checks" :key="check.id" class="qc-item">
        <div class="qc-header">
          <span class="date">{{ formatDate(check.inspectionDate) }}</span>
          <span class="hf-badge" :class="scoreClass(check.qualityScore)">
            Score: {{ check.qualityScore }}/10
          </span>
        </div>
        <p class="condition">{{ check.condition }}</p>
        <p v-if="check.notes" class="notes">{{ check.notes }}</p>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.qc-history {
  border-color: var(--hf-border-strong);
}

.empty {
  color: var(--hf-text-secondary);
  font-size: 0.875rem;
}

.qc-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
}

.qc-item {
  padding: 12px 0;
  border-bottom: 1px dashed var(--hf-border-dashed);
}

.qc-item:first-child {
  padding-top: 0;
}

.qc-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.qc-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.date {
  font-size: 0.8rem;
  color: var(--hf-text-muted);
  font-variant-numeric: tabular-nums;
}

.condition {
  font-size: 0.9rem;
  font-weight: 700;
}

.notes {
  margin-top: 2px;
  font-size: 0.82rem;
  color: var(--hf-text-secondary);
}
</style>
