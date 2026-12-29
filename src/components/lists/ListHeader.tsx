import { useEffect, useRef, useState, type HTMLAttributes } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  GripVertical,
  MoreHorizontal,
  Pencil,
  Trash2,
  X,
} from 'lucide-react'
import { Button } from '@/components/common/Button'
import type { TaskList } from '@/types'

interface ListHeaderProps {
  list: TaskList
  count: number
  totalCount: number
  filtersActive: boolean
  dragDisabled: boolean
  isDoneList: boolean
  dragHandleProps?: HTMLAttributes<HTMLElement>
  onRename: (title: string) => Promise<boolean>
  onMove: (direction: -1 | 1) => void
  onDelete: () => void
  canMoveLeft: boolean
  canMoveRight: boolean
}

export function ListHeader({
  list,
  count,
  totalCount,
  filtersActive,
  dragDisabled,
  isDoneList,
  dragHandleProps,
  onRename,
  onMove,
  onDelete,
  canMoveLeft,
  canMoveRight,
}: ListHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [renaming, setRenaming] = useState(false)
  const [title, setTitle] = useState(list.title)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!renaming) setTitle(list.title)
  }, [list.title, renaming])

  useEffect(() => {
    if (renaming) {
      const timer = window.setTimeout(() => inputRef.current?.select(), 0)
      return () => window.clearTimeout(timer)
    }
  }, [renaming])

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

  const startRename = () => {
    setMenuOpen(false)
    setTitle(list.title)
    setError(null)
    setRenaming(true)
  }

  const cancelRename = () => {
    setRenaming(false)
    setError(null)
    setTitle(list.title)
  }

  const submitRename = async () => {
    const nextTitle = title.trim()
    if (!nextTitle) {
      setError('List title cannot be empty.')
      inputRef.current?.focus()
      return
    }
    if (nextTitle === list.title) {
      cancelRename()
      return
    }
    setSaving(true)
    const ok = await onRename(nextTitle)
    setSaving(false)
    if (ok) {
      setRenaming(false)
      setError(null)
    } else {
      setError('Could not rename the list. Try again.')
    }
  }

  const countLabel =
    filtersActive && totalCount !== count ? `${count} of ${totalCount} cards` : `${count} cards`

  return (
    <div className="shrink-0 px-3 pt-3 pb-2">
      {renaming ? (
        <form
          onSubmit={(event) => {
            event.preventDefault()
            void submitRename()
          }}
          className="flex items-center gap-1.5"
        >
          <label htmlFor={`list-title-${list.id}`} className="sr-only">
            List title
          </label>
          <input
            ref={inputRef}
            id={`list-title-${list.id}`}
            type="text"
            value={title}
            maxLength={80}
            disabled={saving}
            onChange={(event) => setTitle(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                event.preventDefault()
                event.stopPropagation()
                cancelRename()
              }
            }}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={error ? `list-title-error-${list.id}` : undefined}
            className="field-input h-9 min-w-0 flex-1 py-1.5 text-sm"
          />
          <Button
            type="submit"
            size="icon-sm"
            loading={saving}
            aria-label="Save list title"
            className="h-9 w-9"
          >
            {!saving && <Check className="h-4 w-4" aria-hidden="true" />}
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="icon-sm"
            onClick={cancelRename}
            disabled={saving}
            aria-label="Cancel rename"
            className="h-9 w-9"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        </form>
      ) : (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            {...dragHandleProps}
            disabled={dragDisabled}
            aria-label={`Drag to reorder list ${list.title}`}
            title={dragDisabled ? 'Clear filters to reorder lists' : 'Drag to reorder'}
            className="flex h-8 w-8 shrink-0 cursor-grab touch-manipulation items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white hover:text-ink focus-visible:ring-2 focus-visible:ring-brand-500 active:cursor-grabbing disabled:cursor-default disabled:opacity-40"
          >
            <GripVertical className="h-4 w-4" aria-hidden="true" />
          </button>

          <h2 className="min-w-0 flex-1 truncate text-sm font-bold text-ink" title={list.title}>
            {list.title}
          </h2>

          {isDoneList && (
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-emerald-600"
              aria-label="Completion list"
            />
          )}

          <span
            aria-label={countLabel}
            className="shrink-0 rounded-md bg-white px-2 py-0.5 text-xs font-bold text-slate-600 tabular-nums"
          >
            {count}
            {filtersActive && totalCount !== count ? (
              <span className="text-slate-400"> / {totalCount}</span>
            ) : null}
          </span>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((value) => !value)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label={`List actions for ${list.title}`}
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-white hover:text-ink focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
            </button>

            {menuOpen && (
              <div
                role="menu"
                aria-label={`Actions for list ${list.title}`}
                className="animate-scale-in absolute top-9 right-0 z-30 w-48 origin-top-right rounded-xl border border-line bg-white p-1.5 shadow-lift"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={startRename}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold text-ink transition-colors hover:bg-brand-50 focus-visible:ring-2 focus-visible:ring-brand-500"
                >
                  <Pencil className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  Rename list
                </button>
                <button
                  type="button"
                  role="menuitem"
                  disabled={!canMoveLeft || dragDisabled}
                  onClick={() => {
                    setMenuOpen(false)
                    onMove(-1)
                  }}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold text-ink transition-colors hover:bg-brand-50 focus-visible:ring-2 focus-visible:ring-brand-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeft className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  Move left
                </button>
                <button
                  type="button"
                  role="menuitem"
                  disabled={!canMoveRight || dragDisabled}
                  onClick={() => {
                    setMenuOpen(false)
                    onMove(1)
                  }}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold text-ink transition-colors hover:bg-brand-50 focus-visible:ring-2 focus-visible:ring-brand-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowRight className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  Move right
                </button>
                <div className="my-1 h-px bg-line" role="separator" />
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false)
                    onDelete()
                  }}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-red-400"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Delete list
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {error && (
        <p
          id={`list-title-error-${list.id}`}
          role="alert"
          className="mt-1.5 text-xs font-medium text-red-600"
        >
          {error}
        </p>
      )}
    </div>
  )
}
