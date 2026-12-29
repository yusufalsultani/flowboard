import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Check, Clock, Tag, Trash2, UserRound } from 'lucide-react'
import { Button } from '@/components/common/Button'
import { Modal } from '@/components/common/Modal'
import { LABELS, PRIORITIES, PRIORITY_MAP } from '@/lib/constants'
import { cn, formatDateTime } from '@/lib/utils'
import type { Card, CardInput } from '@/types'

const cardSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Enter a task title.')
    .max(200, 'Title must be 200 characters or fewer.'),
  description: z.string().trim().max(2000, 'Description must be 2000 characters or fewer.'),
  priority: z.enum(['low', 'medium', 'high']),
  due_date: z.string(),
  labels: z.array(z.string()),
  assignee: z.string().trim().max(80, 'Name must be 80 characters or fewer.'),
})

type CardFormValues = z.infer<typeof cardSchema>

interface CardModalProps {
  listTitle: string
  card?: Card
  onClose: () => void
  onSubmit: (input: CardInput) => Promise<boolean>
  /** When given (edit mode), the parent opens the delete confirmation. */
  onRequestDelete?: () => void
}

export function CardModal({ listTitle, card, onClose, onSubmit, onRequestDelete }: CardModalProps) {
  const isEdit = Boolean(card)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CardFormValues>({
    resolver: zodResolver(cardSchema),
    defaultValues: {
      title: card?.title ?? '',
      description: card?.description ?? '',
      priority: card?.priority ?? 'medium',
      due_date: card?.due_date ?? '',
      labels: card?.labels ?? [],
      assignee: card?.assignee ?? '',
    },
    mode: 'onTouched',
  })

  const priority = watch('priority')
  const labels = watch('labels')

  const toggleLabel = (labelId: string) => {
    const next = labels.includes(labelId)
      ? labels.filter((item) => item !== labelId)
      : [...labels, labelId]
    setValue('labels', next, { shouldDirty: true })
  }

  const submit = async (values: CardFormValues) => {
    await onSubmit({
      title: values.title.trim(),
      description: values.description.trim(),
      priority: values.priority,
      due_date: values.due_date || null,
      labels: values.labels,
      assignee: values.assignee.trim() || null,
    })
  }

  return (
    <Modal
      open
      onClose={onClose}
      busy={isSubmitting}
      size="lg"
      title={isEdit ? 'Task details' : 'Create a task'}
      description={`In list: ${listTitle}`}
      footer={
        <>
          {isEdit && onRequestDelete && (
            <Button
              variant="danger-ghost"
              onClick={onRequestDelete}
              disabled={isSubmitting}
              className="sm:mr-auto"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Delete task
            </Button>
          )}
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="card-form" loading={isSubmitting}>
            {isEdit ? 'Save changes' : 'Create task'}
          </Button>
        </>
      }
    >
      <form id="card-form" onSubmit={handleSubmit(submit)} noValidate className="space-y-5">
        <div>
          <label htmlFor="card-title" className="field-label">
            Title <span className="text-red-600">*</span>
          </label>
          <input
            id="card-title"
            type="text"
            placeholder="e.g. Design the landing page hero"
            autoComplete="off"
            aria-invalid={errors.title ? 'true' : undefined}
            aria-describedby={errors.title ? 'card-title-error' : undefined}
            className="field-input"
            {...register('title')}
          />
          {errors.title && (
            <p id="card-title-error" role="alert" className="field-error">
              {errors.title.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="card-description" className="field-label">
            Description
          </label>
          <textarea
            id="card-description"
            rows={4}
            placeholder="Add details, links or acceptance criteria..."
            aria-invalid={errors.description ? 'true' : undefined}
            aria-describedby={
              errors.description ? 'card-description-error' : 'card-description-hint'
            }
            className="field-input resize-y"
            {...register('description')}
          />
          {errors.description ? (
            <p id="card-description-error" role="alert" className="field-error">
              {errors.description.message}
            </p>
          ) : (
            <p id="card-description-hint" className="field-hint">
              Optional. Shown on the card as a short preview.
            </p>
          )}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <fieldset>
            <legend className="field-label">Priority</legend>
            <div role="radiogroup" aria-label="Priority" className="grid grid-cols-3 gap-2">
              {PRIORITIES.map((option) => {
                const selected = priority === option.value
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setValue('priority', option.value, { shouldValidate: true })}
                    className={cn(
                      'flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2',
                      selected
                        ? 'border-brand-500 bg-brand-50 text-brand-700'
                        : 'border-line bg-white text-slate-600 hover:border-brand-300 hover:bg-brand-50/50',
                    )}
                  >
                    <span
                      className={cn('h-2 w-2 rounded-full', PRIORITY_MAP[option.value].dotClass)}
                      aria-hidden="true"
                    />
                    {option.label}
                  </button>
                )
              })}
            </div>
          </fieldset>

          <div>
            <label htmlFor="card-due-date" className="field-label">
              Due date
            </label>
            <input
              id="card-due-date"
              type="date"
              aria-describedby="card-due-date-hint"
              className="field-input"
              {...register('due_date')}
            />
            <p id="card-due-date-hint" className="field-hint">
              Leave empty for no due date.
            </p>
          </div>
        </div>

        <fieldset>
          <legend className="field-label">
            <span className="inline-flex items-center gap-1.5">
              <Tag className="h-4 w-4 text-slate-500" aria-hidden="true" />
              Labels
            </span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {LABELS.map((label) => {
              const selected = labels.includes(label.id)
              return (
                <button
                  key={label.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleLabel(label.id)}
                  className={cn(
                    'inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2',
                    selected
                      ? 'border-brand-500 bg-brand-50 text-brand-700'
                      : 'border-line bg-white text-slate-600 hover:border-brand-300 hover:bg-brand-50/50',
                  )}
                >
                  <span className={cn('h-2 w-2 rounded-full', label.dotClass)} aria-hidden="true" />
                  {label.name}
                  {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                </button>
              )
            })}
          </div>
          <p className="field-hint">Select one or more labels. Click again to remove.</p>
        </fieldset>

        <div>
          <label htmlFor="card-assignee" className="field-label">
            <span className="inline-flex items-center gap-1.5">
              <UserRound className="h-4 w-4 text-slate-500" aria-hidden="true" />
              Assignee
            </span>
          </label>
          <input
            id="card-assignee"
            type="text"
            placeholder="Name or email (optional)"
            autoComplete="off"
            aria-invalid={errors.assignee ? 'true' : undefined}
            aria-describedby={errors.assignee ? 'card-assignee-error' : 'card-assignee-hint'}
            className="field-input"
            {...register('assignee')}
          />
          {errors.assignee ? (
            <p id="card-assignee-error" role="alert" className="field-error">
              {errors.assignee.message}
            </p>
          ) : (
            <p id="card-assignee-hint" className="field-hint">
              Optional. Shows who owns this task.
            </p>
          )}
        </div>

        {card && (
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line pt-4 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Created {formatDateTime(card.created_at)}
            </span>
            <span>Last updated {formatDateTime(card.updated_at)}</span>
          </p>
        )}
      </form>
    </Modal>
  )
}
