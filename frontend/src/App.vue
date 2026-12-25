<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import AppIcon from './components/AppIcon.vue'
import { useBatchesStore } from './stores/batches'
import { useProductsStore } from './stores/products'
import { useSessionStore } from './stores/session'
import type { Role } from './types'

const route = useRoute()
const session = useSessionStore()
const batchesStore = useBatchesStore()
const productsStore = useProductsStore()
const { role, isFarmer, isSeller } = storeToRefs(session)

const attentionCount = computed(() => {
  if (isFarmer.value) {
    return batchesStore.activeBatches.filter(
      (b) => batchesStore.conditionOf(b) !== 'Fresh',
    ).length
  }
  return productsStore.activeProducts.filter((p) => p.stock <= 5).length
})

function onRoleChange(event: Event) {
  session.setRole((event.target as HTMLSelectElement).value as Role)
}

const isHomeActive = computed(() => route.name === 'batch-list')
const isBatchActive = computed(
  () => route.name === 'batch-new' || route.name === 'batch-detail',
)
const isEquipmentActive = computed(
  () => route.name === 'equipment' || route.name === 'product-detail',
)
const isNewListingActive = computed(() => route.name === 'product-new')
</script>

<template>
  <div class="shell">
    <header class="navbar-outer">
      <nav class="navbar" aria-label="Main navigation">
        <div class="nav-left">
          <RouterLink to="/" class="brand">
            <span class="brand-mark">
              <AppIcon name="sprout" :size="20" />
            </span>
            <span class="brand-name">HappyFarm</span>
          </RouterLink>

          <div class="nav-pills">
            <RouterLink to="/" class="nav-pill" :class="{ 'is-active': isHomeActive }">
              Home
            </RouterLink>
            <RouterLink
              v-if="isFarmer"
              to="/batches/new"
              class="nav-pill"
              :class="{ 'is-active': isBatchActive }"
            >
              Add Batch
            </RouterLink>
            <RouterLink
              v-if="isSeller"
              to="/equipment/new"
              class="nav-pill"
              :class="{ 'is-active': isNewListingActive }"
            >
              Add Listing
            </RouterLink>
            <RouterLink
              to="/equipment"
              class="nav-pill"
              :class="{ 'is-active': isEquipmentActive }"
            >
              {{ isSeller ? 'My Tools' : 'Tool Catalog' }}
            </RouterLink>
          </div>
        </div>

        <div class="nav-right">
          <button
            type="button"
            class="alert-circle"
            :title="
              isFarmer
                ? `${attentionCount} batch(es) need attention or near spoilage`
                : `${attentionCount} tool(s) low or out of stock`
            "
            :aria-label="
              isFarmer
                ? `${attentionCount} batch alerts`
                : `${attentionCount} low stock alerts`
            "
          >
            <AppIcon name="bell" :size="16" />
            <span v-if="attentionCount > 0" class="alert-dot">{{ attentionCount }}</span>
          </button>

          <div class="role-switcher">
            <span class="avatar" aria-hidden="true">
              <AppIcon :name="isFarmer ? 'user' : 'store'" :size="16" />
            </span>
            <label class="role-label">
              <span class="sr-only">Role</span>
              <select :value="role" aria-label="Role" class="role-select" @change="onRoleChange">
                <option value="farmer">Farmer</option>
                <option value="seller">Tool Seller</option>
              </select>
            </label>
          </div>
        </div>
      </nav>
    </header>

    <main class="main-content">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.navbar-outer {
  width: 100%;
  max-width: var(--hf-max-width);
  margin: 0 auto;
  padding: 16px 24px 0;
}

.navbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px;
  padding: 12px 18px;
  background: var(--hf-surface);
  border: 1.5px solid var(--hf-border-strong);
  border-radius: var(--hf-radius-lg);
  box-shadow: var(--hf-shadow-xs);
}

.nav-left {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  color: var(--hf-text);
}

.brand-mark {
  width: 34px;
  height: 34px;
  border-radius: var(--hf-radius-sm);
  border: 1.5px solid var(--hf-green-dark);
  background: var(--hf-green-soft);
  color: var(--hf-green-dark);
  display: grid;
  place-items: center;
}

.brand-name {
  font-size: 1.15rem;
  font-weight: 800;
  letter-spacing: -0.025em;
}

.nav-pills {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.nav-pill {
  display: inline-flex;
  align-items: center;
  padding: 7px 14px;
  border-radius: var(--hf-radius-sm);
  border: 1.5px solid var(--hf-border-strong);
  background: var(--hf-surface);
  color: var(--hf-text);
  text-decoration: none;
  font-size: 0.85rem;
  font-weight: 600;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease,
    color 0.15s ease;
}

.nav-pill:hover {
  background: var(--hf-pill-bg);
}

.nav-pill.is-active {
  background: var(--hf-pill-bg);
  border-color: var(--hf-border-strong);
  box-shadow: inset 0 -2px 0 var(--hf-green);
}

.nav-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.alert-circle {
  position: relative;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1.5px solid var(--hf-border-strong);
  background: var(--hf-surface);
  color: var(--hf-text);
  display: grid;
  place-items: center;
  cursor: pointer;
}

.alert-circle:hover {
  background: var(--hf-surface-muted);
}

.alert-dot {
  position: absolute;
  top: -5px;
  right: -5px;
  min-width: 18px;
  height: 18px;
  padding: 0 4px;
  border-radius: 999px;
  background: var(--hf-yellow-soft);
  border: 1.5px solid var(--hf-border-strong);
  color: var(--hf-text);
  font-size: 0.65rem;
  font-weight: 800;
  display: grid;
  place-items: center;
  line-height: 1;
}

.role-switcher {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1.5px solid var(--hf-border-strong);
  background: var(--hf-green-soft);
  color: var(--hf-green-dark);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.role-label {
  display: inline-flex;
  align-items: center;
}

.role-select {
  appearance: auto;
  padding: 6px 10px;
  border-radius: var(--hf-radius-sm);
  border: 1.5px solid var(--hf-border);
  background: var(--hf-surface);
  color: var(--hf-text);
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
}

.role-select:hover,
.role-select:focus {
  border-color: var(--hf-border-strong);
  outline: none;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.main-content {
  flex: 1;
}

@media (max-width: 640px) {
  .navbar-outer {
    padding: 10px 12px 0;
  }

  .navbar {
    padding: 10px 12px;
  }

  .nav-left {
    gap: 10px;
  }
}
</style>
