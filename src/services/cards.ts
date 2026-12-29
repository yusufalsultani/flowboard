import { requireSupabase } from '@/lib/supabase'
import { ACTIONS } from '@/lib/constants'
import { logActivity } from '@/services/activity'
import type { Card, CardInput, TaskList } from '@/types'

export async function fetchCards(listIds: string[]): Promise<Card[]> {
  if (listIds.length === 0) return []
  const { data, error } = await requireSupabase()
    .from('cards')
    .select('*')
    .in('list_id', listIds)
    .order('position', { ascending: true })
  if (error) throw error
  return (data ?? []) as Card[]
}

export async function createCard(listId: string, input: CardInput, position: number): Promise<Card> {
  const { data, error } = await requireSupabase()
    .from('cards')
    .insert({
      list_id: listId,
      title: input.title.trim(),
      description: input.description.trim(),
      priority: input.priority,
      due_date: input.due_date,
      labels: input.labels,
      assignee: input.assignee?.trim() || null,
      position,
    })
    .select('*')
    .single()
  if (error) throw error
  return data as Card
}

export async function updateCard(cardId: string, input: CardInput): Promise<Card> {
  const { data, error } = await requireSupabase()
    .from('cards')
    .update({
      title: input.title.trim(),
      description: input.description.trim(),
      priority: input.priority,
      due_date: input.due_date,
      labels: input.labels,
      assignee: input.assignee?.trim() || null,
    })
    .eq('id', cardId)
    .select('*')
    .single()
  if (error) throw error
  return data as Card
}

export async function deleteCard(cardId: string): Promise<void> {
  const { error } = await requireSupabase().from('cards').delete().eq('id', cardId)
  if (error) throw error
}

export interface OrderListUpdate {
  id: string
  position: number
}
export interface OrderCardUpdate {
  id: string
  list_id: string
  position: number
}

/**
 * Persist list and card order in one database transaction (RPC).
 * If the RPC fails, nothing changes in the database.
 */
export async function syncBoardOrder(
  boardId: string,
  lists: TaskList[],
  cards: Card[],
): Promise<void> {
  const { error } = await requireSupabase().rpc('sync_board_order', {
    p_board_id: boardId,
    p_lists: lists.map<OrderListUpdate>((list, index) => ({
      id: list.id,
      position: index,
    })),
    p_cards: cards.map<OrderCardUpdate>((card, index) => ({
      id: card.id,
      list_id: card.list_id,
      position: index,
    })),
  })
  if (error) throw error
}

export async function logCardCreated(boardId: string, cardId: string): Promise<void> {
  await logActivity({ board_id: boardId, card_id: cardId, action: ACTIONS.cardCreated })
}

export async function logCardUpdated(boardId: string, cardId: string): Promise<void> {
  await logActivity({ board_id: boardId, card_id: cardId, action: ACTIONS.cardUpdated })
}

export async function logCardDeleted(boardId: string): Promise<void> {
  // No card id: the card row is gone, and the log entry must stay readable.
  await logActivity({ board_id: boardId, card_id: null, action: ACTIONS.cardDeleted })
}

export async function logCardMoved(
  boardId: string,
  cardId: string,
  options: { completed: boolean },
): Promise<void> {
  await logActivity({
    board_id: boardId,
    card_id: cardId,
    action: options.completed ? ACTIONS.cardCompleted : ACTIONS.cardMoved,
  })
}
