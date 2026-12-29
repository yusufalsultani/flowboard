import { useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MeasuringStrategy,
  PointerSensor,
  TouchSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  horizontalListSortingStrategy,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable'
import { AlertCircle, ArrowLeft, History, Info, Layers, RefreshCw, Settings2 } from 'lucide-react'
import { toast } from 'sonner'
import { ActivityPanel } from '@/components/board/ActivityPanel'
import { BoardToolbar } from '@/components/board/BoardToolbar'
import { BoardFormModal } from '@/components/boards/BoardFormModal'
import { CardPreview } from '@/components/cards/CardItem'
import { CardModal } from '@/components/cards/CardModal'
import { Button } from '@/components/common/Button'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { AddListForm } from '@/components/lists/AddListForm'
import { ListColumn } from '@/components/lists/ListColumn'
import { useBoard } from '@/hooks/useBoard'
import { getBackground } from '@/lib/constants'
import { cn } from '@/lib/utils'
import {
  cardOrderChanged,
  groupCardsByList,
  isCompletionList,
  moveCardBetweenLists,
  moveItem,
  normalizeAllCards,
  normalizeLists,
  sortCards,
} from '@/utils/order'
import { hasActiveFilters, isCardVisible } from '@/utils/filters'
import {
  EMPTY_FILTERS,
  type BoardFilters,
  type BoardInput,
  type Card,
  type CardInput,
  type TaskList,
} from '@/types'

function BoardSkeleton() {
  return (
    <div className="flex h-dvh flex-col bg-canvas" aria-busy="true" aria-label="Loading board">
      <div className="h-28 shrink-0 animate-pulse bg-brand-200" />
      <div className="shrink-0 border-b border-line bg-white px-4 py-3 sm:px-6">
        <div className="h-10 w-full max-w-md animate-pulse rounded-xl bg-slate-100" />
      </div>
      <div className="flex gap-4 overflow-hidden px-4 py-5 sm:px-6">
        {[0, 1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-72 w-[85vw] max-w-[19rem] shrink-0 animate-pulse rounded-2xl bg-slate-200/70 sm:w-80"
          />
        ))}
      </div>
    </div>
  )
}

