import { Search, X } from 'lucide-react'
import { Button } from '@/components/common/Button'
import { LABELS, PRIORITIES } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { hasActiveFilters } from '@/utils/filters'
import type { BoardFilters, DueFilter, Priority, TaskList } from '@/types'

interface BoardToolbarProps {
  filters: BoardFilters
  onChange: (next: BoardFilters) => void
  onReset: () => void
  lists: TaskList[]
  visibleCount: number
  totalCount: number
}

const SELECT_CLASS =
  'h-10 cursor-pointer rounded-xl border border-line bg-white px-3 text-sm font-medium text-ink transition-colors hover:border-brand-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/25 focus:outline-none'

export function BoardToolbar({
  filters,
  onChange,
  onReset,
  lists,
  visibleCount,
  totalCount,
}: BoardToolbarProps) {
  const active = hasActiveFilters(filters)

  return (
    <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
      <div className="relative w-full xl:max-w-xs">
        <label htmlFor="card-search" className="sr-only">
          Search cards
        </label>
        <Search
          className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          id="card-search"
          type="search"
          value={filters.query}
          onChange={(event) => onChange({ ...filters, query: event.target.value })}
          placeholder="Search cards by title or description..."
          className="field-input h-10 py-2 pr-9 pl-9 text-sm"
        />
        {filters.query && (
          <button
            type="button"
            onClick={() => onChange({ ...filters, query: '' })}
            aria-label="Clear card search"
            className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-brand-50 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          aria-label="Filter by priority"
          value={filters.priority}
          onChange={(event) =>
            onChange({ ...filters, priority: event.target.value as Priority | 'any' })
          }
          className={cn(SELECT_CLASS, filters.priority !== 'any' && 'border-brand-400 bg-brand-50')}
        >
          <option value="any">Any priority</option>
          {PRIORITIES.map((priority) => (
            <option key={priority.value} value={priority.value}>
              {priority.label} priority
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by label"
          value={filters.label}
          onChange={(event) => onChange({ ...filters, label: event.target.value })}
          className={cn(SELECT_CLASS, filters.label !== 'any' && 'border-brand-400 bg-brand-50')}
        >
          <option value="any">Any label</option>
          {LABELS.map((label) => (
            <option key={label.id} value={label.id}>
              {label.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by due date"
          value={filters.due}
          onChange={(event) => onChange({ ...filters, due: event.target.value as DueFilter })}
          className={cn(SELECT_CLASS, filters.due !== 'any' && 'border-brand-400 bg-brand-50')}
        >
          <option value="any">Any due date</option>
          <option value="overdue">Overdue</option>
          <option value="today">Due today</option>
          <option value="week">Next 7 days</option>
          <option value="no_date">No due date</option>
        </select>

        <select
          aria-label="Filter by list"
          value={filters.listId}
          onChange={(event) => onChange({ ...filters, listId: event.target.value })}
          className={cn(SELECT_CLASS, filters.listId !== 'any' && 'border-brand-400 bg-brand-50')}
        >
          <option value="any">All lists</option>
          {lists.map((list) => (
            <option key={list.id} value={list.id}>
              {list.title}
            </option>
          ))}
        </select>

        {active && (
          <Button variant="ghost" size="sm" onClick={onReset}>
            <X className="h-4 w-4" aria-hidden="true" />
            Clear filters
          </Button>
        )}
      </div>

      <p
        role="status"
        aria-live="polite"
        className="text-xs font-semibold text-muted xl:ml-auto xl:shrink-0"
      >
        {active
          ? `Showing ${visibleCount} of ${totalCount} cards`
          : `${totalCount} ${totalCount === 1 ? 'card' : 'cards'}`}
      </p>
    </div>
  )
}
