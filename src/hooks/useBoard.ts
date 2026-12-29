import { useCallback, useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react'
import { toast } from 'sonner'
import { getErrorMessage } from '@/lib/errors'
import { ACTIONS } from '@/lib/constants'
import { fetchActivity, logActivity } from '@/services/activity'
import { fetchBoard, updateBoard as updateBoardRequest } from '@/services/boards'
import {
  createCard,
  deleteCard,
  fetchCards,
  logCardCreated,
  logCardDeleted,
  logCardMoved,
  logCardUpdated,
  syncBoardOrder,
  updateCard,
} from '@/services/cards'
import { createList, deleteList, fetchLists, renameList } from '@/services/lists'
import type { ActivityLog, Board, BoardInput, Card, CardInput, TaskList } from '@/types'

export interface OrderMoveMeta {
  type: 'card' | 'list'
  cardId?: string
  completed?: boolean
}

interface UseBoardResult {
  board: Board | null
  lists: TaskList[]
  cards: Card[]
  activities: ActivityLog[]
  loading: boolean
  error: string | null
  reload: () => Promise<void>
  refreshActivity: () => Promise<void>
  editBoard: (input: BoardInput) => Promise<boolean>
  /** Local-only card update used live while a card is dragged over a list. */
  setCards: Dispatch<SetStateAction<Card[]>>
  restoreOrder: (snapshot: { lists: TaskList[]; cards: Card[] }) => void
  addList: (title: string) => Promise<TaskList | null>
  renameListById: (listId: string, title: string) => Promise<boolean>
  removeList: (listId: string) => Promise<boolean>
  addCard: (listId: string, input: CardInput) => Promise<Card | null>
  editCard: (cardId: string, input: CardInput) => Promise<boolean>
  removeCard: (cardId: string) => Promise<boolean>
  persistOrder: (
    nextLists: TaskList[],
    nextCards: Card[],
    meta: OrderMoveMeta,
    previous?: { lists: TaskList[]; cards: Card[] },
  ) => Promise<boolean>
}

export function useBoard(boardId: string | undefined): UseBoardResult {
  const [board, setBoard] = useState<Board | null>(null)
  const [lists, setLists] = useState<TaskList[]>([])
  const [cards, setCards] = useState<Card[]>([])
  const [activities, setActivities] = useState<ActivityLog[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Keep the newest state available to async handlers without stale closures.
  const listsRef = useRef(lists)
  const cardsRef = useRef(cards)
  useEffect(() => {
    listsRef.current = lists
  }, [lists])
  useEffect(() => {
    cardsRef.current = cards
  }, [cards])

  const refreshActivity = useCallback(async () => {
    if (!boardId) return
    try {
      const data = await fetchActivity(boardId)
      setActivities(data)
    } catch {
      // Activity history is non-critical; keep the current list on failure.
    }
  }, [boardId])

  const reload = useCallback(async () => {
    if (!boardId) return
    setLoading(true)
    setError(null)
    try {
      const boardData = await fetchBoard(boardId)
      const listData = await fetchLists(boardId)
      const [cardData, activityData] = await Promise.all([
        fetchCards(listData.map((list) => list.id)),
        fetchActivity(boardId),
      ])
      setBoard(boardData)
      setLists(listData)
      setCards(cardData)
      setActivities(activityData)
    } catch (err) {
      setBoard(null)
      setError(getErrorMessage(err, 'Could not load this board.'))
    } finally {
      setLoading(false)
    }
  }, [boardId])

  useEffect(() => {
    void reload()
  }, [reload])

  const editBoard = useCallback(
    async (input: BoardInput): Promise<boolean> => {
      if (!boardId) return false
      try {
        const updated = await updateBoardRequest(boardId, input)
        setBoard(updated)
        void refreshActivity()
        return true
      } catch (err) {
        toast.error(getErrorMessage(err, 'Could not update the board.'))
        return false
      }
    },
    [boardId, refreshActivity],
  )

  const restoreOrder = useCallback(
    (snapshot: { lists: TaskList[]; cards: Card[] }) => {
      setLists(snapshot.lists)
      setCards(snapshot.cards)
    },
    [],
  )

  const addList = useCallback(
    async (title: string): Promise<TaskList | null> => {
      if (!boardId) return null
      const position = listsRef.current.length
      try {
        const list = await createList(boardId, title, position)
        setLists((prev) => [...prev, list])
        void refreshActivity()
        return list
      } catch (err) {
        toast.error(getErrorMessage(err, 'Could not create the list.'))
        return null
      }
    },
    [boardId, refreshActivity],
  )

  const renameListById = useCallback(
    async (listId: string, title: string): Promise<boolean> => {
      const list = listsRef.current.find((item) => item.id === listId)
      if (!list) return false
      try {
        const updated = await renameList(list, title)
        setLists((prev) => prev.map((item) => (item.id === listId ? updated : item)))
        void refreshActivity()
        return true
      } catch (err) {
        toast.error(getErrorMessage(err, 'Could not rename the list.'))
        return false
      }
    },
    [refreshActivity],
  )

  const removeList = useCallback(
    async (listId: string): Promise<boolean> => {
      const list = listsRef.current.find((item) => item.id === listId)
      if (!list) return false
      try {
        await deleteList(list)
        setLists((prev) => prev.filter((item) => item.id !== listId))
        setCards((prev) => prev.filter((card) => card.list_id !== listId))
        void refreshActivity()
        return true
      } catch (err) {
        toast.error(getErrorMessage(err, 'Could not delete the list.'))
        return false
      }
    },
    [refreshActivity],
  )

  const addCard = useCallback(
    async (listId: string, input: CardInput): Promise<Card | null> => {
      if (!boardId) return null
      const position = cardsRef.current.filter((card) => card.list_id === listId).length
      try {
        const card = await createCard(listId, input, position)
        setCards((prev) => [...prev, card])
        await logCardCreated(boardId, card.id)
        void refreshActivity()
        return card
      } catch (err) {
        toast.error(getErrorMessage(err, 'Could not create the card.'))
        return null
      }
    },
    [boardId, refreshActivity],
  )

  const editCard = useCallback(
    async (cardId: string, input: CardInput): Promise<boolean> => {
      if (!boardId) return false
      try {
        const updated = await updateCard(cardId, input)
        setCards((prev) => prev.map((card) => (card.id === cardId ? updated : card)))
        await logCardUpdated(boardId, cardId)
        void refreshActivity()
        return true
      } catch (err) {
        toast.error(getErrorMessage(err, 'Could not save the card.'))
        return false
      }
    },
    [boardId, refreshActivity],
  )

  const removeCard = useCallback(
    async (cardId: string): Promise<boolean> => {
      if (!boardId) return false
      try {
        await deleteCard(cardId)
        setCards((prev) => prev.filter((card) => card.id !== cardId))
        await logCardDeleted(boardId)
        void refreshActivity()
        return true
      } catch (err) {
        toast.error(getErrorMessage(err, 'Could not delete the card.'))
        return false
      }
    },
    [boardId, refreshActivity],
  )

  const persistOrder = useCallback(
    async (
      nextLists: TaskList[],
      nextCards: Card[],
      meta: OrderMoveMeta,
      previous?: { lists: TaskList[]; cards: Card[] },
    ): Promise<boolean> => {
      if (!boardId) return false
      const previousLists = previous?.lists ?? listsRef.current
      const previousCards = previous?.cards ?? cardsRef.current
      // Optimistic update: move the cards/lists on screen right away.
      setLists(nextLists)
      setCards(nextCards)
      try {
        await syncBoardOrder(boardId, nextLists, nextCards)
      } catch (err) {
        // Roll back so the UI always matches the database.
        setLists(previousLists)
        setCards(previousCards)
        toast.error(getErrorMessage(err, 'Could not save the new order. The board was restored.'))
        return false
      }

      if (meta.type === 'card' && meta.cardId) {
        await logCardMoved(boardId, meta.cardId, { completed: Boolean(meta.completed) })
        if (meta.completed) {
          toast.success('Task completed. Nice work!')
        }
      } else if (meta.type === 'list') {
        await logActivity({ board_id: boardId, action: ACTIONS.listMoved })
      }
      void refreshActivity()
      return true
    },
    [boardId, refreshActivity],
  )

  return {
    board,
    lists,
    cards,
    activities,
    loading,
    error,
    reload,
    refreshActivity,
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
  }
}
