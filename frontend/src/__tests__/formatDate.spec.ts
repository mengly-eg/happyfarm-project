import { describe, expect, it } from 'vitest'
import { formatDate } from '../utils/formatDate'

describe('formatDate', () => {
  it('formats YYYY-MM-DD strings as DD-MM-YYYY', () => {
    expect(formatDate('2026-10-15')).toBe('15-10-2026')
    expect(formatDate('2026-01-05')).toBe('05-01-2026')
  })

  it('handles full ISO timestamps', () => {
    expect(formatDate('2026-10-15T09:30:00Z')).toBe('15-10-2026')
  })

  it('returns unrecognized strings unchanged', () => {
    expect(formatDate('')).toBe('')
    expect(formatDate('invalid')).toBe('invalid')
  })
})
