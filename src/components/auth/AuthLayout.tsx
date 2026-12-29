import type { ReactNode } from 'react'
import { CheckCircle2, GripVertical, ShieldCheck, Workflow } from 'lucide-react'
import { Logo } from '@/components/common/Logo'

const HIGHLIGHTS = [
  {
    icon: GripVertical,
    title: 'Drag, drop, done',
    text: 'Move cards between lists and every change is saved right away.',
  },
  {
    icon: Workflow,
    title: 'A workflow that fits',
    text: 'Start with To Do, In Progress, Review and Done. Add your own lists any time.',
  },
  {
    icon: ShieldCheck,
    title: 'Private by default',
    text: 'Your boards are protected by database rules tied to your account.',
  },
]

export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string
  subtitle: string
  children: ReactNode
  footer?: ReactNode
}) {
  return (
    <div className="flex min-h-dvh bg-canvas">
      <aside className="relative hidden w-[46%] flex-col justify-between overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-violet-600 p-10 text-white lg:flex xl:p-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-white/10 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-violet-400/20 blur-3xl"
        />

        <Logo tone="light" className="relative" />

        <div className="relative max-w-md">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-brand-100 uppercase">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Simple project management
          </p>
          <h1 className="text-3xl leading-tight font-extrabold tracking-tight xl:text-4xl">
            Plan the work. See the progress. Ship it.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-brand-100">
            FlowBoard gives your team a clear Kanban view of every task, from first idea to done.
          </p>

          <ul className="mt-10 space-y-5">
            {HIGHLIGHTS.map((item) => (
              <li key={item.title} className="flex gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10">
                  <item.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-sm font-bold">{item.title}</span>
                  <span className="mt-0.5 block text-sm leading-relaxed text-brand-100">
                    {item.text}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-brand-200">
          © {new Date().getFullYear()} FlowBoard. Built for focused teams.
        </p>
      </aside>

      <main className="flex flex-1 flex-col px-5 py-8 sm:px-10">
        <div className="mb-8 lg:hidden">
          <Logo />
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
          <div className="rounded-2xl bg-white p-6 shadow-card sm:p-8">
            <h2 className="text-2xl font-extrabold tracking-tight text-ink">{title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{subtitle}</p>
            <div className="mt-6">{children}</div>
          </div>
          {footer && <div className="mt-5 text-center text-sm text-muted">{footer}</div>}
        </div>
      </main>
    </div>
  )
}
