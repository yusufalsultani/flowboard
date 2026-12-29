import { useMemo } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  CalendarClock,
  LayoutGrid,
  ListTree,
  Plus,
  RefreshCw,
  SquareKanban,
} from 'lucide-react'
import { BoardCard, BoardsGridSkeleton } from '@/components/boards/BoardCard'
import { Button } from '@/components/common/Button'
import { EmptyState } from '@/components/common/EmptyState'
import { useAuth } from '@/hooks/useAuth'
import type { DashboardOutletContext } from '@/components/layout/DashboardLayout'

export default function DashboardPage() {
  const { profile, user } = useAuth()
  const { boards, loading, error, reload, openCreateBoard } =
    useOutletContext<DashboardOutletContext>()

  const firstName = useMemo(() => {
    const name = profile?.full_name?.trim() || user?.email?.split('@')[0] || 'there'
    return name.split(/\s+/)[0]
  }, [profile?.full_name, user?.email])

  const stats = useMemo(
    () => ({
      boards: boards.length,
      lists: boards.reduce((total, board) => total + board.listCount, 0),
      cards: boards.reduce((total, board) => total + board.cardCount, 0),
      overdue: boards.reduce((total, board) => total + board.overdueCount, 0),
    }),
    [boards],
  )

  const recentBoards = boards.slice(0, 3)

  const statCards = [
    { label: 'Boards', value: stats.boards, icon: LayoutGrid, tone: 'bg-brand-50 text-brand-600' },
    { label: 'Lists', value: stats.lists, icon: ListTree, tone: 'bg-violet-50 text-violet-600' },
    { label: 'Tasks', value: stats.cards, icon: SquareKanban, tone: 'bg-teal-50 text-teal-700' },
    {
      label: 'Overdue tasks',
      value: stats.overdue,
      icon: CalendarClock,
      tone: stats.overdue > 0 ? 'bg-red-50 text-red-600' : 'bg-slate-100 text-slate-500',
    },
  ]

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-brand-600">Overview</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Welcome back, {firstName}
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            Here is what is happening across your boards today.
          </p>
        </div>
        <Button onClick={openCreateBoard} size="lg">
          <Plus className="h-4 w-4" aria-hidden="true" />
          New board
        </Button>
      </section>

      <section aria-label="Workspace summary" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="flex items-center gap-3.5 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line"
          >
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${card.tone}`}
            >
              <card.icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-2xl leading-none font-extrabold text-ink tabular-nums">
                {loading ? '—' : card.value}
              </p>
              <p className="mt-1 truncate text-xs font-semibold text-muted">{card.label}</p>
            </div>
          </div>
        ))}
      </section>

      {loading && (
        <section aria-label="Loading boards" aria-busy="true">
          <div className="mb-4 h-5 w-40 animate-pulse rounded bg-slate-200" aria-hidden="true" />
          <BoardsGridSkeleton />
        </section>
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
          title="Create your first board"
          description="Boards hold your lists and task cards. Every new board starts with To Do, In Progress, Review and Done."
          action={
            <Button onClick={openCreateBoard}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create board
            </Button>
          }
        />
      )}

      {!loading && !error && boards.length > 0 && (
        <>
          <section aria-labelledby="recent-boards-heading">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 id="recent-boards-heading" className="text-lg font-bold text-ink">
                Recent boards
              </h2>
              <Link
                to="/dashboard/recent"
                className="inline-flex items-center gap-1 rounded-lg text-sm font-semibold text-brand-600 hover:text-brand-700 focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
              >
                View all
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {recentBoards.map((board) => (
                <BoardCard key={board.id} board={board} onChanged={reload} />
              ))}
            </div>
          </section>

          <section aria-labelledby="my-boards-heading">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 id="my-boards-heading" className="text-lg font-bold text-ink">
                My boards
              </h2>
              <Link
                to="/dashboard/boards"
                className="inline-flex items-center gap-1 rounded-lg text-sm font-semibold text-brand-600 hover:text-brand-700 focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
              >
                View all ({boards.length})
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {boards.slice(0, 6).map((board) => (
                <BoardCard key={board.id} board={board} onChanged={reload} />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  )
}
