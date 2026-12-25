<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import type { ProductCategory, ProductInput } from '../types'
import { hasErrors, validateProduct } from '../validation'

defineProps<{ pending?: boolean }>()
const emit = defineEmits<{ submit: [input: ProductInput] }>()

const CATEGORIES: ProductCategory[] = [
  'Hand Tools',
  'Power Tools',
  'Irrigation',
  'Seeds & Fertilizers',
  'Pest Control',
  'Storage & Transport',
]

const form = reactive<ProductInput>({
  name: '',
  description: '',
  category: 'Hand Tools',
  price: 15,
  stock: 10,
  usageInstructions: '',
})
const submitted = ref(false)

const input = computed<ProductInput>(() => ({
  ...form,
  name: form.name.trim(),
  description: form.description.trim(),
  usageInstructions: form.usageInstructions.trim(),
}))

const errors = computed(() => validateProduct(input.value))

function onSubmit() {
  submitted.value = true
  if (!hasErrors(errors.value)) {
    emit('submit', input.value)
  }
}
</script>

<template>
  <form novalidate class="hf-card form-card" @submit.prevent="onSubmit">
    <label class="field">
      <span>Product name</span>
      <input v-model="form.name" class="hf-input" name="name" placeholder="e.g. Pruning Shears" />
      <p v-if="submitted && errors.name" class="hf-form-error">{{ errors.name }}</p>
    </label>

    <label class="field">
      <span>Category</span>
      <select v-model="form.category" class="hf-select" name="category">
        <option v-for="cat in CATEGORIES" :key="cat" :value="cat">{{ cat }}</option>
      </select>
    </label>

    <div class="row">
      <label class="field">
        <span>Price ($)</span>
        <input
          v-model.number="form.price"
          class="hf-input"
          name="price"
          type="number"
          min="0.01"
          step="0.01"
        />
        <p v-if="submitted && errors.price" class="hf-form-error">{{ errors.price }}</p>
      </label>

      <label class="field">
        <span>Stock</span>
        <input v-model.number="form.stock" class="hf-input" name="stock" type="number" min="0" />
        <p v-if="submitted && errors.stock" class="hf-form-error">{{ errors.stock }}</p>
      </label>
    </div>

    <label class="field">
      <span>Description</span>
      <textarea v-model="form.description" class="hf-textarea" name="description" rows="3" />
      <p v-if="submitted && errors.description" class="hf-form-error">{{ errors.description }}</p>
    </label>

    <label class="field">
      <span>Usage instructions</span>
      <textarea
        v-model="form.usageInstructions"
        class="hf-textarea"
        name="usageInstructions"
        rows="2"
      />
      <p v-if="submitted && errors.usageInstructions" class="hf-form-error">
        {{ errors.usageInstructions }}
      </p>
    </label>

    <div class="actions">
      <button type="submit" class="hf-btn hf-btn--dark" :disabled="pending">
        {{ pending ? 'Saving...' : 'Create Listing' }}
      </button>
    </div>
  </form>
</template>

<style scoped>
.form-card {
  border-color: var(--hf-border-strong);
  display: flex;
  flex-direction: column;
  gap: 14px;
  max-width: 600px;
}

.row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-weight: 600;
  font-size: 0.85rem;
}

.actions {
  padding-top: 6px;
}

@media (max-width: 520px) {
  .row {
    grid-template-columns: 1fr;
  }
}
</style>
