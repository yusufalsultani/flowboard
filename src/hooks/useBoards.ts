import { useCallback, useEffect, useState } from 'react'
import { fetchBoardsWithStats } from '@/services/boards'
import { getErrorMessage } from '@/lib/errors'
import type { BoardWithStats } from '@/types'

interface UseBoardsResult {
  boards: BoardWithStats[]
  loading: boolean
  error: string | null
  reload: () => Promise<void>
}

export function useBoards(): UseBoardsResult {
  const [boards, setBoards] = useState<BoardWithStats[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback(async () => {
    setError(null)
    try {
      const data = await fetchBoardsWithStats()
      setBoards(data)
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load your boards.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void reload()
  }, [reload])

  return { boards, loading, error, reload }
}
