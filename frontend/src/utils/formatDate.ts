/**
 * Format an ISO date string (YYYY-MM-DD or full ISO timestamp) as DD-MM-YYYY.
 * Storage and API payloads remain ISO YYYY-MM-DD for reliable sorting and parsing.
 */
export function formatDate(value: string): string {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!match) return value
  const [, year, month, day] = match
  return `${day}-${month}-${year}`
}
