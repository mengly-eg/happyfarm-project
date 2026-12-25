import { describe, expect, it } from 'vitest'
import { hasErrors, validateBatch, validateProduct, validateQualityCheck } from '../validation'

describe('validation', () => {
  it('validates batch fields and returns clear messages', () => {
    const invalid = validateBatch({
      name: 'A',
      quantity: 0,
      unit: '',
      harvestDate: '',
      expectedShelfLifeDays: 0,
      storageLocation: '',
    })
    expect(hasErrors(invalid)).toBe(true)
    expect(invalid.name).toBeDefined()
    expect(invalid.quantity).toBeDefined()
    expect(invalid.unit).toBeDefined()
    expect(invalid.harvestDate).toBeDefined()
    expect(invalid.expectedShelfLifeDays).toBeDefined()

    const valid = validateBatch({
      name: 'Jasmine Rice',
      quantity: 100,
      unit: 'kg',
      harvestDate: '2026-10-15',
      expectedShelfLifeDays: 30,
      storageLocation: 'Barn 1',
    })
    expect(hasErrors(valid)).toBe(false)
  })

  it('validates quality check score bounds (1-10)', () => {
    const invalid = validateQualityCheck({
      inspectionDate: '2026-10-18',
      qualityScore: 11,
      condition: 'Good',
      notes: '',
    })
    expect(invalid.qualityScore).toContain('1 to 10')

    const valid = validateQualityCheck({
      inspectionDate: '2026-10-18',
      qualityScore: 8,
      condition: 'Good',
      notes: 'Clean and dry',
    })
    expect(hasErrors(valid)).toBe(false)
  })

  it('validates equipment product fields', () => {
    const invalid = validateProduct({
      name: 'Ho',
      description: 'Short',
      category: 'Hand Tools',
      price: -5,
      stock: -1,
      usageInstructions: 'Use',
    })
    expect(invalid.name).toBeDefined()
    expect(invalid.description).toBeDefined()
    expect(invalid.price).toBeDefined()
    expect(invalid.stock).toBeDefined()
    expect(invalid.usageInstructions).toBeDefined()
  })
})
