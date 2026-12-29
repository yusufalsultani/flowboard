import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Check } from 'lucide-react'
import { Button } from '@/components/common/Button'
import { Modal } from '@/components/common/Modal'
import { BOARD_BACKGROUNDS, DEFAULT_BACKGROUND, getBackground } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { BoardInput } from '@/types'

const boardSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Enter a board title.')
    .max(120, 'Title must be 120 characters or fewer.'),
  description: z.string().trim().max(500, 'Description must be 500 characters or fewer.'),
  background: z.string().min(1, 'Pick a background.'),
})

type BoardFormValues = z.infer<typeof boardSchema>

interface BoardFormModalProps {
  mode: 'create' | 'edit'
  initial?: BoardInput
  onClose: () => void
  onSubmit: (input: BoardInput) => Promise<boolean>
}

export function BoardFormModal({ mode, initial, onClose, onSubmit }: BoardFormModalProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<BoardFormValues>({
    resolver: zodResolver(boardSchema),
    defaultValues: {
      title: initial?.title ?? '',
      description: initial?.description ?? '',
      background: initial?.background ?? DEFAULT_BACKGROUND.id,
    },
    mode: 'onTouched',
  })

  const selectedBackground = watch('background')
  const background = getBackground(selectedBackground)
  const isEdit = mode === 'edit'

  const submit = async (values: BoardFormValues) => {
    await onSubmit({
      title: values.title.trim(),
      description: values.description.trim(),
      background: values.background,
    })
  }

  return (
    <Modal
      open
      onClose={onClose}
      busy={isSubmitting}
      title={isEdit ? 'Edit board' : 'Create a new board'}
      description={
        isEdit
          ? 'Update the board title, description or background.'
          : 'Give your board a name and a look. You can change it later.'
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="board-form" loading={isSubmitting}>
            {isEdit ? 'Save changes' : 'Create board'}
          </Button>
        </>
      }
    >
      <form id="board-form" onSubmit={handleSubmit(submit)} noValidate className="space-y-5">
        <div
          className="flex h-24 items-end rounded-xl p-4"
          style={{ background: background.gradient }}
          aria-hidden="true"
        >
          <span className="line-clamp-1 text-base font-bold text-white drop-shadow-sm">
            {watch('title').trim() || 'Board preview'}
          </span>
        </div>

        <div>
          <label htmlFor="board-title" className="field-label">
            Board title <span className="text-red-600">*</span>
          </label>
          <input
            id="board-title"
            type="text"
            placeholder="e.g. Website relaunch"
            autoComplete="off"
            aria-invalid={errors.title ? 'true' : undefined}
            aria-describedby={errors.title ? 'board-title-error' : undefined}
            className="field-input"
            {...register('title')}
          />
          {errors.title && (
            <p id="board-title-error" role="alert" className="field-error">
              {errors.title.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="board-description" className="field-label">
            Description
          </label>
          <textarea
            id="board-description"
            rows={3}
            placeholder="What is this board for?"
            aria-invalid={errors.description ? 'true' : undefined}
            aria-describedby={
              errors.description ? 'board-description-error' : 'board-description-hint'
            }
            className="field-input resize-y"
            {...register('description')}
          />
          {errors.description ? (
            <p id="board-description-error" role="alert" className="field-error">
              {errors.description.message}
            </p>
          ) : (
            <p id="board-description-hint" className="field-hint">
              Optional. Up to 500 characters.
            </p>
          )}
        </div>

        <fieldset>
          <legend className="field-label">Background</legend>
          <div className="grid grid-cols-4 gap-2.5">
            {BOARD_BACKGROUNDS.map((option) => {
              const selected = option.id === selectedBackground
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setValue('background', option.id, { shouldValidate: true })}
                  aria-pressed={selected}
                  aria-label={`${option.name} background`}
                  title={option.name}
                  style={{ background: option.gradient }}
                  className={cn(
                    'flex h-12 cursor-pointer items-center justify-center rounded-xl transition-transform duration-150 hover:scale-[1.03] focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2',
                    selected && 'ring-2 ring-ink ring-offset-2',
                  )}
                >
                  {selected && <Check className="h-5 w-5 text-white" aria-hidden="true" />}
                </button>
              )
            })}
          </div>
          <p className="field-hint">Selected: {background.name}</p>
        </fieldset>
      </form>
    </Modal>
  )
}
