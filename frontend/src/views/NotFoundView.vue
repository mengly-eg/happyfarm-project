<script setup lang="ts">
import { RouterLink } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
</script>

<template>
  <div class="hf-page hf-page--narrow">
    <div class="hf-card not-found-card">
      <div class="nf-icon" aria-hidden="true">
        <AppIcon name="alert-circle" :size="28" />
      </div>
      <h1>Page not found</h1>
      <p>The page you're looking for doesn't exist or was moved.</p>
      <RouterLink to="/" class="hf-btn hf-btn--dark">Back to Home</RouterLink>
    </div>
  </div>
</template>

<style scoped>
.not-found-card {
  border-color: var(--hf-border-strong);
  padding: 48px 24px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.nf-icon {
  width: 56px;
  height: 56px;
  border-radius: var(--hf-radius-md);
  border: 1.5px solid var(--hf-border-strong);
  background: var(--hf-yellow-soft);
  display: grid;
  place-items: center;
}

h1 {
  font-size: 1.5rem;
  font-weight: 800;
}

p {
  color: var(--hf-text-secondary);
  margin-bottom: 6px;
}
</style>
