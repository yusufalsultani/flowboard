import { useEffect, useRef } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  History,
  LayoutGrid,
  ListPlus,
  Pencil,
  Plus,
  SquarePen,
  Trash2,
  X,
  type LucideIcon,
} from 'lucide-react'
import { ACTIONS } from '@/lib/constants'
import { formatRelativeTime, cn } from '@/lib/utils'
import type { ActivityLog, Card } from '@/types'

const ACTION_ICONS: Record<string, { icon: LucideIcon; tone: string }> = {
  [ACTIONS.boardCreated]: { icon: LayoutGrid, tone: 'bg-brand-50 text-brand-600' },
  [ACTIONS.boardUpdated]: { icon: SquarePen, tone: 'bg-brand-50 text-brand-600' },
  [ACTIONS.listCreated]: { icon: ListPlus, tone: 'bg-violet-50 text-violet-600' },
  [ACTIONS.listRenamed]: { icon: Pencil, tone: 'bg-violet-50 text-violet-600' },
  [ACTIONS.listDeleted]: { icon: Trash2, tone: 'bg-slate-100 text-slate-500' },
  [ACTIONS.listMoved]: { icon: ArrowRight, tone: 'bg-violet-50 text-violet-600' },
  [ACTIONS.cardCreated]: { icon: Plus, tone: 'bg-teal-50 text-teal-700' },
  [ACTIONS.cardUpdated]: { icon: Pencil, tone: 'bg-amber-50 text-amber-700' },
  [ACTIONS.cardDeleted]: { icon: Trash2, tone: 'bg-slate-100 text-slate-500' },
  [ACTIONS.cardMoved]: { icon: ArrowRight, tone: 'bg-sky-50 text-sky-700' },
  [ACTIONS.cardCompleted]: { icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-700' },
}

function describeActivity(activity: ActivityLog, cards: Card[]): string {
  const card = activity.card_id ? cards.find((item) => item.id === activity.card_id) : null
  const cardName = card ? ` "${card.title}"` : ''

  switch (activity.action) {
    case ACTIONS.boardCreated:
      return 'created this board'
    case ACTIONS.boardUpdated:
      return 'updated the board details'
    case ACTIONS.listCreated:
      return 'added a new list'
    case ACTIONS.listRenamed:
      return 'renamed a list'
    case ACTIONS.listDeleted:
      return 'deleted a list'
    case ACTIONS.listMoved:
      return 'reordered the lists'
    case ACTIONS.cardCreated:
      return `created task${cardName}`
    case ACTIONS.cardUpdated:
      return `updated task${cardName}`
    case ACTIONS.cardDeleted:
      return 'deleted a task'
    case ACTIONS.cardMoved:
      return `moved task${cardName} to another list`
    case ACTIONS.cardCompleted:
      return `completed task${cardName}`
    default:
      return activity.action.replace('.', ' ')
  }
}

interface ActivityPanelProps {
  open: boolean
  onClose: () => void
  activities: ActivityLog[]
  cards: Card[]
}

export function ActivityPanel({ open, onClose, activities, cards }: ActivityPanelProps) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    const timer = window.setTimeout(() => closeRef.current?.focus(), 0)
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      window.clearTimeout(timer)
      document.body.style.overflow = overflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="animate-fade-in absolute inset-0 bg-brand-950/50"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Board activity"
        className="animate-fade-in relative flex h-full w-full max-w-sm flex-col bg-white shadow-lift"
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-5">
          <h2 className="flex items-center gap-2 text-base font-bold text-ink">
            <History className="h-4.5 w-4.5 text-brand-600" aria-hidden="true" />
            Activity
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close activity panel"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-brand-50 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="kanban-scroll min-h-0 flex-1 overflow-y-auto px-5 py-4">
          {activities.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-10 text-center">
              <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                <History className="h-6 w-6" aria-hidden="true" />
              </span>
              <p className="text-sm font-bold text-ink">No activity yet</p>
              <p className="mt-1 max-w-xs text-sm leading-relaxed text-muted">
                Changes to this board and its cards will show up here.
              </p>
            </div>
          ) : (
            <ol className="space-y-4">
              {activities.map((activity) => {
                const meta = ACTION_ICONS[activity.action] ?? {
                  icon: History,
                  tone: 'bg-slate-100 text-slate-500',
                }
                return (
                  <li key={activity.id} className="flex items-start gap-3">
                    <span
                      className={cn(
                        'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                        meta.tone,
                      )}
                    >
                      <meta.icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm leading-relaxed break-words text-slate-700">
                        <span className="font-semibold text-ink">You</span>{' '}
                        {describeActivity(activity, cards)}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        {formatRelativeTime(activity.created_at)}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ol>
          )}
        </div>
      </aside>
    </div>
  )
}
