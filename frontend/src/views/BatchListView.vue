<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import DonutChart, { type DonutSegment } from '../components/DonutChart.vue'
import StatusMessage from '../components/StatusMessage.vue'
import { useBatchesStore } from '../stores/batches'
import { useProductsStore } from '../stores/products'
import { useSessionStore } from '../stores/session'
import type { BatchCondition, Product } from '../types'
import { categoryIcon, formatCurrency } from '../utils/productIcon'
import { formatDate } from '../utils/formatDate'

const FARM_TIPS = [
  {
    icon: 'alert-triangle' as const,
    title: 'Keep an eye on near-spoilage batches!',
    body: 'Check your crops regularly to reduce waste and maintain consistent quality.',
  },
  {
    icon: 'calendar' as const,
    title: 'Log quality checks right after harvest',
    body: 'Early inspection scores give you a reliable baseline for tracking shelf life.',
  },
  {
    icon: 'box' as const,
    title: 'Group produce by storage location',
    body: 'Separate cold-room items from barn stock so moisture-sensitive crops last longer.',
  },
  {
    icon: 'wrench' as const,
    title: 'Keep tools clean between batches',
    body: 'Sanitizing crates and hand tools reduces bruising and cross-contamination.',
  },
]

const DONUT_COLORS = ['#18201a', '#5f6c63', '#a7b3aa', '#d6ddd7']

const route = useRoute()
const router = useRouter()
const batchesStore = useBatchesStore()
const productsStore = useProductsStore()
const session = useSessionStore()

const { activeBatches, checks, status: batchStatus, error: batchError } = storeToRefs(batchesStore)
const { activeProducts, status: productStatus, error: productError } = storeToRefs(productsStore)
const { isFarmer } = storeToRefs(session)

const showAllBatches = ref(false)
const activeTipIndex = ref(0)

const activeTip = computed(() => FARM_TIPS[activeTipIndex.value] ?? FARM_TIPS[0]!)

onMounted(() => {
  if (batchStatus.value !== 'success') {
    batchesStore.fetchAll()
  }
  if (productStatus.value !== 'success') {
    productsStore.fetchAll()
  }
})

// ─── Farmer KPIs & Table ───────────────────────────────────────────────────
const totalBatches = computed(() => activeBatches.value.length)
const freshCount = computed(
  () => activeBatches.value.filter((b) => batchesStore.conditionOf(b) === 'Fresh').length,
)
const nearCount = computed(
  () => activeBatches.value.filter((b) => batchesStore.conditionOf(b) === 'Near Spoilage').length,
)
const attentionCount = computed(
  () =>
    activeBatches.value.filter(
      (b) => batchesStore.conditionOf(b) === 'Spoiled / Needs Attention',
    ).length,
)

const displayedBatches = computed(() =>
  showAllBatches.value ? activeBatches.value : activeBatches.value.slice(0, 4),
)

const conditionBadgeClass = (condition: BatchCondition) => ({
  'hf-badge--fresh': condition === 'Fresh',
  'hf-badge--warn': condition === 'Near Spoilage',
  'hf-badge--danger': condition === 'Spoiled / Needs Attention',
})

const shortCondition = (condition: BatchCondition) =>
  condition === 'Spoiled / Needs Attention' ? 'Needs Attention' : condition

// ─── Quality Check Donut ───────────────────────────────────────────────────
const qcSummary = computed(() => {
  const list = checks.value
  const total = list.length
  const excellent = list.filter((c) => c.qualityScore >= 8).length
  const good = list.filter((c) => c.qualityScore >= 6 && c.qualityScore <= 7).length
  const poor = list.filter((c) => c.qualityScore <= 5).length
  const avg =
    total > 0 ? (list.reduce((sum, c) => sum + c.qualityScore, 0) / total).toFixed(1) : '—'

  const pct = (n: number) => (total > 0 ? Math.round((n / total) * 100) : 0)

  const segments: DonutSegment[] = [
    { label: 'Excellent (8–10)', value: excellent, percent: pct(excellent), color: '#18201a' },
    { label: 'Good (6–7)', value: good, percent: pct(good), color: '#6b776e' },
    { label: 'Poor (1–5)', value: poor, percent: pct(poor), color: '#c8d0c9' },
  ]
  return { total, avg, segments }
})

const previewProducts = computed(() => activeProducts.value.slice(0, 5))

