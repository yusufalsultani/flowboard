import { useCallback, useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Clock,
  LayoutDashboard,
  LayoutGrid,
  Menu,
  Plus,
  SquareKanban,
  X,
  AlertCircle,
} from 'lucide-react'
import { toast } from 'sonner'
import { BoardFormModal } from '@/components/boards/BoardFormModal'
import { Button } from '@/components/common/Button'
import { Logo } from '@/components/common/Logo'
import { UserAvatar } from '@/components/common/UserAvatar'
import { UserMenu } from '@/components/layout/UserMenu'
import { useAuth } from '@/hooks/useAuth'
import { useBoards } from '@/hooks/useBoards'
import { getBackground } from '@/lib/constants'
import { getErrorMessage } from '@/lib/errors'
import { cn } from '@/lib/utils'
import { createBoard } from '@/services/boards'
import type { BoardInput, BoardWithStats } from '@/types'

export interface DashboardOutletContext {
  boards: BoardWithStats[]
  loading: boolean
  error: string | null
  reload: () => Promise<void>
  openCreateBoard: () => void
}

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/boards', label: 'My boards', icon: LayoutGrid, end: false },
  { to: '/dashboard/recent', label: 'Recent boards', icon: Clock, end: false },
]

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Overview',
  '/dashboard/boards': 'My boards',
  '/dashboard/recent': 'Recent boards',
}

function SidebarContent({
  boards,
  loading,
  error,
  onNewBoard,
}: {
  boards: BoardWithStats[]
  loading: boolean
  error: string | null
  onNewBoard: () => void
}) {
  const { user, profile } = useAuth()
  const displayName = profile?.full_name?.trim() || user?.email?.split('@')[0] || 'User'
  const email = profile?.email || user?.email || ''

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="px-3 pt-4">
        <Button onClick={onNewBoard} className="w-full justify-start" size="md">
          <Plus className="h-4 w-4" aria-hidden="true" />
          New board
        </Button>
      </div>

      <nav aria-label="Main navigation" className="mt-4 px-3">
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-brand-500',
                    isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-slate-600 hover:bg-brand-50/70 hover:text-ink',
                  )
                }
              >
                <item.icon className="h-4.5 w-4.5" aria-hidden="true" />
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-6 flex min-h-0 flex-1 flex-col px-3">
        <p className="px-3 text-xs font-bold tracking-wider text-muted uppercase">Your boards</p>

        <div className="mt-2 min-h-0 flex-1 space-y-1 overflow-y-auto pb-2">
          {loading && (
            <div className="space-y-2 px-3 py-1.5" aria-hidden="true">
              {[0, 1, 2].map((item) => (
                <div key={item} className="h-8 animate-pulse rounded-lg bg-slate-100" />
              ))}
            </div>
          )}

          {!loading && error && (
            <p className="flex items-start gap-2 px-3 py-1.5 text-xs leading-relaxed text-red-600">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {error}
            </p>
          )}

          {!loading && !error && boards.length === 0 && (
            <p className="px-3 py-1.5 text-xs leading-relaxed text-muted">
              No boards yet. Create your first one above.
            </p>
          )}

          {!loading &&
            !error &&
            boards.map((board) => {
              const background = getBackground(board.background)
              return (
                <Link
                  key={board.id}
                  to={`/boards/${board.id}`}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-brand-50 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand-500"
                >
                  <span
                    aria-hidden="true"
                    className="h-3 w-3 shrink-0 rounded-[4px]"
                    style={{ background: background.gradient }}
                  />
                  <span className="truncate">{board.title}</span>
                </Link>
              )
            })}
        </div>
      </div>

      <div className="flex items-center gap-3 border-t border-line px-4 py-4">
        <UserAvatar name={displayName} size="md" />
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-ink">{displayName}</p>
          <p className="truncate text-xs text-muted">{email}</p>
        </div>
      </div>
    </div>
  )
}

export default function DashboardLayout() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const { boards, loading, error, reload } = useBoards()
  const [navOpen, setNavOpen] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)

  useEffect(() => {
    setNavOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!navOpen) return
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setNavOpen(false)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = overflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [navOpen])

  const openCreateBoard = useCallback(() => setCreateOpen(true), [])

  const handleCreate = async (input: BoardInput): Promise<boolean> => {
    if (!user) {
      toast.error('Your session has ended. Log in again.')
      return false
    }
    try {
      const board = await createBoard(user.id, input)
      toast.success(`Board "${board.title}" created.`)
      setCreateOpen(false)
      void reload()
      navigate(`/boards/${board.id}`)
      return true
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not create the board.'))
      return false
    }
  }

  const pageTitle = PAGE_TITLES[location.pathname] ?? 'Dashboard'
  const context: DashboardOutletContext = { boards, loading, error, reload, openCreateBoard }

  return (
    <div className="min-h-dvh bg-canvas">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-white lg:flex">
        <div className="flex h-16 shrink-0 items-center border-b border-line px-5">
          <Link
            to="/dashboard"
            className="rounded-lg focus-visible:ring-2 focus-visible:ring-brand-500"
            aria-label="FlowBoard home"
          >
            <Logo />
          </Link>
        </div>
        <SidebarContent boards={boards} loading={loading} error={error} onNewBoard={openCreateBoard} />
      </aside>

      {navOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="animate-fade-in absolute inset-0 bg-brand-950/50"
            onClick={() => setNavOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Navigation"
            className="animate-fade-in absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white shadow-lift"
          >
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-4">
              <Logo />
              <button
                type="button"
                onClick={() => setNavOpen(false)}
                aria-label="Close navigation"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-brand-50 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <SidebarContent
              boards={boards}
              loading={loading}
              error={error}
              onNewBoard={() => {
                setNavOpen(false)
                openCreateBoard()
              }}
            />
          </div>
        </div>
      )}

      <div className="flex min-h-dvh flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-line bg-white/85 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setNavOpen(true)}
              aria-label="Open navigation"
              aria-expanded={navOpen}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-brand-50 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand-500 lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <span className="flex items-center gap-2 lg:hidden">
              <SquareKanban className="h-5 w-5 text-brand-600" aria-hidden="true" />
            </span>
            <h1 className="hidden text-base font-bold text-ink sm:block">{pageTitle}</h1>
          </div>

          <div className="flex items-center gap-2">
            <UserMenu />
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet context={context} />
        </main>
      </div>

      {createOpen && (
        <BoardFormModal mode="create" onClose={() => setCreateOpen(false)} onSubmit={handleCreate} />
      )}
    </div>
  )
}
