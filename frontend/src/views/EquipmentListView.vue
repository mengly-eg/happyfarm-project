<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { RouterLink, useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import ProductCard from '../components/ProductCard.vue'
import StatusMessage from '../components/StatusMessage.vue'
import { useProductsStore } from '../stores/products'
import { useSessionStore } from '../stores/session'
import type { ProductCategory } from '../types'

const CATEGORIES: (ProductCategory | 'All')[] = [
  'All',
  'Hand Tools',
  'Power Tools',
  'Irrigation',
  'Seeds & Fertilizers',
  'Pest Control',
  'Storage & Transport',
]

type StockFilter = 'all' | 'in' | 'low' | 'out'
type SortOption = 'newest' | 'price-asc' | 'price-desc'

const router = useRouter()
const store = useProductsStore()
const session = useSessionStore()

const { activeProducts, status, error } = storeToRefs(store)
const { isSeller } = storeToRefs(session)

const search = ref('')
const category = ref<ProductCategory | 'All'>('All')
const stockFilter = ref<StockFilter>('all')
const sortBy = ref<SortOption>('newest')
const pageSize = ref(8)
const currentPage = ref(1)

onMounted(() => {
  if (status.value !== 'success') {
    store.fetchAll()
  }
})

const filtered = computed(() => {
  const term = search.value.trim().toLowerCase()
  const list = activeProducts.value.filter((p) => {
    const matchesCat = category.value === 'All' || p.category === category.value
    const matchesTerm =
      !term ||
      p.name.toLowerCase().includes(term) ||
      p.description.toLowerCase().includes(term)
    const matchesStock =
      stockFilter.value === 'all' ||
      (stockFilter.value === 'in' && p.stock > 0) ||
      (stockFilter.value === 'low' && p.stock > 0 && p.stock <= 5) ||
      (stockFilter.value === 'out' && p.stock === 0)
    return matchesCat && matchesTerm && matchesStock
  })

  if (sortBy.value === 'price-asc') {
    return [...list].sort((a, b) => a.price - b.price)
  }
  if (sortBy.value === 'price-desc') {
    return [...list].sort((a, b) => b.price - a.price)
  }
  return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
})

watch([search, category, stockFilter, sortBy, pageSize], () => {
  currentPage.value = 1
})

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize.value)))

const paginated = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filtered.value.slice(start, start + pageSize.value)
})

const showingRange = computed(() => {
  if (filtered.value.length === 0) return '0 of 0'
  const start = (currentPage.value - 1) * pageSize.value + 1
  const end = Math.min(currentPage.value * pageSize.value, filtered.value.length)
  return `${start}–${end} of ${filtered.value.length}`
})

function viewProduct(id: number) {
  router.push({ name: 'product-detail', params: { id } })
}
</script>

