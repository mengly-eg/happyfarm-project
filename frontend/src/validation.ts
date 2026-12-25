import type { BatchInput, FormErrors, ProductInput, QualityCheckInput } from './types'

export function validateBatch(form: BatchInput): FormErrors<BatchInput> {
  const errors: FormErrors<BatchInput> = {}
  if (form.name.trim().length < 2) {
    errors.name = 'Batch name must be at least 2 characters.'
  }
  if (!Number.isFinite(form.quantity) || form.quantity <= 0) {
    errors.quantity = 'Quantity must be greater than 0.'
  }
  if (form.unit.trim() === '') {
    errors.unit = 'Unit is required (e.g. kg, crates).'
  }
  const harvest = new Date(form.harvestDate)
  if (form.harvestDate === '' || Number.isNaN(harvest.getTime())) {
    errors.harvestDate = 'Choose a valid harvest date.'
  }
  if (!Number.isInteger(form.expectedShelfLifeDays) || form.expectedShelfLifeDays < 1) {
    errors.expectedShelfLifeDays = 'Shelf life must be a whole number of at least 1 day.'
  } else if (form.expectedShelfLifeDays > 3650) {
    errors.expectedShelfLifeDays = 'Shelf life cannot exceed 3650 days.'
  }
  if (form.storageLocation.length > 100) {
    errors.storageLocation = 'Keep storage location under 100 characters.'
  }
  return errors
}

export function validateQualityCheck(form: QualityCheckInput): FormErrors<QualityCheckInput> {
  const errors: FormErrors<QualityCheckInput> = {}
  const inspected = new Date(form.inspectionDate)
  if (form.inspectionDate === '' || Number.isNaN(inspected.getTime())) {
    errors.inspectionDate = 'Choose a valid inspection date.'
  }
  if (!Number.isInteger(form.qualityScore) || form.qualityScore < 1 || form.qualityScore > 10) {
    errors.qualityScore = 'Quality score must be a whole number from 1 to 10.'
  }
  if (form.condition.trim() === '') {
    errors.condition = 'Condition summary is required.'
  }
  if (form.notes.length > 300) {
    errors.notes = 'Keep notes under 300 characters.'
  }
  return errors
}

export function validateProduct(form: ProductInput): FormErrors<ProductInput> {
  const errors: FormErrors<ProductInput> = {}
  if (form.name.trim().length < 3) {
    errors.name = 'Product name must be at least 3 characters.'
  }
  if (form.description.trim().length < 10) {
    errors.description = 'Description must be at least 10 characters.'
  } else if (form.description.length > 500) {
    errors.description = 'Keep description under 500 characters.'
  }
  if (!Number.isFinite(form.price) || form.price <= 0) {
    errors.price = 'Price must be greater than 0.'
  }
  if (!Number.isInteger(form.stock) || form.stock < 0) {
    errors.stock = 'Stock must be a whole number of at least 0.'
  }
  if (form.usageInstructions.trim().length < 5) {
    errors.usageInstructions = 'Usage instructions must be at least 5 characters.'
  }
  return errors
}

export const hasErrors = (errors: object) => Object.keys(errors).length > 0
