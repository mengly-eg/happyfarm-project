import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useBatchesStore } from '../stores/batches'
import { useProductsStore } from '../stores/products'
import { produceBatches, qualityChecks } from '../data/produce'
import { products } from '../data/products'
import { sellerUser, sellerUser2 } from '../data/users'

function mockJsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

beforeEach(() => {
  setActivePinia(createPinia())
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('batches store', () => {
  it('fetchAll transitions loading -> success and stores batches and checks', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input)
      if (url.includes('/produceBatches')) return mockJsonResponse(produceBatches)
      if (url.includes('/qualityChecks')) return mockJsonResponse(qualityChecks)
      return mockJsonResponse({}, 404)
    })

    const store = useBatchesStore()
    expect(store.status).toBe('idle')
    const p = store.fetchAll()
    expect(store.status).toBe('loading')
    await p
    expect(store.status).toBe('success')
    expect(store.activeBatches).toHaveLength(5)
    expect(store.byId(2)?.name).toBe('Cherry Tomatoes')
  })

  it('fetchAll transitions to error when the API fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(mockJsonResponse({}, 500))
    const store = useBatchesStore()
    await store.fetchAll()
    expect(store.status).toBe('error')
    expect(store.error).toContain('500')
  })

  it('createBatch posts to /produceBatches and prepends the created batch', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (_input, init) => {
      const body = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>
      return mockJsonResponse({ id: 99, ...body }, 201)
    })

    const store = useBatchesStore()
    const created = await store.createBatch(
      {
        name: 'Mango Harvest',
        quantity: 40,
        unit: 'kg',
        harvestDate: '2026-10-20',
        expectedShelfLifeDays: 10,
        storageLocation: 'Shed B',
      },
      1,
    )

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(created.id).toBe(99)
    expect(store.batches[0]?.name).toBe('Mango Harvest')
  })
})

describe('products store', () => {
  it('fetchAll loads active products and sellers', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input)
      if (url.includes('/products')) return mockJsonResponse(products)
      if (url.includes('/users')) return mockJsonResponse([sellerUser, sellerUser2])
      return mockJsonResponse({}, 404)
    })

    const store = useProductsStore()
    await store.fetchAll()
    expect(store.status).toBe('success')
    expect(store.activeProducts).toHaveLength(7)
    expect(store.sellerById(2)?.name).toBe('Dara Agri Tools')
  })
})
