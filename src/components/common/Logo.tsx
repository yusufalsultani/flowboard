import { cn } from '@/lib/utils'

export function Logo({ className, tone = 'dark' }: { className?: string; tone?: 'dark' | 'light' }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span
        aria-hidden="true"
        className={cn(
          'flex h-9 w-9 items-center justify-center rounded-xl shadow-sm',
          tone === 'light' ? 'bg-white/15 text-white' : 'bg-brand-600 text-white',
        )}
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <rect x="4" y="4" width="6" height="16" rx="2" fill="currentColor" />
          <rect x="14" y="4" width="6" height="10" rx="2" fill="currentColor" opacity="0.55" />
          <rect x="14" y="16" width="6" height="4" rx="2" fill="currentColor" opacity="0.55" />
        </svg>
      </span>
      <span
        className={cn(
          'text-lg font-extrabold tracking-tight',
          tone === 'light' ? 'text-white' : 'text-ink',
        )}
      >
        FlowBoard
      </span>
    </span>
  )
}