// ─── Seller Dashboard Computations ─────────────────────────────────────────
const sellerStats = computed(() => {
  const list = activeProducts.value
  const totalListings = list.length
  const totalUnits = list.reduce((sum, p) => sum + p.stock, 0)
  const lowStockItems = list.filter((p) => p.stock <= 5).length
  const avgPrice =
    totalListings > 0
      ? list.reduce((sum, p) => sum + p.price, 0) / totalListings
      : 0
  return { totalListings, totalUnits, lowStockItems, avgPrice }
})

const sellerInventoryRows = computed(() => activeProducts.value.slice(0, 5))

const categoryStats = computed(() => {
  const counts = new Map<string, { listings: number; stock: number }>()
  for (const p of activeProducts.value) {
    const entry = counts.get(p.category) ?? { listings: 0, stock: 0 }
    entry.listings += 1
    entry.stock += p.stock
    counts.set(p.category, entry)
  }
  const sorted = [...counts.entries()].sort((a, b) => b[1].listings - a[1].listings)
  const maxStock = Math.max(1, ...sorted.map(([, v]) => v.stock))
  const total = Math.max(1, activeProducts.value.length)

  return sorted.map(([category, data], index) => ({
    category,
    shortLabel: category.split(' ')[0] ?? category,
    listings: data.listings,
    stock: data.stock,
    stockBarPct: Math.max(14, Math.round((data.stock / maxStock) * 100)),
    percent: Math.round((data.listings / total) * 100),
    color: DONUT_COLORS[index % DONUT_COLORS.length]!,
  }))
})

const topCategoryDonut = computed<DonutSegment[]>(() =>
  categoryStats.value.slice(0, 4).map((c) => ({
    label: c.category,
    value: c.listings,
    percent: c.percent,
    color: c.color,
  })),
)

const topCategoryPct = computed(() => `${topCategoryDonut.value[0]?.percent ?? 0}%`)

const recentActivity = computed(() => {
  const items: { title: string; detail: string; badge: string }[] = []
  for (const p of activeProducts.value.filter((x) => x.stock <= 5).slice(0, 2)) {
    items.push({
      title: p.stock === 0 ? 'Out of stock' : 'Low stock alert',
      detail: `${p.name} (${p.stock} left)`,
      badge: p.stock === 0 ? 'danger' : 'warn',
    })
  }
  const newest = [...activeProducts.value]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 3)
  for (const p of newest) {
    items.push({
      title: 'Tool listed',
      detail: `${p.name} · ${formatCurrency(p.price)}`,
      badge: 'neutral',
    })
  }
  return items.slice(0, 4)
})

function stockBadge(product: Product): { label: string; cls: string } {
  if (product.stock === 0) return { label: 'Out of Stock', cls: 'hf-badge--danger' }
  if (product.stock <= 5) return { label: 'Low Stock', cls: 'hf-badge--warn' }
  return { label: 'In Stock', cls: 'hf-badge--fresh' }
}

function viewBatch(id: number) {
  router.push({ name: 'batch-detail', params: { id } })
}

function viewProduct(id: number) {
  router.push({ name: 'product-detail', params: { id } })
}
</script>

