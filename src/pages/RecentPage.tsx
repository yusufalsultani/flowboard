import { useOutletContext } from 'react-router-dom'
import { AlertCircle, Clock, Plus, RefreshCw } from 'lucide-react'
import { BoardCard, BoardsGridSkeleton } from '@/components/boards/BoardCard'
import { Button } from '@/components/common/Button'
import { EmptyState } from '@/components/common/EmptyState'
import type { DashboardOutletContext } from '@/components/layout/DashboardLayout'

export default function RecentPage() {
  const { boards, loading, error, reload, openCreateBoard } =
    useOutletContext<DashboardOutletContext>()

  const recent = boards.slice(0, 9)

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-brand-600">Activity</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Recent boards
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            Boards you worked on most recently, sorted by last change.
          </p>
        </div>
        <Button onClick={openCreateBoard} size="lg">
          <Plus className="h-4 w-4" aria-hidden="true" />
          New board
        </Button>
      </section>

      {loading && (
        <div aria-busy="true" aria-label="Loading boards">
          <BoardsGridSkeleton />
        </div>
      )}

      {!loading && error && (
        <EmptyState
          icon={AlertCircle}
          title="Could not load your boards"
          description={error}
          action={
            <Button variant="secondary" onClick={() => void reload()}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Try again
            </Button>
          }
        />
      )}

      {!loading && !error && recent.length === 0 && (
        <EmptyState
          icon={Clock}
          title="No recent boards"
          description="Create a board and it will show up here after your first change."
          action={
            <Button onClick={openCreateBoard}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create board
            </Button>
          }
        />
      )}

      {!loading && !error && recent.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {recent.map((board) => (
            <BoardCard key={board.id} board={board} onChanged={reload} />
          ))}
        </div>
      )}
    </div>
  )
}
