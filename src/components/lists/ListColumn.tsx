import type { HTMLAttributes } from 'react'
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Plus } from 'lucide-react'
import { SortableCard } from '@/components/cards/CardItem'
import { ListHeader } from '@/components/lists/ListHeader'
import { cn } from '@/lib/utils'
import { isCompletionList } from '@/utils/order'
import type { Card, TaskList } from '@/types'

interface ListColumnProps {
  list: TaskList
  cards: Card[]
  totalCount: number
  filtersActive: boolean
  dragDisabled: boolean
  onOpenCard: (card: Card) => void
  onAddCard: (listId: string) => void
  onRename: (listId: string, title: string) => Promise<boolean>
  onDelete: (list: TaskList) => void
  onMove: (listId: string, direction: -1 | 1) => void
  canMoveLeft: boolean
  canMoveRight: boolean
}

export function ListColumn({
  list,
  cards,
  totalCount,
  filtersActive,
  dragDisabled,
  onOpenCard,
  onAddCard,
  onRename,
  onDelete,
  onMove,
  canMoveLeft,
  canMoveRight,
}: ListColumnProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: list.id,
    data: { type: 'list' },
    disabled: { draggable: dragDisabled, droppable: false },
  })

  const isDoneList = isCompletionList(list.title)

  return (
    <section
      ref={setNodeRef}
      aria-label={`List ${list.title}`}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        'stage-column flex max-h-full w-[85vw] max-w-[19rem] shrink-0 flex-col rounded-2xl bg-slate-100/90 ring-1 ring-slate-200/80 sm:w-80',
        isDragging && 'z-20 opacity-80 shadow-lift',
      )}
    >
      <ListHeader
        list={list}
        count={cards.length}
        totalCount={totalCount}
        filtersActive={filtersActive}
        dragDisabled={dragDisabled}
        isDoneList={isDoneList}
        dragHandleProps={{ ...attributes, ...listeners } as HTMLAttributes<HTMLElement>}
        onRename={(title) => onRename(list.id, title)}
        onMove={(direction) => onMove(list.id, direction)}
        onDelete={() => onDelete(list)}
        canMoveLeft={canMoveLeft}
        canMoveRight={canMoveRight}
      />

      <div className="kanban-scroll flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto px-2.5 pb-1">
        <SortableContext
          items={cards.map((card) => card.id)}
          strategy={verticalListSortingStrategy}
        >
          {cards.map((card) => (
            <SortableCard
              key={card.id}
              card={card}
              isDone={isDoneList}
              dragDisabled={dragDisabled}
              onOpen={onOpenCard}
            />
          ))}
        </SortableContext>

        {cards.length === 0 && (
          <div className="flex min-h-[4.5rem] items-center justify-center rounded-xl border border-dashed border-slate-300 px-3 py-4 text-center text-xs leading-relaxed font-medium text-slate-500">
            {filtersActive
              ? 'No cards in this list match the filters.'
              : 'No cards yet. Drop a card here or add one below.'}
          </div>
        )}
      </div>

      <div className="shrink-0 p-2.5 pt-2">
        <button
          type="button"
          onClick={() => onAddCard(list.id)}
          className="flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-white hover:text-ink focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add a card
        </button>
      </div>
    </section>
  )
}
