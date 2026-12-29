export type Priority = 'low' | 'medium' | 'high'

export interface Profile {
  id: string
  full_name: string
  email: string
  created_at: string
}

export interface Board {
  id: string
  user_id: string
  title: string
  description: string
  background: string
  created_at: string
  updated_at: string
}

export interface TaskList {
  id: string
  board_id: string
  title: string
  position: number
  created_at: string
}

export interface Card {
  id: string
  list_id: string
  title: string
  description: string
  priority: Priority
  due_date: string | null
  labels: string[]
  assignee: string | null
  position: number
  created_at: string
  updated_at: string
}

export interface ActivityLog {
  id: string
  board_id: string
  card_id: string | null
  user_id: string
  action: string
  created_at: string
}

export interface BoardInput {
  title: string
  description: string
  background: string
}

export interface CardInput {
  title: string
  description: string
  priority: Priority
  due_date: string | null
  labels: string[]
  assignee: string | null
}

export interface BoardWithStats extends Board {
  listCount: number
  cardCount: number
  overdueCount: number
}

export type DueFilter = 'any' | 'overdue' | 'today' | 'week' | 'no_date'

export interface BoardFilters {
  query: string
  priority: Priority | 'any'
  label: string | 'any'
  due: DueFilter
  listId: string | 'any'
}

export const EMPTY_FILTERS: BoardFilters = {
  query: '',
  priority: 'any',
  label: 'any',
  due: 'any',
  listId: 'any',
}
