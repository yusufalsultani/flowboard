import { requireSupabase } from '@/lib/supabase'
import { ACTIONS } from '@/lib/constants'
import { toLocalISO } from '@/lib/utils'
import { logActivity } from '@/services/activity'
import type { Board, BoardInput, BoardWithStats } from '@/types'

interface ListRow {
  id: string
  board_id: string
}
interface CardRow {
  id: string
  list_id: string
  due_date: string | null
}

export async function fetchBoards(): Promise<Board[]> {
  const { data, error } = await requireSupabase()
    .from('boards')
    .select('*')
    .order('updated_at', { ascending: false })
  if (error) throw error
  return (data ?? []) as Board[]
}

/**
 * Boards plus list/card counts. RLS limits every query to the signed-in user,
 * so the summary can be computed from three small parallel selects.
 */
export async function fetchBoardsWithStats(): Promise<BoardWithStats[]> {
  const client = requireSupabase()
  const [boardsRes, listsRes, cardsRes] = await Promise.all([
    client.from('boards').select('*').order('updated_at', { ascending: false }),
    client.from('lists').select('id, board_id'),
    client.from('cards').select('id, list_id, due_date'),
  ])
  if (boardsRes.error) throw boardsRes.error
  if (listsRes.error) throw listsRes.error
  if (cardsRes.error) throw cardsRes.error

  const boards = (boardsRes.data ?? []) as Board[]
  const lists = (listsRes.data ?? []) as ListRow[]
  const cards = (cardsRes.data ?? []) as CardRow[]

  const listToBoard = new Map(lists.map((list) => [list.id, list.board_id]))
  const today = toLocalISO(new Date())

  const stats = new Map<string, { lists: number; cards: number; overdue: number }>()
  for (const board of boards) stats.set(board.id, { lists: 0, cards: 0, overdue: 0 })

  for (const list of lists) {
    const entry = stats.get(list.board_id)
    if (entry) entry.lists += 1
  }
  for (const card of cards) {
    const boardId = listToBoard.get(card.list_id)
    if (!boardId) continue
    const entry = stats.get(boardId)
    if (!entry) continue
    entry.cards += 1
    if (card.due_date && card.due_date < today) entry.overdue += 1
  }

  return boards.map((board) => {
    const entry = stats.get(board.id) ?? { lists: 0, cards: 0, overdue: 0 }
    return {
      ...board,
      listCount: entry.lists,
      cardCount: entry.cards,
      overdueCount: entry.overdue,
    }
  })
}

export async function fetchBoard(boardId: string): Promise<Board> {
  const { data, error } = await requireSupabase()
    .from('boards')
    .select('*')
    .eq('id', boardId)
    .maybeSingle()
  if (error) throw error
  if (!data) throw new Error('Board not found. It may have been deleted.')
  return data as Board
}

export async function createBoard(userId: string, input: BoardInput): Promise<Board> {
  const { data, error } = await requireSupabase()
    .from('boards')
    .insert({
      user_id: userId,
      title: input.title.trim(),
      description: input.description.trim(),
      background: input.background,
    })
    .select('*')
    .single()
  if (error) throw error
  const board = data as Board
  await logActivity({ board_id: board.id, action: ACTIONS.boardCreated })
  return board
}

export async function updateBoard(boardId: string, input: BoardInput): Promise<Board> {
  const { data, error } = await requireSupabase()
    .from('boards')
    .update({
      title: input.title.trim(),
      description: input.description.trim(),
      background: input.background,
    })
    .eq('id', boardId)
    .select('*')
    .single()
  if (error) throw error
  await logActivity({ board_id: boardId, action: ACTIONS.boardUpdated })
  return data as Board
}

export async function deleteBoard(boardId: string): Promise<void> {
  const { error } = await requireSupabase().from('boards').delete().eq('id', boardId)
  if (error) throw error
}
