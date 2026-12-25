<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import BatchForm from '../components/BatchForm.vue'
import { useBatchesStore } from '../stores/batches'
import { useSessionStore } from '../stores/session'
import type { BatchInput } from '../types'

const store = useBatchesStore()
const session = useSessionStore()
const router = useRouter()

const pending = ref(false)
const error = ref<string | null>(null)

async function onSubmit(input: BatchInput) {
  pending.value = true
  error.value = null
  try {
    const created = await store.createBatch(input, session.currentUserId)
    router.push({ name: 'batch-detail', params: { id: created.id } })
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Could not create produce batch.'
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <div class="hf-page hf-page--narrow">
    <RouterLink to="/" class="hf-back">
      <AppIcon name="arrow-left" :size="16" />
      <span>Back to Home</span>
    </RouterLink>

    <header class="hf-hero">
      <div class="hf-hero-left">
        <div class="hf-hero-icon" aria-hidden="true">
          <AppIcon name="plus" :size="24" />
        </div>
        <div>
          <h1 class="hf-hero-title">New Produce Batch</h1>
          <p class="hf-hero-subtitle">Log a new harvest to track its shelf life and quality checks.</p>
        </div>
      </div>
    </header>

    <p v-if="error" class="hf-notice" role="alert">{{ error }}</p>
    <BatchForm :pending="pending" @submit="onSubmit" />
  </div>
</template>
