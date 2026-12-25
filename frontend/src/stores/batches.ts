import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { batchesApi } from '../api/batches'
import { qualityChecksApi } from '../api/qualityChecks'
import type { BatchCondition, BatchInput, ProduceBatch, QualityCheck, QualityCheckInput } from '../types'
import { computeCondition, latestCheck } from '../utils/condition'

export type Status = 'idle' | 'loading' | 'error' | 'success'

export const useBatchesStore = defineStore('batches', () => {
  const batches = ref<ProduceBatch[]>([])
  const checks = ref<QualityCheck[]>([])
  const status = ref<Status>('idle')
  const error = ref<string | null>(null)

  const activeBatches = computed(() => batches.value.filter((b) => !b.isArchived))

  const byId = computed(
    () =>
      (id: number): ProduceBatch | undefined =>
        batches.value.find((b) => b.id === id),
  )

  const checksForBatch = computed(
    () =>
      (batchId: number): QualityCheck[] =>
        checks.value
          .filter((c) => c.batchId === batchId)
          .sort(
            (a, b) =>
              new Date(b.inspectionDate).getTime() - new Date(a.inspectionDate).getTime() ||
              b.id - a.id,
          ),
  )

  function conditionOf(batch: ProduceBatch): BatchCondition {
    const latest = latestCheck(batch.id, checks.value)
    return computeCondition(batch, latest)
  }

  async function fetchAll() {
    status.value = 'loading'
    error.value = null
    try {
      const [loadedBatches, loadedChecks] = await Promise.all([
        batchesApi.list(),
        qualityChecksApi.list(),
      ])
      batches.value = loadedBatches
      checks.value = loadedChecks
      status.value = 'success'
    } catch (err) {
      status.value = 'error'
      error.value = err instanceof Error ? err.message : String(err)
    }
  }

  async function fetchOne(id: number): Promise<ProduceBatch> {
    const cached = byId.value(id)
    if (cached) {
      const batchChecks = await qualityChecksApi.listByBatch(id)
      mergeChecks(id, batchChecks)
      return cached
    }
    const [batch, batchChecks] = await Promise.all([
      batchesApi.get(id),
      qualityChecksApi.listByBatch(id),
    ])
    batches.value.push(batch)
    mergeChecks(id, batchChecks)
    return batch
  }

  function mergeChecks(batchId: number, batchChecks: QualityCheck[]) {
    checks.value = [...checks.value.filter((c) => c.batchId !== batchId), ...batchChecks]
  }

  async function createBatch(input: BatchInput, farmerId: number): Promise<ProduceBatch> {
    const created = await batchesApi.create(input, farmerId)
    batches.value.unshift(created)
    return created
  }

  async function addQualityCheck(
    batchId: number,
    input: QualityCheckInput,
  ): Promise<QualityCheck> {
    const created = await qualityChecksApi.create(batchId, input)
    checks.value.unshift(created)
    return created
  }

  async function archiveBatch(id: number): Promise<void> {
    const updated = await batchesApi.archive(id, true)
    const idx = batches.value.findIndex((b) => b.id === id)
    if (idx !== -1) batches.value[idx] = updated
  }

  return {
    batches,
    checks,
    status,
    error,
    activeBatches,
    byId,
    checksForBatch,
    conditionOf,
    fetchAll,
    fetchOne,
    createBatch,
    addQualityCheck,
    archiveBatch,
  }
})
