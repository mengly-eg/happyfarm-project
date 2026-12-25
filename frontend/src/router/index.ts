import { createRouter, createWebHistory, type RouterHistory } from 'vue-router'
import { useSessionStore } from '../stores/session'
import type { Role } from '../types'
import BatchListView from '../views/BatchListView.vue'

declare module 'vue-router' {
  interface RouteMeta {
    role?: Role
  }
}

export const routes = [
  {
    path: '/',
    name: 'batch-list',
    component: BatchListView,
  },
  {
    path: '/batches/new',
    name: 'batch-new',
    component: () => import('../views/NewBatchView.vue'),
    meta: { role: 'farmer' as Role },
  },
  {
    path: '/batches/:id(\\d+)',
    name: 'batch-detail',
    component: () => import('../views/BatchDetailView.vue'),
    props: true,
  },
  {
    path: '/equipment',
    name: 'equipment',
    component: () => import('../views/EquipmentListView.vue'),
  },
  {
    path: '/equipment/new',
    name: 'product-new',
    component: () => import('../views/NewProductView.vue'),
    meta: { role: 'seller' as Role },
  },
  {
    path: '/equipment/:id(\\d+)',
    name: 'product-detail',
    component: () => import('../views/ProductDetailView.vue'),
    props: true,
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('../views/NotFoundView.vue'),
  },
]

export function makeRouter(history: RouterHistory = createWebHistory(import.meta.env.BASE_URL)) {
  const router = createRouter({ history, routes })

  router.beforeEach((to) => {
    if (to.meta.role) {
      const session = useSessionStore()
      if (session.role !== to.meta.role) {
        return { name: 'batch-list', query: { denied: '1' } }
      }
    }
  })

  return router
}

export default makeRouter()
