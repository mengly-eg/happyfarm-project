import { beforeEach, describe, expect, it } from 'vitest'
import { createMemoryHistory } from 'vue-router'
import { createPinia, setActivePinia } from 'pinia'
import { makeRouter } from '../router'
import { useSessionStore } from '../stores/session'

beforeEach(() => {
  setActivePinia(createPinia())
})

describe('router', () => {
  it('matches batch and product detail routes with numeric ids', async () => {
    const router = makeRouter(createMemoryHistory())
    await router.push('/batches/3')
    expect(router.currentRoute.value.name).toBe('batch-detail')
    expect(router.currentRoute.value.params.id).toBe('3')

    await router.push('/equipment/2')
    expect(router.currentRoute.value.name).toBe('product-detail')
    expect(router.currentRoute.value.params.id).toBe('2')
  })

  it('routes unknown or non-numeric detail paths to not-found', async () => {
    const router = makeRouter(createMemoryHistory())
    await router.push('/unknown/page')
    expect(router.currentRoute.value.name).toBe('not-found')

    await router.push('/batches/abc')
    expect(router.currentRoute.value.name).toBe('not-found')
  })

  it('guards farmer-only and seller-only create routes', async () => {
    const router = makeRouter(createMemoryHistory())
    const session = useSessionStore()

    // Default role is farmer: allowed on /batches/new, denied on /equipment/new
    await router.push('/batches/new')
    expect(router.currentRoute.value.name).toBe('batch-new')

    await router.push('/equipment/new')
    expect(router.currentRoute.value.name).toBe('batch-list')
    expect(router.currentRoute.value.query.denied).toBe('1')

    // Switch to seller: allowed on /equipment/new, denied on /batches/new
    session.setRole('seller')
    await router.push('/equipment/new')
    expect(router.currentRoute.value.name).toBe('product-new')

    await router.push('/batches/new')
    expect(router.currentRoute.value.name).toBe('batch-list')
    expect(router.currentRoute.value.query.denied).toBe('1')
  })
})
