<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import type { BatchInput } from '../types'
import { hasErrors, validateBatch } from '../validation'

defineProps<{ pending?: boolean }>()
const emit = defineEmits<{ submit: [input: BatchInput] }>()

const today = new Date().toISOString().slice(0, 10)
const form = reactive<BatchInput>({
  name: '',
  quantity: 10,
  unit: 'kg',
  harvestDate: today,
  expectedShelfLifeDays: 14,
  storageLocation: '',
})
const submitted = ref(false)

const input = computed<BatchInput>(() => ({
  ...form,
  name: form.name.trim(),
  unit: form.unit.trim(),
  storageLocation: form.storageLocation.trim(),
}))

const errors = computed(() => validateBatch(input.value))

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
      <span>Batch name</span>
      <input
        v-model="form.name"
        class="hf-input"
        name="name"
        placeholder="e.g. Jasmine Rice – Batch B"
      />
      <p v-if="submitted && errors.name" class="hf-form-error">{{ errors.name }}</p>
    </label>

    <div class="row">
      <label class="field">
        <span>Quantity</span>
        <input
          v-model.number="form.quantity"
          class="hf-input"
          name="quantity"
          type="number"
          min="1"
          step="any"
        />
        <p v-if="submitted && errors.quantity" class="hf-form-error">{{ errors.quantity }}</p>
      </label>

      <label class="field">
        <span>Unit</span>
        <input v-model="form.unit" class="hf-input" name="unit" placeholder="kg, crates..." />
        <p v-if="submitted && errors.unit" class="hf-form-error">{{ errors.unit }}</p>
      </label>
    </div>

    <div class="row">
      <label class="field">
        <span>Harvest date</span>
        <input v-model="form.harvestDate" class="hf-input" name="harvestDate" type="date" />
        <p v-if="submitted && errors.harvestDate" class="hf-form-error">{{ errors.harvestDate }}</p>
      </label>

      <label class="field">
        <span>Expected shelf life (days)</span>
        <input
          v-model.number="form.expectedShelfLifeDays"
          class="hf-input"
          name="expectedShelfLifeDays"
          type="number"
          min="1"
        />
        <p v-if="submitted && errors.expectedShelfLifeDays" class="hf-form-error">
          {{ errors.expectedShelfLifeDays }}
        </p>
      </label>
    </div>

    <label class="field">
      <span>Storage location (optional)</span>
      <input
        v-model="form.storageLocation"
        class="hf-input"
        name="storageLocation"
        placeholder="e.g. Cold Room A"
      />
      <p v-if="submitted && errors.storageLocation" class="hf-form-error">
        {{ errors.storageLocation }}
      </p>
    </label>

    <div class="actions">
      <button type="submit" class="hf-btn hf-btn--dark" :disabled="pending">
        {{ pending ? 'Saving...' : 'Create Batch' }}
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
