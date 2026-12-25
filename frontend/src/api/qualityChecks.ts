import { request } from './http'
import type { QualityCheck, QualityCheckInput } from '../types'

export const qualityChecksApi = {
  list: () => request<QualityCheck[]>('/qualityChecks?_sort=inspectionDate&_order=desc'),
  listByBatch: (batchId: number) =>
    request<QualityCheck[]>(
      `/qualityChecks?batchId=${batchId}&_sort=inspectionDate&_order=desc`,
    ),
  create: (batchId: number, input: QualityCheckInput) =>
    request<QualityCheck>('/qualityChecks', {
      method: 'POST',
      body: JSON.stringify({
        ...input,
        notes: input.notes || undefined,
        batchId,
      }),
    }),
}