<template>
  <div class="hf-page">
    <p v-if="route.query.denied" class="hf-notice" role="alert">
      Switch your role in the top bar to Farmer or Tool Seller to access that page.
    </p>

    <!-- ═══════════════════════ FARMER HOME ═══════════════════════ -->
    <template v-if="isFarmer">
      <header class="hf-hero">
        <div class="hf-hero-left">
          <div class="hf-hero-icon" aria-hidden="true">
            <AppIcon name="sprout" :size="24" />
          </div>
          <div>
            <h1 class="hf-hero-title">Welcome back, Farmer!</h1>
            <p class="hf-hero-subtitle">Here's an overview of your farm and tools.</p>
          </div>
        </div>
        <div class="hf-hero-right">
          <div class="hf-tip-banner">
            <AppIcon name="lightbulb" :size="16" />
            <span>Keep your produce fresh and your farm productive!</span>
          </div>
        </div>
      </header>

      <StatusMessage v-if="batchStatus === 'loading' || batchStatus === 'idle'" kind="loading" />
      <StatusMessage
        v-else-if="batchStatus === 'error'"
        kind="error"
        :message="batchError ?? undefined"
        @retry="batchesStore.fetchAll()"
      />

      <template v-else>
        <!-- KPI + Quick Actions Row -->
        <section class="farmer-kpi-row" aria-label="Farm overview statistics">
          <div class="kpi-card">
            <div class="kpi-icon"><AppIcon name="box" :size="20" /></div>
            <div>
              <span class="kpi-value">{{ totalBatches }}</span>
              <span class="kpi-label">Total Batches</span>
            </div>
          </div>

          <div class="kpi-card kpi-card--fresh">
            <div class="kpi-icon kpi-icon--fresh"><AppIcon name="check-circle" :size="20" /></div>
            <div>
              <span class="kpi-value">{{ freshCount }}</span>
              <span class="kpi-label">Fresh</span>
            </div>
          </div>

          <div class="kpi-card kpi-card--warn">
            <div class="kpi-icon kpi-icon--warn"><AppIcon name="alert-circle" :size="20" /></div>
            <div>
              <span class="kpi-value">{{ nearCount }}</span>
              <span class="kpi-label">Near Spoilage</span>
            </div>
          </div>

          <div class="kpi-card kpi-card--danger">
            <div class="kpi-icon kpi-icon--danger"><AppIcon name="alert-triangle" :size="20" /></div>
            <div>
              <span class="kpi-value">{{ attentionCount }}</span>
              <span class="kpi-label">Needs Attention</span>
            </div>
          </div>

          <div class="kpi-card kpi-card--actions">
            <span class="quick-title">Quick Actions</span>
            <div class="quick-btn-row">
              <RouterLink to="/batches/new" class="hf-btn hf-btn--secondary">
                Add Produce Batch
              </RouterLink>
              <RouterLink to="/equipment" class="hf-btn hf-btn--dark">
                Browse Tools
              </RouterLink>
            </div>
          </div>
        </section>

        <!-- Middle Row: Produce Batches Table + Quality Check Summary -->
        <section class="dashboard-split">
          <div class="hf-card">
            <div class="hf-card-header">
              <h2 class="hf-card-title">Your Produce Batches</h2>
              <button
                v-if="activeBatches.length > 4"
                type="button"
                class="hf-link-arrow"
                @click="showAllBatches = !showAllBatches"
              >
                {{ showAllBatches ? 'Show Less' : `View All (${activeBatches.length}) →` }}
              </button>
            </div>

            <div v-if="activeBatches.length === 0" class="hf-empty">
              <p>No produce batches recorded yet.</p>
              <RouterLink to="/batches/new" class="hf-btn hf-btn--primary">
                Create your first batch
              </RouterLink>
            </div>

            <div v-else class="hf-table-wrap">
              <table class="hf-table">
                <thead>
                  <tr>
                    <th>Batch</th>
                    <th>Quantity</th>
                    <th>Condition</th>
                    <th>Harvest Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="batch in displayedBatches" :key="batch.id">
                    <td>
                      <button
                        type="button"
                        class="table-item-link"
                        @click="viewBatch(batch.id)"
                      >
                        <span class="table-thumb">
                          <AppIcon name="leaf" :size="16" />
                        </span>
                        <span class="table-item-name">{{ batch.name }}</span>
                      </button>
                    </td>
                    <td class="tabular">{{ batch.quantity }} {{ batch.unit }}</td>
                    <td>
                      <span
                        class="hf-badge"
                        :class="conditionBadgeClass(batchesStore.conditionOf(batch))"
                      >
                        {{ shortCondition(batchesStore.conditionOf(batch)) }}
                      </span>
                    </td>
                    <td class="muted tabular">{{ formatDate(batch.harvestDate) }}</td>
                    <td>
                      <div class="action-group">
                        <button
                          type="button"
                          class="hf-icon-btn"
                          :aria-label="`View ${batch.name}`"
                          title="View Details"
                          @click="viewBatch(batch.id)"
                        >
                          <AppIcon name="eye" :size="15" />
                        </button>
                        <button
                          type="button"
                          class="hf-icon-btn"
                          :aria-label="`Open ${batch.name} checks`"
                          title="Quality Checks"
                          @click="viewBatch(batch.id)"
                        >
                          <AppIcon name="more-vertical" :size="15" />
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="hf-card">
            <div class="hf-card-header">
              <h2 class="hf-card-title">Quality Check Summary</h2>
            </div>

            <DonutChart
              :center-value="qcSummary.avg"
              center-sub="/ 10"
              caption="Average Score"
              :caption-detail="`${qcSummary.total} total check${qcSummary.total === 1 ? '' : 's'}`"
              :segments="qcSummary.segments"
            />
          </div>
        </section>

        <!-- Bottom Row: Available Tools + Farm Tips -->
        <section class="dashboard-split">
          <div class="hf-card">
            <div class="hf-card-header">
              <h2 class="hf-card-title">Available Tools</h2>
              <RouterLink to="/equipment" class="hf-link-arrow">View All →</RouterLink>
            </div>

            <div v-if="productStatus === 'loading'" class="inline-note">Loading tools...</div>
            <div v-else-if="productStatus === 'error'" class="inline-note">
              {{ productError ?? 'Could not load tools.' }}
            </div>
            <div v-else class="mini-tools-grid">
              <article
                v-for="product in previewProducts"
                :key="product.id"
                class="mini-tool-card"
              >
                <div class="mini-tool-thumb">
                  <AppIcon :name="categoryIcon(product.category)" :size="24" />
                </div>
                <h3 class="mini-tool-name">{{ product.name }}</h3>
                <p class="mini-tool-price">{{ formatCurrency(product.price) }}</p>
                <span class="hf-badge mini-tool-badge" :class="stockBadge(product).cls">
                  {{ stockBadge(product).label }}
                </span>
                <button
                  type="button"
                  class="hf-btn hf-btn--secondary hf-btn--full mini-tool-btn"
                  @click="viewProduct(product.id)"
                >
                  View Details
                </button>
              </article>
            </div>
          </div>

          <div class="hf-card tip-card">
            <div class="hf-card-header">
              <h2 class="hf-card-title">Farm Tips</h2>
            </div>

            <div class="tip-body">
              <div class="tip-illustration">
                <AppIcon :name="activeTip.icon" :size="30" />
              </div>
              <div>
                <h3 class="tip-title">{{ activeTip.title }}</h3>
                <p class="tip-text">{{ activeTip.body }}</p>
              </div>
            </div>

            <div class="tip-dots" role="tablist" aria-label="Farm tips">
              <button
                v-for="(tip, idx) in FARM_TIPS"
                :key="tip.title"
                type="button"
                class="tip-dot"
                :class="{ 'is-active': idx === activeTipIndex }"
                :aria-label="`Show tip ${idx + 1}`"
                :aria-selected="idx === activeTipIndex"
                role="tab"
                @click="activeTipIndex = idx"
              />
            </div>
          </div>
        </section>
      </template>
    </template>

    <!-- ═══════════════════════ TOOL SELLER HOME ═══════════════════════ -->
    <template v-else>
      <header class="hf-hero">
        <div class="hf-hero-left">
          <div class="hf-hero-icon" aria-hidden="true">
            <AppIcon name="store" :size="24" />
          </div>
          <div>
            <h1 class="hf-hero-title">Welcome back, Tool Seller!</h1>
            <p class="hf-hero-subtitle">Manage your tools and connect with local farmers.</p>
          </div>
        </div>
        <div class="hf-hero-right">
          <div class="hf-tip-banner">
            <AppIcon name="phone" :size="16" />
            <span>Farmers contact you directly from each listing.</span>
          </div>
        </div>
      </header>

      <StatusMessage v-if="productStatus === 'loading' || productStatus === 'idle'" kind="loading" />
      <StatusMessage
        v-else-if="productStatus === 'error'"
        kind="error"
        :message="productError ?? undefined"
        @retry="productsStore.fetchAll()"
      />

      <template v-else>
        <!-- Seller 4 KPI Cards Row -->
        <section class="seller-kpi-row" aria-label="Seller overview statistics">
          <div class="kpi-card">
            <div class="kpi-icon"><AppIcon name="layers" :size="20" /></div>
            <div class="kpi-grow">
              <span class="kpi-value">{{ sellerStats.totalListings }}</span>
              <span class="kpi-label">Total Listings</span>
            </div>
            <span class="kpi-delta">Active</span>
          </div>

          <div class="kpi-card kpi-card--fresh">
            <div class="kpi-icon kpi-icon--fresh"><AppIcon name="package" :size="20" /></div>
            <div class="kpi-grow">
              <span class="kpi-value">{{ sellerStats.totalUnits }}</span>
              <span class="kpi-label">Total Units in Stock</span>
            </div>
            <span class="kpi-delta">Catalog</span>
          </div>

          <div class="kpi-card kpi-card--warn">
            <div class="kpi-icon kpi-icon--warn"><AppIcon name="alert-triangle" :size="20" /></div>
            <div class="kpi-grow">
              <span class="kpi-value">{{ sellerStats.lowStockItems }}</span>
              <span class="kpi-label">Low / Out of Stock</span>
            </div>
            <span class="kpi-delta">Alert</span>
          </div>

          <div class="kpi-card">
            <div class="kpi-icon"><AppIcon name="dollar" :size="20" /></div>
            <div class="kpi-grow">
              <span class="kpi-value">{{ formatCurrency(Math.round(sellerStats.avgPrice)) }}</span>
              <span class="kpi-label">Avg. Listing Price</span>
            </div>
            <span class="kpi-delta">USD</span>
          </div>
        </section>

        <!-- Seller Middle 3-Column Row -->
        <section class="seller-mid-row">
          <div class="hf-card">
            <div class="hf-card-header">
              <h2 class="hf-card-title">My Tools Inventory</h2>
              <RouterLink to="/equipment" class="hf-link-arrow">View All →</RouterLink>
            </div>

            <div class="hf-table-wrap">
              <table class="hf-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="product in sellerInventoryRows" :key="product.id">
                    <td>
                      <button
                        type="button"
                        class="table-item-link"
                        @click="viewProduct(product.id)"
                      >
                        <span class="table-thumb">
                          <AppIcon :name="categoryIcon(product.category)" :size="16" />
                        </span>
                        <span class="table-item-name">{{ product.name }}</span>
                      </button>
                    </td>
                    <td class="muted">{{ product.category }}</td>
                    <td class="tabular strong">{{ formatCurrency(product.price) }}</td>
                    <td class="tabular">{{ product.stock }}</td>
                    <td>
                      <span class="hf-badge" :class="stockBadge(product).cls">
                        {{ stockBadge(product).label }}
                      </span>
                    </td>
                    <td>
                      <div class="action-group">
                        <button
                          type="button"
                          class="hf-icon-btn"
                          :aria-label="`View ${product.name}`"
                          title="View Details"
                          @click="viewProduct(product.id)"
                        >
                          <AppIcon name="eye" :size="15" />
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="hf-card">
            <div class="hf-card-header">
              <h2 class="hf-card-title">Recent Activity</h2>
            </div>

            <ul class="activity-list">
              <li v-for="(item, idx) in recentActivity" :key="idx" class="activity-item">
                <div class="activity-title">{{ item.title }}</div>
                <div class="activity-detail">{{ item.detail }}</div>
              </li>
            </ul>
          </div>

          <div class="hf-card">
            <div class="hf-card-header">
              <h2 class="hf-card-title">Quick Actions</h2>
            </div>

            <div class="seller-actions">
              <RouterLink to="/equipment/new" class="hf-btn hf-btn--dark hf-btn--full">
                + Add New Tool Listing
              </RouterLink>
              <RouterLink to="/equipment" class="hf-btn hf-btn--secondary hf-btn--full">
                Manage Tool Catalog
              </RouterLink>
            </div>
          </div>
        </section>

        <!-- Seller Bottom 3-Column Row -->
        <section class="seller-bottom-row">
          <div class="hf-card">
            <div class="hf-card-header">
              <h2 class="hf-card-title">Stock by Category</h2>
              <span class="hf-badge hf-badge--muted">Current</span>
            </div>

            <div class="bar-chart" role="img" aria-label="Stock levels by product category">
              <div v-for="cat in categoryStats" :key="cat.category" class="bar-col">
                <span class="bar-val">{{ cat.stock }}</span>
                <div class="bar-track">
                  <div class="bar-fill" :style="{ height: `${cat.stockBarPct}%` }" />
                </div>
                <span class="bar-label" :title="cat.category">{{ cat.shortLabel }}</span>
              </div>
            </div>
          </div>

          <div class="hf-card">
            <div class="hf-card-header">
              <h2 class="hf-card-title">Top Categories</h2>
            </div>

            <DonutChart
              :center-value="topCategoryPct"
              :segments="topCategoryDonut"
            />
          </div>

          <div class="hf-card low-stock-card">
            <div>
              <h2 class="hf-card-title">Low Stock Alert</h2>
              <p class="low-stock-text">
                <strong>{{ sellerStats.lowStockItems }}</strong>
                {{ sellerStats.lowStockItems === 1 ? 'product is' : 'products are' }} running low
                or out of stock.
              </p>
            </div>
            <RouterLink to="/equipment" class="hf-btn hf-btn--secondary">
              Manage Inventory →
            </RouterLink>
          </div>
        </section>
      </template>
    </template>
  </div>
