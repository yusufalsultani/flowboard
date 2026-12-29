import { initialsFromName, cn } from '@/lib/utils'

const SIZES = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-9 w-9 text-sm',
  lg: 'h-12 w-12 text-base',
} as const

export function UserAvatar({
  name,
  size = 'md',
  className,
}: {
  name: string | null | undefined
  size?: keyof typeof SIZES
  className?: string
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-brand-600 font-bold text-white',
        SIZES[size],
        className,
      )}
    >
      {initialsFromName(name)}
    </span>
  )
}
