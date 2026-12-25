<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import QualityCheckForm from '../components/QualityCheckForm.vue'
import QualityCheckHistory from '../components/QualityCheckHistory.vue'
import StatusMessage from '../components/StatusMessage.vue'
import { useBatchesStore } from '../stores/batches'
import { useSessionStore } from '../stores/session'
import type { QualityCheckInput } from '../types'
import { formatDate } from '../utils/formatDate'

const props = defineProps<{ id: string }>()
const router = useRouter()
const store = useBatchesStore()
const session = useSessionStore()
const { isFarmer } = storeToRefs(session)

const batchId = computed(() => Number(props.id))
const batch = computed(() => store.byId(batchId.value))
const batchChecks = computed(() => store.checksForBatch(batchId.value))
const condition = computed(() => (batch.value ? store.conditionOf(batch.value) : ('Fresh' as const)))

const loadError = ref<string | null>(null)
const loading = ref(false)
const submitError = ref<string | null>(null)
const pending = ref(false)

async function load() {
  loading.value = true
  loadError.value = null
  try {
    await store.fetchOne(batchId.value)
  } catch (err) {
    loadError.value = err instanceof Error ? err.message : 'Could not load this batch.'
  } finally {
    loading.value = false
  }
}

watch(batchId, load, { immediate: true })

const conditionClass = computed(() => ({
  'hf-badge--fresh': condition.value === 'Fresh',
  'hf-badge--warn': condition.value === 'Near Spoilage',
  'hf-badge--danger': condition.value === 'Spoiled / Needs Attention',
}))

async function onAddCheck(input: QualityCheckInput) {
  if (!batch.value) return
  pending.value = true
  submitError.value = null
  try {
    await store.addQualityCheck(batch.value.id, input)
  } catch (err) {
    submitError.value = err instanceof Error ? err.message : 'Could not save quality check.'
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <div class="hf-page hf-page--narrow">
    <button type="button" class="hf-back" @click="router.push({ name: 'batch-list' })">
      <AppIcon name="arrow-left" :size="16" />
      <span>Back to Home</span>
    </button>

    <StatusMessage v-if="loadError" kind="error" :message="loadError" @retry="load" />
    <StatusMessage v-else-if="loading && !batch" kind="loading" />
    <div v-else-if="!batch" class="hf-empty">
      <p>Batch not found.</p>
    </div>

    <template v-else>
      <header class="hf-hero">
        <div class="hf-hero-left">
          <div class="hf-hero-icon" aria-hidden="true">
            <AppIcon name="leaf" :size="24" />
          </div>
          <div>
            <h1 class="hf-hero-title">{{ batch.name }}</h1>
            <p class="hf-hero-subtitle">
              Harvested on {{ formatDate(batch.harvestDate) }} · {{ batch.storageLocation ?? 'No storage specified' }}
            </p>
          </div>
        </div>
        <span class="hf-badge condition-pill" :class="conditionClass">{{ condition }}</span>
      </header>

      <section class="stats-grid">
        <div class="stat-box">
          <span class="stat-label">Quantity</span>
          <span class="stat-val">{{ batch.quantity }} {{ batch.unit }}</span>
        </div>
        <div class="stat-box">
          <span class="stat-label">Expected Shelf Life</span>
          <span class="stat-val">{{ batch.expectedShelfLifeDays }} days</span>
        </div>
        <div class="stat-box">
          <span class="stat-label">Created</span>
          <span class="stat-val">{{ formatDate(batch.createdAt) }}</span>
        </div>
        <div class="stat-box">
          <span class="stat-label">Status</span>
          <span class="stat-val">{{ batch.isArchived ? 'Archived' : 'Active' }}</span>
        </div>
      </section>

      <div class="detail-split" :class="{ 'detail-split--single': !isFarmer }">
        <div v-if="isFarmer" class="form-col">
          <p v-if="submitError" class="hf-notice" role="alert">{{ submitError }}</p>
          <QualityCheckForm :pending="pending" @submit="onAddCheck" />
        </div>

        <QualityCheckHistory :checks="batchChecks" />
      </div>
    </template>
  </div>
</template>

<style scoped>
.condition-pill {
  font-size: 0.82rem;
  padding: 6px 14px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 20px;
}

.stat-box {
  background: var(--hf-surface);
  border: 1.5px solid var(--hf-border-strong);
  border-radius: var(--hf-radius-md);
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-label {
  font-size: 0.76rem;
  color: var(--hf-text-secondary);
  font-weight: 600;
}

.stat-val {
  font-size: 1.05rem;
  font-weight: 800;
  color: var(--hf-text);
  font-variant-numeric: tabular-nums;
}

.detail-split {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}

.detail-split--single {
  grid-template-columns: 1fr;
}

@media (max-width: 780px) {
  .stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .detail-split {
    grid-template-columns: 1fr;
  }
}
</style>
