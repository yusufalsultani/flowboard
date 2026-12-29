import type { Priority } from '@/types'

export interface LabelOption {
  id: string
  name: string
  /** Tailwind classes for the chip: light background, dark readable text, border. */
  chipClass: string
  dotClass: string
}

export const LABELS: LabelOption[] = [
  { id: 'feature', name: 'Feature', chipClass: 'bg-indigo-50 text-indigo-700 border-indigo-200', dotClass: 'bg-indigo-500' },
  { id: 'bug', name: 'Bug', chipClass: 'bg-rose-50 text-rose-700 border-rose-200', dotClass: 'bg-rose-500' },
  { id: 'design', name: 'Design', chipClass: 'bg-pink-50 text-pink-700 border-pink-200', dotClass: 'bg-pink-500' },
  { id: 'docs', name: 'Docs', chipClass: 'bg-amber-50 text-amber-800 border-amber-200', dotClass: 'bg-amber-500' },
  { id: 'research', name: 'Research', chipClass: 'bg-teal-50 text-teal-700 border-teal-200', dotClass: 'bg-teal-500' },
  { id: 'urgent', name: 'Urgent', chipClass: 'bg-orange-50 text-orange-700 border-orange-200', dotClass: 'bg-orange-500' },
]

export const LABEL_MAP: Record<string, LabelOption> = Object.fromEntries(
  LABELS.map((label) => [label.id, label]),
)

export const PRIORITIES: {
  value: Priority
  label: string
  chipClass: string
  dotClass: string
  barClass: string
}[] = [
  {
    value: 'low',
    label: 'Low',
    chipClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500',
    barClass: 'bg-emerald-400',
  },
  {
    value: 'medium',
    label: 'Medium',
    chipClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-500',
    barClass: 'bg-amber-400',
  },
  {
    value: 'high',
    label: 'High',
    chipClass: 'bg-rose-50 text-rose-700 border-rose-200',
    dotClass: 'bg-rose-500',
    barClass: 'bg-rose-500',
  },
]

export const PRIORITY_MAP = Object.fromEntries(
  PRIORITIES.map((priority) => [priority.value, priority]),
) as Record<Priority, (typeof PRIORITIES)[number]>

export interface BoardBackground {
  id: string
  name: string
  /** CSS background value, used for board headers and board cards. */
  gradient: string
  /** A darker solid tone for text accents. */
  accent: string
}

export const BOARD_BACKGROUNDS: BoardBackground[] = [
  { id: 'indigo', name: 'Indigo', gradient: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)', accent: '#4f46e5' },
  { id: 'ocean', name: 'Ocean', gradient: 'linear-gradient(135deg, #0369a1 0%, #2563eb 100%)', accent: '#0369a1' },
  { id: 'emerald', name: 'Emerald', gradient: 'linear-gradient(135deg, #047857 0%, #0d9488 100%)', accent: '#047857' },
  { id: 'sunset', name: 'Sunset', gradient: 'linear-gradient(135deg, #ea580c 0%, #db2777 100%)', accent: '#c2410c' },
  { id: 'rose', name: 'Rose', gradient: 'linear-gradient(135deg, #be123c 0%, #f43f5e 100%)', accent: '#be123c' },
  { id: 'amber', name: 'Amber', gradient: 'linear-gradient(135deg, #b45309 0%, #d97706 100%)', accent: '#b45309' },
  { id: 'slate', name: 'Slate', gradient: 'linear-gradient(135deg, #334155 0%, #0f172a 100%)', accent: '#334155' },
  { id: 'violet', name: 'Violet', gradient: 'linear-gradient(135deg, #6d28d9 0%, #a21caf 100%)', accent: '#6d28d9' },
]

export const DEFAULT_BACKGROUND = BOARD_BACKGROUNDS[0]

export function getBackground(id: string): BoardBackground {
  return BOARD_BACKGROUNDS.find((bg) => bg.id === id) ?? DEFAULT_BACKGROUND
}

export const DEFAULT_LIST_TITLES = ['To Do', 'In Progress', 'Review', 'Done']

/** Activity action codes stored in activity_logs.action. */
export const ACTIONS = {
  boardCreated: 'board.created',
  boardUpdated: 'board.updated',
  listCreated: 'list.created',
  listRenamed: 'list.updated',
  listDeleted: 'list.deleted',
  listMoved: 'list.moved',
  cardCreated: 'card.created',
  cardUpdated: 'card.updated',
  cardDeleted: 'card.deleted',
  cardMoved: 'card.moved',
  cardCompleted: 'card.completed',
} as const

export const ACTION_TEXT: Record<string, string> = {
  [ACTIONS.boardCreated]: 'created the board',
  [ACTIONS.boardUpdated]: 'updated the board',
  [ACTIONS.listCreated]: 'added a list',
  [ACTIONS.listRenamed]: 'renamed a list',
  [ACTIONS.listDeleted]: 'deleted a list',
  [ACTIONS.listMoved]: 'reordered a list',
  [ACTIONS.cardCreated]: 'created a task',
  [ACTIONS.cardUpdated]: 'updated a task',
  [ACTIONS.cardDeleted]: 'deleted a task',
  [ACTIONS.cardMoved]: 'moved a task',
  [ACTIONS.cardCompleted]: 'completed a task',
}
