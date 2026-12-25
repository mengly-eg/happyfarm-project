import { request } from './http'
import type { User } from '../types'

export const usersApi = {
  list: () => request<User[]>('/users'),
  get: (id: number) => request<User>(`/users/${id}`),
}
