import type { ProductCategory } from '../types'
import type { IconName } from '../components/AppIcon.vue'

export function categoryIcon(category: ProductCategory): IconName {
  switch (category) {
    case 'Hand Tools':
      return 'wrench'
    case 'Power Tools':
      return 'zap'
    case 'Irrigation':
      return 'droplet'
    case 'Seeds & Fertilizers':
      return 'leaf'
    case 'Pest Control':
      return 'shield'
    case 'Storage & Transport':
      return 'package'
    default:
      return 'tag'
  }
}

export function formatCurrency(value: number): string {
  return Number.isInteger(value) ? `$${value}` : `$${value.toFixed(2)}`
}
