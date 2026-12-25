<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import ProductForm from '../components/ProductForm.vue'
import { useProductsStore } from '../stores/products'
import { useSessionStore } from '../stores/session'
import type { ProductInput } from '../types'

const store = useProductsStore()
const session = useSessionStore()
const router = useRouter()

const pending = ref(false)
const error = ref<string | null>(null)

async function onSubmit(input: ProductInput) {
  pending.value = true
  error.value = null
  try {
    const created = await store.createProduct(input, session.currentUserId)
    router.push({ name: 'product-detail', params: { id: created.id } })
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Could not create listing.'
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <div class="hf-page hf-page--narrow">
    <RouterLink to="/equipment" class="hf-back">
      <AppIcon name="arrow-left" :size="16" />
      <span>Back to Tool Catalog</span>
    </RouterLink>

    <header class="hf-hero">
      <div class="hf-hero-left">
        <div class="hf-hero-icon" aria-hidden="true">
          <AppIcon name="plus" :size="24" />
        </div>
        <div>
          <h1 class="hf-hero-title">New Equipment Listing</h1>
          <p class="hf-hero-subtitle">Add a tool so local farmers can discover and contact you.</p>
        </div>
      </div>
    </header>

    <p v-if="error" class="hf-notice" role="alert">{{ error }}</p>
    <ProductForm :pending="pending" @submit="onSubmit" />
  </div>
</template>
