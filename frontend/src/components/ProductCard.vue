<script setup lang="ts">
import { computed } from 'vue'
import type { Product, User } from '../types'
import { categoryIcon, formatCurrency } from '../utils/productIcon'
import AppIcon from './AppIcon.vue'

const props = defineProps<{
  product: Product
  seller?: User
}>()

defineEmits<{ view: [id: number] }>()

const stockLabel = computed(() => {
  if (props.product.stock === 0) return 'Out of Stock'
  if (props.product.stock <= 5) return 'Low Stock'
  return 'In Stock'
})

const stockClass = computed(() => ({
  'hf-badge--danger': props.product.stock === 0,
  'hf-badge--warn': props.product.stock > 0 && props.product.stock <= 5,
  'hf-badge--fresh': props.product.stock > 5,
}))
</script>

<template>
  <article class="product-card" :class="{ 'product-card--out': product.stock === 0 }">
    <div class="thumb-box">
      <span class="stock-pill hf-badge" :class="stockClass">{{ stockLabel }}</span>
      <span class="thumb-icon" aria-hidden="true">
        <AppIcon :name="categoryIcon(product.category)" :size="36" />
      </span>
    </div>

    <div class="card-body">
      <h2 class="title">{{ product.name }}</h2>
      <p class="description">{{ product.description }}</p>
      <div class="price-row">
        <span class="price">{{ formatCurrency(product.price) }}</span>
        <span class="cat-label">{{ product.category }}</span>
      </div>
    </div>

    <div class="seller-row">
      <span class="seller-name">{{ seller?.name ?? 'Local Seller' }}</span>
      <span class="seller-location">{{ seller?.location ?? 'Cambodia' }}</span>
    </div>

    <button
      type="button"
      class="hf-btn hf-btn--secondary hf-btn--full"
      @click="$emit('view', product.id)"
    >
      View Details
    </button>
  </article>
</template>

<style scoped>
.product-card {
  background: var(--hf-surface);
  border: 1.5px solid var(--hf-border-strong);
  border-radius: var(--hf-radius-lg);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-shadow: var(--hf-shadow-xs);
  transition:
    transform 0.12s ease,
    box-shadow 0.15s ease;
}

.product-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--hf-shadow-sm);
}

.product-card--out {
  opacity: 0.85;
}

.thumb-box {
  position: relative;
  height: 118px;
  border-radius: var(--hf-radius-md);
  border: 1.5px solid var(--hf-border-strong);
  background: var(--hf-surface-muted);
  display: grid;
  place-items: center;
}

.thumb-icon {
  color: var(--hf-text-secondary);
}

.stock-pill {
  position: absolute;
  top: 8px;
  right: 8px;
  font-size: 0.72rem;
  padding: 2px 9px;
}

.card-body {
  display: flex;
  flex-direction: column;
  gap: 5px;
  flex: 1;
}

.title {
  font-size: 0.98rem;
  font-weight: 800;
  line-height: 1.25;
  color: var(--hf-text);
}

.description {
  font-size: 0.82rem;
  color: var(--hf-text-secondary);
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 2.3em;
}

.price-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  margin-top: 4px;
}

.price {
  font-size: 1.08rem;
  font-weight: 800;
  color: var(--hf-text);
}

.cat-label {
  font-size: 0.72rem;
  color: var(--hf-text-muted);
  font-weight: 600;
}

.seller-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding-top: 8px;
  border-top: 1px dashed var(--hf-border-dashed);
  font-size: 0.78rem;
  color: var(--hf-text-secondary);
}

.seller-name {
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.seller-location {
  white-space: nowrap;
}
</style>
