<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import StatusMessage from '../components/StatusMessage.vue'
import { useProductsStore } from '../stores/products'
import { useSessionStore } from '../stores/session'
import { categoryIcon, formatCurrency } from '../utils/productIcon'
import { formatDate } from '../utils/formatDate'

const props = defineProps<{ id: string }>()
const router = useRouter()
const store = useProductsStore()
const session = useSessionStore()
const { isFarmer } = storeToRefs(session)

const productId = computed(() => Number(props.id))
const product = computed(() => store.byId(productId.value))
const seller = computed(() =>
  product.value ? store.sellerById(product.value.sellerId) : undefined,
)

const loadError = ref<string | null>(null)
const loading = ref(false)

async function load() {
  loading.value = true
  loadError.value = null
  try {
    await store.fetchOne(productId.value)
  } catch (err) {
    loadError.value = err instanceof Error ? err.message : 'Could not load this product.'
  } finally {
    loading.value = false
  }
}

watch(productId, load, { immediate: true })

const stockBadgeClass = computed(() => {
  if (!product.value) return ''
  if (product.value.stock === 0) return 'hf-badge--danger'
  if (product.value.stock <= 5) return 'hf-badge--warn'
  return 'hf-badge--fresh'
})

const stockText = computed(() => {
  if (!product.value) return ''
  if (product.value.stock === 0) return 'Out of Stock'
  if (product.value.stock <= 5) return `Low Stock (${product.value.stock} left)`
  return `${product.value.stock} in stock`
})
</script>

<template>
  <div class="hf-page hf-page--narrow">
    <button type="button" class="hf-back" @click="router.push({ name: 'equipment' })">
      <AppIcon name="arrow-left" :size="16" />
      <span>Back to Tool Catalog</span>
    </button>

    <StatusMessage v-if="loadError" kind="error" :message="loadError" @retry="load" />
    <StatusMessage v-else-if="loading && !product" kind="loading" />
    <div v-else-if="!product" class="hf-empty">
      <p>Product not found.</p>
    </div>

    <div v-else class="detail-grid">
      <article class="hf-card product-main">
        <div class="showcase-box">
          <span class="hf-badge stock-badge" :class="stockBadgeClass">{{ stockText }}</span>
          <AppIcon :name="categoryIcon(product.category)" :size="60" />
        </div>

        <div class="head-row">
          <div>
            <span class="hf-badge hf-badge--muted">{{ product.category }}</span>
            <h1 class="product-title">{{ product.name }}</h1>
          </div>
          <span class="product-price">{{ formatCurrency(product.price) }}</span>
        </div>

        <p class="product-desc">{{ product.description }}</p>

        <div class="info-block">
          <h2 class="section-label">Usage Instructions</h2>
          <p class="section-text">{{ product.usageInstructions }}</p>
        </div>

        <div class="meta-footer">
          <span>Listed on {{ formatDate(product.createdAt) }}</span>
          <span>Status: {{ product.isActive ? 'Active Listing' : 'Inactive' }}</span>
        </div>
      </article>

      <aside class="side-col">
        <section v-if="isFarmer && seller" class="hf-card seller-card">
          <h2 class="hf-card-title">Seller Contact Details</h2>
          <p class="seller-sub">Reach out directly to arrange pickup or delivery.</p>

          <ul class="contact-list">
            <li>
              <AppIcon name="store" :size="16" />
              <span><strong>{{ seller.name }}</strong></span>
            </li>
            <li>
              <AppIcon name="map-pin" :size="16" />
              <span>{{ seller.location }}</span>
            </li>
            <li>
              <AppIcon name="phone" :size="16" />
              <a :href="`tel:${seller.phone}`">{{ seller.phone }}</a>
            </li>
            <li>
              <AppIcon name="mail" :size="16" />
              <a :href="`mailto:${seller.email}`">{{ seller.email }}</a>
            </li>
          </ul>
        </section>

        <section v-else-if="!isFarmer" class="hf-card seller-card seller-card--note">
          <h2 class="hf-card-title">Seller Visibility</h2>
          <p class="seller-sub">
            Seller phone, email, and location are displayed to farmers so they can contact you directly.
          </p>
        </section>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.detail-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.65fr) minmax(260px, 1fr);
  gap: 16px;
  align-items: start;
}

.product-main {
  border-color: var(--hf-border-strong);
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.showcase-box {
  position: relative;
  height: 200px;
  border-radius: var(--hf-radius-md);
  border: 1.5px solid var(--hf-border-strong);
  background: var(--hf-surface-muted);
  display: grid;
  place-items: center;
  color: var(--hf-text-secondary);
}

.stock-badge {
  position: absolute;
  top: 12px;
  right: 12px;
}

.head-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 14px;
}

.product-title {
  font-size: 1.45rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  margin-top: 8px;
}

.product-price {
  font-size: 1.5rem;
  font-weight: 800;
  color: var(--hf-green-dark);
  white-space: nowrap;
}

.product-desc {
  color: var(--hf-text-secondary);
  line-height: 1.55;
  font-size: 0.94rem;
}

.info-block {
  padding-top: 14px;
  border-top: 1px dashed var(--hf-border-dashed);
}

.section-label {
  font-size: 0.85rem;
  font-weight: 700;
  margin-bottom: 6px;
}

.section-text {
  font-size: 0.9rem;
  color: var(--hf-text-secondary);
  line-height: 1.5;
}

.meta-footer {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  padding-top: 12px;
  border-top: 1px dashed var(--hf-border-dashed);
  font-size: 0.78rem;
  color: var(--hf-text-muted);
}

.seller-card {
  border-color: var(--hf-border-strong);
  background: var(--hf-green-soft);
}

.seller-card--note {
  background: var(--hf-yellow-soft);
}

.seller-sub {
  font-size: 0.84rem;
  color: var(--hf-text-secondary);
  margin: 6px 0 14px;
}

.contact-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.contact-list li {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 0.9rem;
  color: var(--hf-text);
  padding-bottom: 8px;
  border-bottom: 1px dashed var(--hf-border-dashed);
}

.contact-list li:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.contact-list a {
  color: var(--hf-text);
  text-decoration: underline;
  text-underline-offset: 2px;
}

@media (max-width: 780px) {
  .detail-grid {
    grid-template-columns: 1fr;
  }
}
</style>
