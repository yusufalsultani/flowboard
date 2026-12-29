import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, ListTree, MoreHorizontal, Pencil, SquareKanban, Trash2, ExternalLink } from 'lucide-react'
import { toast } from 'sonner'
import { BoardFormModal } from '@/components/boards/BoardFormModal'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { getBackground } from '@/lib/constants'
import { getErrorMessage } from '@/lib/errors'
import { formatRelativeTime } from '@/lib/utils'
import { deleteBoard, updateBoard } from '@/services/boards'
import type { BoardInput, BoardWithStats } from '@/types'

interface BoardCardProps {
  board: BoardWithStats
  onChanged: () => void | Promise<void>
}

export function BoardCard({ board, onChanged }: BoardCardProps) {
  const background = getBackground(board.background)
  const [menuOpen, setMenuOpen] = useState(false)
  const [editing, setEditing] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    function handlePointerDown(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false)
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [menuOpen])

  const handleEdit = async (input: BoardInput): Promise<boolean> => {
    try {
      await updateBoard(board.id, input)
      toast.success('Board updated.')
      setEditing(false)
      await onChanged()
      return true
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not update the board.'))
      return false
    }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await deleteBoard(board.id)
      toast.success(`"${board.title}" was deleted.`)
      setConfirmingDelete(false)
      await onChanged()
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not delete the board.'))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <article className="flex flex-col rounded-2xl bg-white shadow-card ring-1 ring-line transition-shadow duration-200 hover:shadow-lift">
      <Link
        to={`/boards/${board.id}`}
        className="relative block h-28 rounded-t-2xl p-4 focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-inset focus-visible:outline-none"
        style={{ background: background.gradient }}
      >
        <h3 className="line-clamp-2 pr-2 text-base leading-snug font-bold text-white drop-shadow-sm">
          {board.title}
        </h3>
        {board.overdueCount > 0 && (
          <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-bold text-red-700 shadow-sm">
            <AlertCircle className="h-3 w-3" aria-hidden="true" />
            {board.overdueCount} overdue
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col rounded-b-2xl p-4">
        <p className="line-clamp-2 min-h-[2.5rem] text-sm leading-relaxed text-slate-600">
          {board.description || 'No description yet.'}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-muted">
          <span className="inline-flex items-center gap-1.5">
            <ListTree className="h-3.5 w-3.5" aria-hidden="true" />
            {board.listCount} {board.listCount === 1 ? 'list' : 'lists'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <SquareKanban className="h-3.5 w-3.5" aria-hidden="true" />
            {board.cardCount} {board.cardCount === 1 ? 'card' : 'cards'}
          </span>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
          <span className="text-xs text-muted">
            Updated {formatRelativeTime(board.updated_at)}
          </span>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((value) => !value)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label={`Board actions for ${board.title}`}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-brand-50 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
            </button>

            {menuOpen && (
              <div
                role="menu"
                aria-label={`Actions for ${board.title}`}
                className="animate-scale-in absolute right-0 bottom-11 z-20 w-44 origin-bottom-right rounded-xl border border-line bg-white p-1.5 shadow-lift"
              >
                <Link
                  to={`/boards/${board.id}`}
                  role="menuitem"
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold text-ink transition-colors hover:bg-brand-50 focus-visible:ring-2 focus-visible:ring-brand-500"
                >
                  <ExternalLink className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  Open board
                </Link>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false)
                    setEditing(true)
                  }}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold text-ink transition-colors hover:bg-brand-50 focus-visible:ring-2 focus-visible:ring-brand-500"
                >
                  <Pencil className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  Edit board
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false)
                    setConfirmingDelete(true)
                  }}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-red-400"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Delete board
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {editing && (
        <BoardFormModal
          mode="edit"
          initial={{
            title: board.title,
            description: board.description,
            background: board.background,
          }}
          onClose={() => setEditing(false)}
          onSubmit={handleEdit}
        />
      )}

      <ConfirmDialog
        open={confirmingDelete}
        title="Delete this board?"
        message={`"${board.title}" and all its lists, cards and activity will be permanently deleted. This action cannot be undone.`}
        confirmLabel={deleting ? 'Deleting...' : 'Delete board'}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmingDelete(false)}
      />
    </article>
  )
}

export function BoardsGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-hidden="true">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="animate-pulse overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line">
          <div className="h-28 bg-brand-100" />
          <div className="space-y-3 p-4">
            <div className="h-4 w-3/4 rounded bg-slate-100" />
            <div className="h-3 w-1/2 rounded bg-slate-100" />
            <div className="h-3 w-full rounded bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  )
}
