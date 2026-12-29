import { requireSupabase } from '@/lib/supabase'
import { ACTIONS } from '@/lib/constants'
import { logActivity } from '@/services/activity'
import type { TaskList } from '@/types'

export async function fetchLists(boardId: string): Promise<TaskList[]> {
  const { data, error } = await requireSupabase()
    .from('lists')
    .select('*')
    .eq('board_id', boardId)
    .order('position', { ascending: true })
  if (error) throw error
  return (data ?? []) as TaskList[]
}

export async function createList(boardId: string, title: string, position: number): Promise<TaskList> {
  const { data, error } = await requireSupabase()
    .from('lists')
    .insert({ board_id: boardId, title: title.trim(), position })
    .select('*')
    .single()
  if (error) throw error
  const list = data as TaskList
  await logActivity({ board_id: boardId, action: ACTIONS.listCreated })
  return list
}

export async function renameList(list: TaskList, title: string): Promise<TaskList> {
  const { data, error } = await requireSupabase()
    .from('lists')
    .update({ title: title.trim() })
    .eq('id', list.id)
    .select('*')
    .single()
  if (error) throw error
  await logActivity({ board_id: list.board_id, action: ACTIONS.listRenamed })
  return data as TaskList
}

export async function deleteList(list: TaskList): Promise<void> {
  const { error } = await requireSupabase().from('lists').delete().eq('id', list.id)
  if (error) throw error
  await logActivity({ board_id: list.board_id, action: ACTIONS.listDeleted })
}