export default function BoardPage() {
  const { boardId } = useParams<{ boardId: string }>()
  const {
    board,
    lists,
    cards,
    activities,
    loading,
    error,
    reload,
    editBoard,
    setCards,
    restoreOrder,
    addList,
    renameListById,
    removeList,
    addCard,
    editCard,
    removeCard,
    persistOrder,
  } = useBoard(boardId)

  const [filters, setFilters] = useState<BoardFilters>(EMPTY_FILTERS)
  const filtersActive = hasActiveFilters(filters)

  const [stage3d, setStage3d] = useState<boolean>(() => {
    try {
      return localStorage.getItem('flowboard:stage3d') === '1'
    } catch {
      return false
    }
  })

  const toggleStage3d = () => {
    setStage3d((previous) => {
      const next = !previous
      try {
        localStorage.setItem('flowboard:stage3d', next ? '1' : '0')
      } catch {
        // Storage can be blocked. The toggle still works for this visit.
      }
      return next
    })
  }

  const [activeCardId, setActiveCardId] = useState<string | null>(null)
  const [createInListId, setCreateInListId] = useState<string | null>(null)
  const [editingBoard, setEditingBoard] = useState(false)
  const [activityOpen, setActivityOpen] = useState(false)
  const [deletingCard, setDeletingCard] = useState<Card | null>(null)
  const [deletingCardBusy, setDeletingCardBusy] = useState(false)
  const [deletingList, setDeletingList] = useState<TaskList | null>(null)
  const [deletingListBusy, setDeletingListBusy] = useState(false)

  const [dragActive, setDragActive] = useState<{ type: 'card' | 'list'; id: string } | null>(null)
  const dragSnapshot = useRef<{ lists: TaskList[]; cards: Card[] } | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
      keyboardCodes: { start: ['Space'], cancel: ['Escape'], end: ['Space', 'Enter'] },
    }),
  )

  const groupedCards = useMemo(() => groupCardsByList(cards), [cards])

  const visibleLists = useMemo(
    () => (filters.listId === 'any' ? lists : lists.filter((list) => list.id === filters.listId)),
    [lists, filters.listId],
  )

  const visibleByList = useMemo(() => {
    const result: Record<string, Card[]> = {}
    for (const list of visibleLists) {
      const all = groupedCards[list.id] ?? []
      result[list.id] = filtersActive ? all.filter((card) => isCardVisible(card, filters)) : all
    }
    return result
  }, [visibleLists, groupedCards, filters, filtersActive])

  const totalVisible = useMemo(
    () => Object.values(visibleByList).reduce((total, listCards) => total + listCards.length, 0),
    [visibleByList],
  )

  const activeCard = activeCardId ? (cards.find((card) => card.id === activeCardId) ?? null) : null
  const createList = createInListId ? (lists.find((list) => list.id === createInListId) ?? null) : null

  const activeDragCard =
    dragActive?.type === 'card' ? (cards.find((card) => card.id === dragActive.id) ?? null) : null
  const activeDragList =
    dragActive?.type === 'list' ? (lists.find((list) => list.id === dragActive.id) ?? null) : null

  const findContainer = (id: string): string | null => {
    if (lists.some((list) => list.id === id)) return id
    return cards.find((card) => card.id === id)?.list_id ?? null
  }

  const handleDragStart = (event: DragStartEvent) => {
    if (filtersActive) return
    const type = event.active.data.current?.type === 'list' ? 'list' : 'card'
    dragSnapshot.current = { lists, cards }
    setDragActive({ type, id: String(event.active.id) })
  }

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event
    if (!over) return
    if (active.data.current?.type === 'list') return

    const activeId = String(active.id)
    const overId = String(over.id)
    const activeContainer = findContainer(activeId)
    const overContainer = findContainer(overId)
    if (!activeContainer || !overContainer || activeContainer === overContainer) return

    setCards((previous) => moveCardBetweenLists(previous, activeId, overId, overContainer))
  }

  const handleDragCancel = () => {
    if (dragSnapshot.current) restoreOrder(dragSnapshot.current)
    dragSnapshot.current = null
    setDragActive(null)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    const snapshot = dragSnapshot.current
    dragSnapshot.current = null
    setDragActive(null)
    if (!snapshot) return

    if (!over) {
      restoreOrder(snapshot)
      return
    }

    const activeId = String(active.id)
    const overId = String(over.id)
    const activeType = active.data.current?.type === 'list' ? 'list' : 'card'

    if (activeType === 'list') {
      const from = lists.findIndex((list) => list.id === activeId)
      const targetId = lists.some((list) => list.id === overId)
        ? overId
        : cards.find((card) => card.id === overId)?.list_id
      const to = lists.findIndex((list) => list.id === targetId)
      if (from === -1 || to === -1 || from === to) {
        restoreOrder(snapshot)
        return
      }
      const nextLists = normalizeLists(moveItem(lists, from, to))
      void persistOrder(nextLists, cards, { type: 'list' }, snapshot)
      return
    }

    const activeContainer = findContainer(activeId)
    const overContainer = findContainer(overId)
    if (!activeContainer || !overContainer) {
      restoreOrder(snapshot)
      return
    }

    const targetListId = overContainer
    const listCards = sortCards(cards.filter((card) => card.list_id === targetListId))
    const oldIndex = listCards.findIndex((card) => card.id === activeId)
    if (oldIndex === -1) {
      restoreOrder(snapshot)
      return
    }

    let newIndex =
      overId === targetListId
        ? listCards.length - 1
        : listCards.findIndex((card) => card.id === overId)
    if (newIndex === -1) newIndex = listCards.length - 1

    let nextCards = cards
    if (oldIndex !== newIndex) {
      const moved = moveItem(listCards, oldIndex, newIndex)
      const positions = new Map(moved.map((card, index) => [card.id, index]))
      nextCards = cards.map((card) =>
        card.list_id === targetListId
          ? { ...card, position: positions.get(card.id) ?? card.position }
          : card,
      )
    }
    nextCards = normalizeAllCards(nextCards)

    const before = snapshot.cards.find((card) => card.id === activeId)
    const after = nextCards.find((card) => card.id === activeId)
    if (!before || !after) {
      restoreOrder(snapshot)
      return
    }

    if (before.list_id === after.list_id && !cardOrderChanged(snapshot.cards, nextCards)) {
      restoreOrder(snapshot)
      return
    }

    const wasDone = isCompletionList(lists.find((list) => list.id === before.list_id)?.title)
    const isDone = isCompletionList(lists.find((list) => list.id === after.list_id)?.title)

    void persistOrder(
      lists,
      nextCards,
      { type: 'card', cardId: activeId, completed: isDone && !wasDone },
      snapshot,
    )
  }

  const handleMoveList = (listId: string, direction: -1 | 1) => {
    const from = lists.findIndex((list) => list.id === listId)
    const to = from + direction
    if (from === -1 || to < 0 || to >= lists.length) return
    const nextLists = normalizeLists(moveItem(lists, from, to))
    void persistOrder(nextLists, cards, { type: 'list' })
  }

  const handleCreateCard = async (input: CardInput): Promise<boolean> => {
    if (!createInListId) return false
    const card = await addCard(createInListId, input)
    if (!card) return false
    toast.success('Task created.')
    setCreateInListId(null)
    return true
  }

  const handleEditCard = async (input: CardInput): Promise<boolean> => {
    if (!activeCard) return false
    const ok = await editCard(activeCard.id, input)
    if (!ok) return false
    toast.success('Task saved.')
    setActiveCardId(null)
    return true
  }

  const handleConfirmDeleteCard = async () => {
    if (!deletingCard) return
    setDeletingCardBusy(true)
    const ok = await removeCard(deletingCard.id)
    setDeletingCardBusy(false)
    if (ok) {
      toast.success('Task deleted.')
      setDeletingCard(null)
    }
  }

  const handleConfirmDeleteList = async () => {
    if (!deletingList) return
    setDeletingListBusy(true)
    const ok = await removeList(deletingList.id)
    setDeletingListBusy(false)
    if (ok) {
      toast.success('List deleted.')
      setDeletingList(null)
    }
  }

  const handleEditBoard = async (input: BoardInput): Promise<boolean> => {
    const ok = await editBoard(input)
    if (!ok) return false
    toast.success('Board updated.')
    setEditingBoard(false)
    return true
  }

  if (loading) return <BoardSkeleton />

  if (error || !board) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-canvas px-5">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-card ring-1 ring-line">
          <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <AlertCircle className="h-7 w-7" aria-hidden="true" />
          </span>
          <h1 className="text-lg font-extrabold tracking-tight text-ink">Could not open this board</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {error ?? 'The board does not exist or you do not have access to it.'}
          </p>
          <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
            <Link
              to="/dashboard"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-700 focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to dashboard
            </Link>
            <Button variant="secondary" onClick={() => void reload()}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Try again
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const background = getBackground(board.background)
  const dragDisabled = filtersActive

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-canvas">
      <header className="shrink-0 text-white" style={{ background: background.gradient }}>
        <div className="px-4 pt-3 sm:px-6">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-semibold text-white/90 transition-colors hover:bg-white/15 hover:text-white focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand-700"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Dashboard
          </Link>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-3 px-4 pt-1 pb-4 sm:px-6">
          <div className="min-w-0">
            <h1 className="truncate text-xl font-extrabold tracking-tight drop-shadow-sm sm:text-2xl">
              {board.title}
            </h1>
            {board.description && (
              <p className="mt-0.5 line-clamp-1 max-w-2xl text-sm text-white/90">
                {board.description}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="white"
              size="sm"
              onClick={toggleStage3d}
              aria-pressed={stage3d}
              aria-label={stage3d ? 'Switch to classic board view' : 'Switch to 3D stage view'}
            >
              <Layers className="h-4 w-4" aria-hidden="true" />
              {stage3d ? 'Classic view' : 'Stage 3D'}
            </Button>
            <Button
              variant="white"
              size="sm"
              onClick={() => setActivityOpen(true)}
              aria-label="Open activity history"
            >
              <History className="h-4 w-4" aria-hidden="true" />
              Activity
            </Button>
            <Button variant="white" size="sm" onClick={() => setEditingBoard(true)}>
              <Settings2 className="h-4 w-4" aria-hidden="true" />
              Edit board
            </Button>
          </div>
        </div>
      </header>

      <div className="shrink-0 border-b border-line bg-white px-4 py-3 sm:px-6">
        <BoardToolbar
          filters={filters}
          onChange={setFilters}
          onReset={() => setFilters(EMPTY_FILTERS)}
          lists={lists}
          visibleCount={totalVisible}
          totalCount={cards.length}
        />
      </div>

      {filtersActive && (
        <p
          role="status"
          className="flex shrink-0 items-center gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs font-medium text-amber-800 sm:px-6"
        >
          <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
          Filters are active. Drag and drop is paused. Clear the filters to move cards.
        </p>
      )}

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        measuring={{ droppable: { strategy: MeasuringStrategy.Always } }}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <div
          className={cn(
            'kanban-scroll flex min-h-0 flex-1 items-start gap-4 overflow-x-auto overflow-y-hidden px-4 py-5 sm:px-6',
            stage3d && 'stage-scene',
          )}
        >
          {lists.length === 0 && (
            <div className="flex h-full w-full flex-col items-center justify-center gap-4 py-10 text-center">
              <div>
                <h2 className="text-base font-bold text-ink">This board has no lists yet</h2>
                <p className="mt-1 max-w-sm text-sm leading-relaxed text-muted">
                  Add your first list to start organising tasks.
                </p>
              </div>
              <AddListForm onAdd={addList} />
            </div>
          )}

          <SortableContext
            items={visibleLists.map((list) => list.id)}
            strategy={horizontalListSortingStrategy}
          >
            {visibleLists.map((list, index) => (
              <ListColumn
                key={list.id}
                list={list}
                cards={visibleByList[list.id] ?? []}
                totalCount={(groupedCards[list.id] ?? []).length}
                filtersActive={filtersActive}
                dragDisabled={dragDisabled}
                onOpenCard={(card) => setActiveCardId(card.id)}
                onAddCard={(listId) => setCreateInListId(listId)}
                onRename={renameListById}
                onDelete={(target) => setDeletingList(target)}
                onMove={handleMoveList}
                canMoveLeft={index > 0}
                canMoveRight={index < visibleLists.length - 1}
              />
            ))}
          </SortableContext>

          {lists.length > 0 && !filtersActive && <AddListForm onAdd={addList} />}
        </div>

        <DragOverlay dropAnimation={{ duration: 180, easing: 'ease' }}>
          {activeDragCard ? (
            <div className={cn('w-72 cursor-grabbing', stage3d ? 'rotate-2 scale-110' : 'rotate-2')}>
              <CardPreview
                card={activeDragCard}
                isDone={isCompletionList(
                  lists.find((list) => list.id === activeDragCard.list_id)?.title,
                )}
                className="shadow-lift ring-brand-300"
              />
            </div>
          ) : activeDragList ? (
            <div className="w-72 rotate-1 cursor-grabbing rounded-2xl bg-slate-100 p-4 shadow-lift ring-1 ring-brand-300">
              <p className="text-sm font-bold text-ink">{activeDragList.title}</p>
              <p className="mt-0.5 text-xs text-muted">
                {(groupedCards[activeDragList.id] ?? []).length} cards · moving list
              </p>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {createList && (
        <CardModal
          key={`create-${createList.id}`}
          listTitle={createList.title}
          onClose={() => setCreateInListId(null)}
          onSubmit={handleCreateCard}
        />
      )}

      {activeCard && (
        <CardModal
          key={`edit-${activeCard.id}`}
          listTitle={lists.find((list) => list.id === activeCard.list_id)?.title ?? 'List'}
          card={activeCard}
          onClose={() => setActiveCardId(null)}
          onSubmit={handleEditCard}
          onRequestDelete={() => {
            const target = activeCard
            setActiveCardId(null)
            setDeletingCard(target)
          }}
        />
      )}

      {editingBoard && (
        <BoardFormModal
          mode="edit"
          initial={{
            title: board.title,
            description: board.description,
            background: board.background,
          }}
          onClose={() => setEditingBoard(false)}
          onSubmit={handleEditBoard}
        />
      )}

      <ActivityPanel
        open={activityOpen}
        onClose={() => setActivityOpen(false)}
        activities={activities}
        cards={cards}
      />

      <ConfirmDialog
        open={Boolean(deletingCard)}
        title="Delete this task?"
        message={
          deletingCard
            ? `"${deletingCard.title}" will be permanently deleted. This action cannot be undone.`
            : ''
        }
        confirmLabel={deletingCardBusy ? 'Deleting...' : 'Delete task'}
        loading={deletingCardBusy}
        onConfirm={handleConfirmDeleteCard}
        onCancel={() => setDeletingCard(null)}
      />

      <ConfirmDialog
        open={Boolean(deletingList)}
        title="Delete this list?"
        message={
          deletingList
            ? `"${deletingList.title}" and its ${(groupedCards[deletingList.id] ?? []).length} ${
                (groupedCards[deletingList.id] ?? []).length === 1 ? 'card' : 'cards'
              } will be permanently deleted. This action cannot be undone.`
            : ''
        }
        confirmLabel={deletingListBusy ? 'Deleting...' : 'Delete list'}
        loading={deletingListBusy}
        onConfirm={handleConfirmDeleteList}
        onCancel={() => setDeletingList(null)}
      />
    </div>
  )
}
