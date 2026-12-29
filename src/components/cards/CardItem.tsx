import type { CSSProperties, KeyboardEvent, MouseEvent } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { AlertCircle, CalendarDays, CheckCircle2, Maximize2, UserRound } from 'lucide-react'
import { LABEL_MAP, PRIORITY_MAP } from '@/lib/constants'
import { isDueToday, isOverdue, formatDueDate, cn } from '@/lib/utils'
import type { Card } from '@/types'

/** Presentational card face. Used inside the sortable item and in DragOverlay. */
export function CardPreview({
  card,
  isDone = false,
  onOpen,
  className,
  style,
}: {
  card: Card
  isDone?: boolean
  onOpen?: (card: Card) => void
  className?: string
  style?: CSSProperties
}) {
  const priority = PRIORITY_MAP[card.priority] ?? PRIORITY_MAP.medium
  const overdue = !isDone && isOverdue(card.due_date)
  const dueToday = !isDone && isDueToday(card.due_date)

  return (
    <div
      style={style}
      className={cn(
        'group/card relative rounded-xl bg-white p-3.5 text-left shadow-card ring-1 transition-shadow duration-150',
        isDone ? 'ring-emerald-200' : 'ring-slate-200/80 hover:shadow-lift hover:ring-brand-200',
        className,
      )}
    >
      {card.labels.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {card.labels.map((labelId) => {
            const label = LABEL_MAP[labelId]
            if (!label) return null
            return (
              <span
                key={labelId}
                className={cn(
                  'inline-flex items-center rounded-md border px-1.5 py-0.5 text-[11px] leading-none font-semibold',
                  label.chipClass,
                )}
              >
                {label.name}
              </span>
            )
          })}
        </div>
      )}

      <div className="flex items-start justify-between gap-2">
        <h3 className="min-w-0 text-sm leading-snug font-semibold break-words text-ink">
          {isDone && (
            <CheckCircle2
              className="mr-1 inline h-4 w-4 -translate-y-px text-emerald-600"
              aria-label="Completed"
            />
          )}
          {card.title}
        </h3>
        {onOpen && (
          <button
            type="button"
            aria-label={`Open task details: ${card.title}`}
            onPointerDown={(event) => event.stopPropagation()}
            onClick={(event) => {
              event.stopPropagation()
              onOpen(card)
            }}
            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 opacity-100 transition-colors hover:bg-brand-50 hover:text-brand-600 focus-visible:ring-2 focus-visible:ring-brand-500 sm:opacity-0 sm:group-hover/card:opacity-100 sm:group-focus-within/card:opacity-100"
          >
            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {card.description.trim() && (
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">{card.description}</p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span
          className={cn(
            'inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] leading-none font-semibold',
            priority.chipClass,
          )}
        >
          <span className={cn('h-1.5 w-1.5 rounded-full', priority.dotClass)} aria-hidden="true" />
          {priority.label}
        </span>

        {card.due_date && (
          <span
            title={`Due ${card.due_date}`}
            className={cn(
              'inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] leading-none font-semibold',
              overdue
                ? 'border-red-200 bg-red-50 text-red-700'
                : dueToday
                  ? 'border-amber-200 bg-amber-50 text-amber-800'
                  : 'border-slate-200 bg-slate-50 text-slate-600',
            )}
          >
            {overdue ? (
              <AlertCircle className="h-3 w-3" aria-hidden="true" />
            ) : (
              <CalendarDays className="h-3 w-3" aria-hidden="true" />
            )}
            {overdue ? `Overdue · ${formatDueDate(card.due_date)}` : formatDueDate(card.due_date)}
          </span>
        )}

        {card.assignee && (
          <span
            className="inline-flex max-w-[9rem] items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] leading-none font-semibold text-slate-600"
            title={`Assigned to ${card.assignee}`}
          >
            <UserRound className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span className="truncate">{card.assignee}</span>
          </span>
        )}
      </div>
    </div>
  )
}

interface SortableCardProps {
  card: Card
  isDone: boolean
  dragDisabled: boolean
  onOpen: (card: Card) => void
}

export function SortableCard({ card, isDone, dragDisabled, onOpen }: SortableCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: card.id,
    data: { type: 'card', listId: card.list_id },
    disabled: dragDisabled,
  })

  const style: CSSProperties = {
    transform: CSS.Translate.toString(transform),
    transition,
  }

  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    // Ignore clicks that end a drag gesture, and clicks on inner buttons.
    if (isDragging) return
    if ((event.target as HTMLElement).closest('button')) return
    onOpen(card)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const dragKeyDown = listeners?.onKeyDown
    if (typeof dragKeyDown === 'function') dragKeyDown(event)
    // Space lifts the card for keyboard drag (dnd-kit). Enter opens details.
    if (event.key === 'Enter' && !dragDisabled) {
      event.preventDefault()
      onOpen(card)
    }
  }

  return (
    <div ref={setNodeRef} style={style} className={cn('relative', isDragging && 'z-10 opacity-40')}>
      <div
        {...attributes}
        {...listeners}
        role="group"
        tabIndex={0}
        aria-roledescription="draggable task card"
        aria-label={`Task: ${card.title}. Press Space to pick up and move, or press Enter to open details.`}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        className="stage-card cursor-grab touch-manipulation rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 active:cursor-grabbing"
      >
        <CardPreview card={card} isDone={isDone} onOpen={onOpen} />
      </div>
    </div>
  )
}
