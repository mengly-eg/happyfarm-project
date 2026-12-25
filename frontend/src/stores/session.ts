import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Role } from '../types'

// Week 5 stand-in for login: switch roles in the navbar. Real auth comes in week 8.
export const useSessionStore = defineStore('session', () => {
  const role = ref<Role>('farmer')
  const isFarmer = computed(() => role.value === 'farmer')
  const isSeller = computed(() => role.value === 'seller')
  const currentUserId = computed(() => (role.value === 'farmer' ? 1 : 2))

  function setRole(nextRole: Role) {
    role.value = nextRole
  }

  return { role, isFarmer, isSeller, currentUserId, setRole }
})
