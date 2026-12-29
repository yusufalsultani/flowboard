import { requireSupabase } from '@/lib/supabase'
import type { ActivityLog } from '@/types'

export interface ActivityInput {
  board_id: string
  card_id?: string | null
  action: string
}

/**
 * Record a board activity entry for the signed-in user.
 * Activity logging is best-effort: a failure never blocks the main action.
 */
export async function logActivity(entry: ActivityInput): Promise<void> {
  try {
    const client = requireSupabase()
    const {
      data: { user },
    } = await client.auth.getUser()
    if (!user) return
    const { error } = await client.from('activity_logs').insert({
      board_id: entry.board_id,
      card_id: entry.card_id ?? null,
      user_id: user.id,
      action: entry.action,
    })
    if (error) console.warn('Could not record activity:', error.message)
  } catch (error) {
    console.warn('Could not record activity:', error)
  }
}

export async function fetchActivity(boardId: string, limit = 40): Promise<ActivityLog[]> {
  const { data, error } = await requireSupabase()
    .from('activity_logs')
    .select('*')
    .eq('board_id', boardId)
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return (data ?? []) as ActivityLog[]
}