<template>
  <div class="hf-page">
    <header class="hf-hero">
      <div class="hf-hero-left">
        <div class="hf-hero-icon" aria-hidden="true">
          <AppIcon name="wrench" :size="24" />
        </div>
        <div>
          <h1 class="hf-hero-title">Tool Catalog</h1>
          <p class="hf-hero-subtitle">Find the right tools for your farm.</p>
        </div>
      </div>

      <div class="hf-hero-right">
        <div v-if="!isSeller" class="hf-tip-banner">
          <AppIcon name="lightbulb" :size="16" />
          <span>Keep your produce fresh and your farm productive!</span>
        </div>
        <RouterLink v-else to="/equipment/new" class="hf-btn hf-btn--dark">
          <AppIcon name="plus" :size="16" />
          <span>New Listing</span>
        </RouterLink>
      </div>
    </header>

    <StatusMessage v-if="status === 'loading' || status === 'idle'" kind="loading" />
    <StatusMessage
      v-else-if="status === 'error'"
      kind="error"
      :message="error ?? undefined"
      @retry="store.fetchAll()"
    />
    <div v-else-if="activeProducts.length === 0" class="hf-empty">
      <p>No equipment listings available yet.</p>
      <RouterLink v-if="isSeller" to="/equipment/new" class="hf-btn hf-btn--primary">
        Add a listing
      </RouterLink>
    </div>

    <template v-else>
      <div class="filter-bar">
        <div class="search-wrap">
          <span class="search-icon" aria-hidden="true">
            <AppIcon name="search" :size="16" />
          </span>
          <input
            v-model="search"
            type="search"
            class="hf-input search-input"
            placeholder="Search for tools..."
            aria-label="Search equipment"
          />
        </div>

        <select v-model="category" class="filter-select" aria-label="Filter by category">
          <option v-for="cat in CATEGORIES" :key="cat" :value="cat">
            {{ cat === 'All' ? 'All Categories' : cat }}
          </option>
        </select>

        <select v-model="stockFilter" class="filter-select" aria-label="Filter by stock">
          <option value="all">All Stock</option>
          <option value="in">In Stock</option>
          <option value="low">Low Stock</option>
          <option value="out">Out of Stock</option>
        </select>

        <select v-model="sortBy" class="filter-select" aria-label="Sort tools">
          <option value="newest">Sort: Newest</option>
          <option value="price-asc">Price: Low–High</option>
          <option value="price-desc">Price: High–Low</option>
        </select>
      </div>

      <div v-if="paginated.length > 0" class="catalog-grid">
        <ProductCard
          v-for="product in paginated"
          :key="product.id"
          :product="product"
          :seller="store.sellerById(product.sellerId)"
          @view="viewProduct"
        />
      </div>
      <div v-else class="hf-empty">
        <p>No equipment matches your current filters.</p>
        <button
          type="button"
          class="hf-btn hf-btn--secondary"
          @click="
            search = '';
            category = 'All';
            stockFilter = 'all';
          "
        >
          Clear Filters
        </button>
      </div>

      <footer v-if="filtered.length > 0" class="pager-bar">
        <p class="pager-info">Showing {{ showingRange }} tools</p>

        <div class="pager-pill" role="navigation" aria-label="Pagination">
          <button
            type="button"
            class="pager-btn"
            :disabled="currentPage <= 1"
            aria-label="Previous page"
            @click="currentPage -= 1"
          >
            <AppIcon name="chevron-left" :size="14" />
          </button>
          <button
            v-for="page in totalPages"
            :key="page"
            type="button"
            class="pager-num"
            :class="{ 'is-active': page === currentPage }"
            :aria-current="page === currentPage ? 'page' : undefined"
            @click="currentPage = page"
          >
            {{ page }}
          </button>
          <button
            type="button"
            class="pager-btn"
            :disabled="currentPage >= totalPages"
            aria-label="Next page"
            @click="currentPage += 1"
          >
            <AppIcon name="chevron-right" :size="14" />
          </button>
        </div>

        <label class="per-page">
          <span>Items per page:</span>
          <select v-model.number="pageSize" class="per-page-select" aria-label="Items per page">
            <option :value="4">4</option>
            <option :value="8">8</option>
            <option :value="12">12</option>
          </select>
        </label>
      </footer>
    </template>
  </div>
</template>

<style scoped>
.filter-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}

.search-wrap {
  position: relative;
  flex: 1;
  min-width: 240px;
}

.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--hf-text-muted);
  pointer-events: none;
  display: grid;
}

.search-input {
  padding-left: 38px;
  border-color: var(--hf-border-strong);
  border-radius: var(--hf-radius-sm);
  height: 40px;
}

.filter-select {
  height: 40px;
  padding: 0 12px;
  border-radius: var(--hf-radius-sm);
  border: 1.5px solid var(--hf-border-strong);
  background: var(--hf-pill-bg);
  color: var(--hf-text);
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
}

.filter-select:hover {
  background: var(--hf-pill-bg-hover);
}

.catalog-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.pager-bar {
  margin-top: 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
}

.pager-info {
  font-size: 0.85rem;
  color: var(--hf-text-secondary);
  font-weight: 500;
}

.pager-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: var(--hf-radius-sm);
  border: 1.5px solid var(--hf-border-strong);
  background: var(--hf-surface);
}

.pager-btn {
  border: none;
  background: none;
  width: 26px;
  height: 26px;
  display: grid;
  place-items: center;
  cursor: pointer;
  color: var(--hf-text);
  border-radius: 50%;
}

.pager-btn:hover:not(:disabled) {
  background: var(--hf-surface-muted);
}

.pager-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.pager-num {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 1.5px solid transparent;
  background: transparent;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
}

.pager-num.is-active {
  background: var(--hf-pill-bg);
  border-color: var(--hf-border-strong);
}

.per-page {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: var(--hf-radius-sm);
  border: 1.5px solid var(--hf-border-strong);
  background: var(--hf-surface);
  font-size: 0.82rem;
  font-weight: 600;
}

.per-page-select {
  border: none;
  background: transparent;
  font-weight: 700;
  font-size: 0.82rem;
  cursor: pointer;
  outline: none;
}

@media (max-width: 1120px) {
  .catalog-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .catalog-grid {
    grid-template-columns: 1fr;
  }
}
</style>
