import { request } from './http'
import type { Product, ProductInput } from '../types'

export const productsApi = {
  list: () => request<Product[]>('/products?_sort=createdAt&_order=desc'),
  get: (id: number) => request<Product>(`/products/${id}`),
  create: (input: ProductInput, sellerId: number) => {
    const today = new Date().toISOString().slice(0, 10)
    return request<Product>('/products', {
      method: 'POST',
      body: JSON.stringify({
        ...input,
        sellerId,
        isActive: true,
        createdAt: today,
      }),
    })
  },
}
