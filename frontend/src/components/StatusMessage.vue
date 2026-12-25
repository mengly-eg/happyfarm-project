<script setup lang="ts">
// Shared loading / error box so every page handles these states consistently
defineProps<{ kind: 'loading' | 'error'; message?: string }>()
defineEmits<{ retry: [] }>()
</script>

<template>
  <div class="hf-card status" :class="kind" :role="kind === 'error' ? 'alert' : 'status'">
    <template v-if="kind === 'loading'">
      <span class="loader" aria-hidden="true" />
      <span>Loading...</span>
    </template>
    <template v-else>
      <p class="error-text">{{ message ?? 'Something went wrong.' }}</p>
      <button type="button" class="hf-btn hf-btn--secondary" @click="$emit('retry')">
        Try again
      </button>
    </template>
  </div>
</template>

<style scoped>
.status {
  padding: 40px 24px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: var(--hf-text-secondary);
  font-weight: 600;
}

.loader {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 2.5px solid var(--hf-border);
  border-top-color: var(--hf-border-strong);
  animation: spin 0.7s linear infinite;
}

.error {
  border-color: var(--hf-red-border);
  background: var(--hf-red-soft);
}

.error-text {
  color: var(--hf-red-text);
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
