import { isDueThisWeek, isDueToday, isOverdue } from '@/lib/utils'
import type { BoardFilters, Card } from '@/types'

export function isCardVisible(card: Card, filters: BoardFilters): boolean {
  const query = filters.query.trim().toLowerCase()
  if (query) {
    const inTitle = card.title.toLowerCase().includes(query)
    const inDescription = card.description.toLowerCase().includes(query)
    if (!inTitle && !inDescription) return false
  }

  if (filters.priority !== 'any' && card.priority !== filters.priority) return false
  if (filters.label !== 'any' && !card.labels.includes(filters.label)) return false
  if (filters.listId !== 'any' && card.list_id !== filters.listId) return false

  switch (filters.due) {
    case 'overdue':
      if (!isOverdue(card.due_date)) return false
      break
    case 'today':
      if (!isDueToday(card.due_date)) return false
      break
    case 'week':
      if (!isDueThisWeek(card.due_date)) return false
      break
    case 'no_date':
      if (card.due_date) return false
      break
    default:
      break
  }

  return true
}

export function hasActiveFilters(filters: BoardFilters): boolean {
  return (
    filters.query.trim() !== '' ||
    filters.priority !== 'any' ||
    filters.label !== 'any' ||
    filters.due !== 'any' ||
    filters.listId !== 'any'
  )
}