</template>

<style scoped>
/* ─── KPI Rows ──────────────────────────────────────────────────────────── */
.farmer-kpi-row {
  display: grid;
  grid-template-columns: repeat(4, minmax(120px, 1fr)) minmax(280px, 1.85fr);
  gap: 14px;
  margin-bottom: 18px;
}

.seller-kpi-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
  margin-bottom: 18px;
}

.kpi-card {
  background: var(--hf-surface);
  border: 1.5px solid var(--hf-border-strong);
  border-radius: var(--hf-radius-lg);
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow: var(--hf-shadow-xs);
}

.kpi-card--fresh {
  border-color: var(--hf-green-dark);
  background: linear-gradient(180deg, #ffffff 0%, #f4fdf7 100%);
}

.kpi-card--warn {
  border-color: #bfa124;
  background: linear-gradient(180deg, #ffffff 0%, #fefce8 100%);
}

.kpi-card--danger {
  border-color: #c53030;
  background: linear-gradient(180deg, #ffffff 0%, #fef2f2 100%);
}

.kpi-card--actions {
  flex-direction: column;
  align-items: stretch;
  justify-content: center;
  gap: 10px;
}

.kpi-icon {
  width: 40px;
  height: 40px;
  border-radius: var(--hf-radius-sm);
  border: 1.5px solid var(--hf-border-strong);
  background: var(--hf-surface);
  color: var(--hf-text);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.kpi-icon--fresh {
  color: var(--hf-green-dark);
  border-color: var(--hf-green-dark);
  background: var(--hf-green-soft);
}

.kpi-icon--warn {
  color: var(--hf-yellow-text);
  border-color: #bfa124;
  background: var(--hf-yellow-soft);
}

.kpi-icon--danger {
  color: var(--hf-red-text);
  border-color: #c53030;
  background: var(--hf-red-soft);
}

.kpi-grow {
  flex: 1;
}

.kpi-value {
  display: block;
  font-size: 1.65rem;
  font-weight: 800;
  line-height: 1.1;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
}

.kpi-label {
  display: block;
  font-size: 0.78rem;
  color: var(--hf-text-secondary);
  margin-top: 2px;
  font-weight: 500;
}

.kpi-delta {
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--hf-text-muted);
}

.quick-title {
  font-size: 0.92rem;
  font-weight: 700;
}

.quick-btn-row {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.quick-btn-row .hf-btn {
  flex: 1;
}

/* ─── Dashboard Grid Splits ─────────────────────────────────────────────── */
.dashboard-split {
  display: grid;
  grid-template-columns: minmax(0, 1.85fr) minmax(300px, 1fr);
  gap: 16px;
  margin-bottom: 18px;
}

.seller-mid-row {
  display: grid;
  grid-template-columns: minmax(0, 1.95fr) minmax(220px, 1fr) minmax(210px, 0.85fr);
  gap: 16px;
  margin-bottom: 18px;
}

.seller-bottom-row {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1.15fr) minmax(230px, 0.9fr);
  gap: 16px;
}

/* ─── Table cell helpers ────────────────────────────────────────────────── */
.table-item-link {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  text-align: left;
  font-weight: 600;
  color: var(--hf-text);
}

.table-item-link:hover .table-item-name {
  color: var(--hf-green-dark);
  text-decoration: underline;
}

.table-thumb {
  width: 34px;
  height: 34px;
  border-radius: var(--hf-radius-sm);
  border: 1.5px solid var(--hf-border-strong);
  background: var(--hf-surface-muted);
  display: grid;
  place-items: center;
  flex-shrink: 0;
  color: var(--hf-text);
}

.action-group {
  display: flex;
  align-items: center;
  gap: 6px;
}

.tabular {
  font-variant-numeric: tabular-nums;
}

.muted {
  color: var(--hf-text-secondary);
}

.strong {
  font-weight: 700;
}

/* ─── Available Tools 5-card Strip ──────────────────────────────────────── */
.mini-tools-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px;
}

.mini-tool-card {
  border: 1.5px solid var(--hf-border);
  border-radius: var(--hf-radius-md);
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  background: var(--hf-surface);
  transition: border-color 0.15s ease;
}

.mini-tool-card:hover {
  border-color: var(--hf-border-strong);
}

.mini-tool-thumb {
  height: 68px;
  border-radius: var(--hf-radius-sm);
  border: 1.5px solid var(--hf-border);
  background: var(--hf-surface-muted);
  display: grid;
  place-items: center;
  color: var(--hf-text-secondary);
}

.mini-tool-name {
  font-size: 0.82rem;
  font-weight: 700;
  line-height: 1.25;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 2.05em;
}

.mini-tool-price {
  font-size: 0.88rem;
  font-weight: 800;
  color: var(--hf-text);
}

.mini-tool-badge {
  align-self: flex-start;
  font-size: 0.68rem;
  padding: 2px 7px;
}

.mini-tool-btn {
  margin-top: auto;
  padding: 6px 8px;
  font-size: 0.78rem;
}

/* ─── Farm Tips Card ────────────────────────────────────────────────────── */
.tip-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.tip-body {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 18px;
}

.tip-illustration {
  width: 78px;
  height: 78px;
  border-radius: var(--hf-radius-md);
  border: 1.5px solid var(--hf-border-strong);
  background: var(--hf-surface-muted);
  display: grid;
  place-items: center;
  flex-shrink: 0;
  color: var(--hf-text);
}

.tip-title {
  font-size: 0.95rem;
  font-weight: 700;
  line-height: 1.3;
  margin-bottom: 4px;
}

.tip-text {
  font-size: 0.84rem;
  color: var(--hf-text-secondary);
  line-height: 1.45;
}

.tip-dots {
  display: flex;
  justify-content: center;
  gap: 8px;
}

.tip-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  border: 1.5px solid var(--hf-border-strong);
  background: var(--hf-surface);
  padding: 0;
  cursor: pointer;
}

.tip-dot.is-active {
  background: var(--hf-text);
}

/* ─── Seller Activity & Quick Actions ───────────────────────────────────── */
.activity-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.activity-item {
  padding-bottom: 10px;
  border-bottom: 1px dashed var(--hf-border-dashed);
}

.activity-item:last-child {
  padding-bottom: 0;
  border-bottom: none;
}

.activity-title {
  font-size: 0.85rem;
  font-weight: 700;
}

.activity-detail {
  font-size: 0.8rem;
  color: var(--hf-text-secondary);
  margin-top: 2px;
}

.seller-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* ─── Seller Bar Chart ──────────────────────────────────────────────────── */
.bar-chart {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  height: 160px;
  padding: 12px 8px 0;
  border-bottom: 1.5px solid var(--hf-border-strong);
}

.bar-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  height: 100%;
  justify-content: flex-end;
}

