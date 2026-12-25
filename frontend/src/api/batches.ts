import { request } from './http'
import type { BatchInput, ProduceBatch } from '../types'

export const batchesApi = {
  list: () => request<ProduceBatch[]>('/produceBatches?_sort=createdAt&_order=desc'),
  get: (id: number) => request<ProduceBatch>(`/produceBatches/${id}`),
  create: (input: BatchInput, farmerId: number) => {
    const today = new Date().toISOString().slice(0, 10)
    return request<ProduceBatch>('/produceBatches', {
      method: 'POST',
      body: JSON.stringify({
        ...input,
        storageLocation: input.storageLocation || undefined,
        farmerId,
        isArchived: false,
        createdAt: today,
      }),
    })
  },
  archive: (id: number, isArchived: boolean) =>
    request<ProduceBatch>(`/produceBatches/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isArchived }),
    }),
}
