<script setup lang="ts">
import type { ProduceBatch, BatchCondition } from '../types'
import { formatDate } from '../utils/formatDate'
import AppIcon from './AppIcon.vue'

defineProps<{
  batch: ProduceBatch
  condition: BatchCondition
}>()
defineEmits<{ (e: 'view', id: number): void }>()

const conditionClass: Record<BatchCondition, string> = {
  Fresh: 'hf-badge--fresh',
  'Near Spoilage': 'hf-badge--warn',
  'Spoiled / Needs Attention': 'hf-badge--danger',
}
</script>

<template>
  <article
    class="batch-card"
    :class="{ 'batch-card--danger': condition === 'Spoiled / Needs Attention' }"
  >
    <header class="card-head">
      <div class="title-wrap">
        <span class="batch-icon">
          <AppIcon name="leaf" :size="16" />
        </span>
        <h2>{{ batch.name }}</h2>
      </div>
      <span class="hf-badge" :class="conditionClass[condition]">{{ condition }}</span>
    </header>

    <ul class="details">
      <li><span>Quantity</span><strong>{{ batch.quantity }} {{ batch.unit }}</strong></li>
      <li><span>Harvested</span><strong>{{ formatDate(batch.harvestDate) }}</strong></li>
      <li><span>Shelf life</span><strong>{{ batch.expectedShelfLifeDays }} days</strong></li>
      <li v-if="batch.storageLocation"><span>Storage</span><strong>{{ batch.storageLocation }}</strong></li>
    </ul>

    <button type="button" class="hf-btn hf-btn--secondary hf-btn--full" @click="$emit('view', batch.id)">
      View Details →
    </button>
  </article>
</template>

<style scoped>
.batch-card {
  background: var(--hf-surface);
  border: 1.5px solid var(--hf-border);
  border-radius: var(--hf-radius-lg);
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.batch-card--danger {
  border-color: var(--hf-red-border);
}

.card-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;
}

.title-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
}

.batch-icon {
  width: 30px;
  height: 30px;
  border-radius: var(--hf-radius-sm);
  border: 1.5px solid var(--hf-border-strong);
  background: var(--hf-surface-muted);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

h2 {
  font-size: 0.95rem;
  font-weight: 700;
}

.details {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 0.84rem;
}

.details li {
  display: flex;
  justify-content: space-between;
  padding-bottom: 5px;
  border-bottom: 1px dashed var(--hf-border-dashed);
}

.details li:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.details span {
  color: var(--hf-text-secondary);
}
</style>
