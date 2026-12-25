<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import type { QualityCheckInput } from '../types'
import { hasErrors, validateQualityCheck } from '../validation'

defineProps<{ pending?: boolean }>()
const emit = defineEmits<{ submit: [input: QualityCheckInput] }>()

const today = new Date().toISOString().slice(0, 10)
const form = reactive<QualityCheckInput>({
  inspectionDate: today,
  qualityScore: 8,
  condition: 'Good',
  notes: '',
})
const submitted = ref(false)

const input = computed<QualityCheckInput>(() => ({
  ...form,
  condition: form.condition.trim(),
  notes: form.notes.trim(),
}))

const errors = computed(() => validateQualityCheck(input.value))

function onSubmit() {
  submitted.value = true
  if (!hasErrors(errors.value)) {
    emit('submit', input.value)
    form.notes = ''
    submitted.value = false
  }
}
</script>

<template>
  <form novalidate class="hf-card qc-form" @submit.prevent="onSubmit">
    <h2 class="hf-card-title">Record Quality Check</h2>

    <div class="row">
      <label class="field">
        <span>Inspection date</span>
        <input v-model="form.inspectionDate" class="hf-input" name="inspectionDate" type="date" />
        <p v-if="submitted && errors.inspectionDate" class="hf-form-error">
          {{ errors.inspectionDate }}
        </p>
      </label>

      <label class="field">
        <span>Quality score (1–10)</span>
        <input
          v-model.number="form.qualityScore"
          class="hf-input"
          name="qualityScore"
          type="number"
          min="1"
          max="10"
        />
        <p v-if="submitted && errors.qualityScore" class="hf-form-error">
          {{ errors.qualityScore }}
        </p>
      </label>
    </div>

    <label class="field">
      <span>Condition summary</span>
      <select v-model="form.condition" class="hf-select" name="condition">
        <option value="Good">Good</option>
        <option value="Acceptable">Acceptable</option>
        <option value="Poor">Poor</option>
      </select>
      <p v-if="submitted && errors.condition" class="hf-form-error">{{ errors.condition }}</p>
    </label>

    <label class="field">
      <span>Notes (optional)</span>
      <textarea
        v-model="form.notes"
        class="hf-textarea"
        name="notes"
        rows="2"
        placeholder="Observations, moisture, bruising..."
      />
      <p v-if="submitted && errors.notes" class="hf-form-error">{{ errors.notes }}</p>
    </label>

    <div class="actions">
      <button type="submit" class="hf-btn hf-btn--dark hf-btn--full" :disabled="pending">
        {{ pending ? 'Saving...' : 'Add Quality Check' }}
      </button>
    </div>
  </form>
</template>

<style scoped>
.qc-form {
  border-color: var(--hf-border-strong);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-weight: 600;
  font-size: 0.84rem;
}

.actions {
  padding-top: 4px;
}

@media (max-width: 520px) {
  .row {
    grid-template-columns: 1fr;
  }
}
</style>
