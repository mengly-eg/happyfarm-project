import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { productsApi } from '../api/products'
import { usersApi } from '../api/users'
import type { Product, ProductInput, User } from '../types'
import type { Status } from './batches'

export const useProductsStore = defineStore('products', () => {
  const products = ref<Product[]>([])
  const sellers = ref<User[]>([])
  const status = ref<Status>('idle')
  const error = ref<string | null>(null)

  const activeProducts = computed(() => products.value.filter((p) => p.isActive))

  const byId = computed(
    () =>
      (id: number): Product | undefined =>
        products.value.find((p) => p.id === id),
  )

  const sellerById = computed(
    () =>
      (sellerId: number): User | undefined =>
        sellers.value.find((u) => u.id === sellerId),
  )

  async function fetchAll() {
    status.value = 'loading'
    error.value = null
    try {
      const [loadedProducts, loadedUsers] = await Promise.all([
        productsApi.list(),
        usersApi.list(),
      ])
      products.value = loadedProducts
      sellers.value = loadedUsers.filter((u) => u.role === 'seller')
      status.value = 'success'
    } catch (err) {
      status.value = 'error'
      error.value = err instanceof Error ? err.message : String(err)
    }
  }

  async function fetchOne(id: number): Promise<Product> {
    const cached = byId.value(id)
    if (cached) {
      if (!sellerById.value(cached.sellerId)) {
        const seller = await usersApi.get(cached.sellerId)
        sellers.value.push(seller)
      }
      return cached
    }
    const product = await productsApi.get(id)
    products.value.push(product)
    if (!sellerById.value(product.sellerId)) {
      const seller = await usersApi.get(product.sellerId)
      sellers.value.push(seller)
    }
    return product
  }

  async function createProduct(input: ProductInput, sellerId: number): Promise<Product> {
    const created = await productsApi.create(input, sellerId)
    products.value.unshift(created)
    return created
  }

  return {
    products,
    sellers,
    status,
    error,
    activeProducts,
    byId,
    sellerById,
    fetchAll,
    fetchOne,
    createProduct,
  }
})