.bar-val {
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--hf-text-secondary);
  font-variant-numeric: tabular-nums;
}

.bar-track {
  width: 100%;
  max-width: 48px;
  height: 100px;
  display: flex;
  align-items: flex-end;
}

.bar-fill {
  width: 100%;
  border-radius: 6px 6px 0 0;
  background: #adb6af;
  border: 1.5px solid var(--hf-border-strong);
  border-bottom: none;
  transition: height 0.25s ease;
}

.bar-label {
  font-size: 0.72rem;
  color: var(--hf-text-secondary);
  font-weight: 600;
  padding-bottom: 6px;
  max-width: 72px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ─── Low Stock Alert Card ──────────────────────────────────────────────── */
.low-stock-card {
  background: var(--hf-yellow-soft);
  border-color: var(--hf-border-strong);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
}

.low-stock-text {
  margin-top: 8px;
  font-size: 0.9rem;
  color: var(--hf-text);
  line-height: 1.45;
}

.inline-note {
  color: var(--hf-text-muted);
  font-size: 0.85rem;
}

/* ─── Responsive Breakpoints ────────────────────────────────────────────── */
@media (max-width: 1120px) {
  .farmer-kpi-row {
    grid-template-columns: repeat(2, 1fr);
  }

  .kpi-card--actions {
    grid-column: 1 / -1;
  }

  .dashboard-split,
  .seller-mid-row,
  .seller-bottom-row {
    grid-template-columns: 1fr;
  }

  .mini-tools-grid {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  }

  .seller-kpi-row {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 560px) {
  .farmer-kpi-row,
  .seller-kpi-row {
    grid-template-columns: 1fr;
  }
}
</style>
