import { useMemo, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { AlertCircle, Plus, RefreshCw, Search, SquareKanban, X } from 'lucide-react'
import { BoardCard, BoardsGridSkeleton } from '@/components/boards/BoardCard'
import { Button } from '@/components/common/Button'
import { EmptyState } from '@/components/common/EmptyState'
import type { DashboardOutletContext } from '@/components/layout/DashboardLayout'

export default function BoardsPage() {
  const { boards, loading, error, reload, openCreateBoard } =
    useOutletContext<DashboardOutletContext>()
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return boards
    return boards.filter(
      (board) =>
        board.title.toLowerCase().includes(needle) ||
        board.description.toLowerCase().includes(needle),
    )
  }, [boards, query])

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-brand-600">Workspace</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            My boards
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            All of your boards in one place. Search by title or description.
          </p>
        </div>
        <Button onClick={openCreateBoard} size="lg">
          <Plus className="h-4 w-4" aria-hidden="true" />
          New board
        </Button>
      </section>

      <div className="relative max-w-md">
        <label htmlFor="boards-search" className="sr-only">
          Search boards
        </label>
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          id="boards-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search boards..."
          className="field-input pr-10 pl-10"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear board search"
            className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-brand-50 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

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

      {!loading && !error && boards.length === 0 && (
        <EmptyState
          icon={SquareKanban}
          title="No boards yet"
          description="Create your first board to start planning work with lists and cards."
          action={
            <Button onClick={openCreateBoard}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create board
            </Button>
          }
        />
      )}

      {!loading && !error && boards.length > 0 && filtered.length === 0 && (
        <EmptyState
          icon={Search}
          title="No boards match your search"
          description={`Nothing matched "${query.trim()}". Try a different word or clear the search.`}
          action={
            <Button variant="secondary" onClick={() => setQuery('')}>
              Clear search
            </Button>
          }
        />
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((board) => (
            <BoardCard key={board.id} board={board} onChanged={reload} />
          ))}
        </div>
      )}
    </div>
  )
}
