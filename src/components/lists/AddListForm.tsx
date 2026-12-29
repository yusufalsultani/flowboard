import { useRef, useState } from 'react'
import { Plus, X } from 'lucide-react'
import { Button } from '@/components/common/Button'

interface AddListFormProps {
  onAdd: (title: string) => Promise<unknown>
}

export function AddListForm({ onAdd }: AddListFormProps) {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const openForm = () => {
    setOpen(true)
    setError(null)
    setTitle('')
    window.setTimeout(() => inputRef.current?.focus(), 0)
  }

  const closeForm = () => {
    setOpen(false)
    setError(null)
    setTitle('')
  }

  const submit = async () => {
    const clean = title.trim()
    if (!clean) {
      setError('Enter a name for the list.')
      inputRef.current?.focus()
      return
    }
    setSaving(true)
    try {
      const created = await onAdd(clean)
      if (created) {
        setTitle('')
        setError(null)
        setOpen(false)
      } else {
        setError('Could not create the list. Try again.')
      }
    } finally {
      setSaving(false)
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={openForm}
        className="flex min-h-12 w-[85vw] max-w-[19rem] shrink-0 cursor-pointer items-center gap-2 rounded-2xl bg-white/80 px-4 py-3 text-sm font-semibold text-slate-600 ring-1 ring-line transition-colors hover:bg-white hover:text-ink focus-visible:ring-2 focus-visible:ring-brand-500 sm:w-80"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        Add another list
      </button>
    )
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        void submit()
      }}
      className="w-[85vw] max-w-[19rem] shrink-0 rounded-2xl bg-white p-3 shadow-card ring-1 ring-line sm:w-80"
    >
      <label htmlFor="new-list-title" className="sr-only">
        New list title
      </label>
      <input
        ref={inputRef}
        id="new-list-title"
        type="text"
        value={title}
        maxLength={80}
        disabled={saving}
        onChange={(event) => {
          setTitle(event.target.value)
          if (error) setError(null)
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault()
            closeForm()
          }
        }}
        placeholder="Enter a list name"
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? 'new-list-error' : undefined}
        className="field-input"
      />
      {error && (
        <p id="new-list-error" role="alert" className="field-error">
          {error}
        </p>
      )}
      <div className="mt-3 flex items-center gap-2">
        <Button type="submit" size="sm" loading={saving}>
          Add list
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={closeForm}
          disabled={saving}
          aria-label="Cancel adding a list"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </form>
  )
}
