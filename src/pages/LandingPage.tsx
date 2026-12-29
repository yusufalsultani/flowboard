import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  GripVertical,
  Layers,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { Logo } from '@/components/common/Logo'

const FEATURES = [
  {
    icon: Layers,
    title: 'Stage 3D view',
    text: 'See your lists as steps on a stage. Cards tilt, lift and fall into place when you drag them.',
  },
  {
    icon: GripVertical,
    title: 'Drag, drop, saved',
    text: 'Move cards between lists and reorder them. Every change is saved right away.',
  },
  {
    icon: Search,
    title: 'Find any task fast',
    text: 'Search by text and filter by priority, label, due date or list.',
  },
  {
    icon: CheckCircle2,
    title: 'Work that flows',
    text: 'Start with To Do, In Progress, Review and Done. Add your own lists any time.',
  },
  {
    icon: ShieldCheck,
    title: 'Private by default',
    text: 'Your boards are protected by database rules tied to your account.',
  },
]

const PREVIEW_LISTS = [
  {
    title: 'To Do',
    cards: [
      { title: 'Plan the launch page', tag: 'Design', tone: 'bg-pink-50 text-pink-700 border-pink-200' },
      { title: 'Write the release notes', tag: 'Docs', tone: 'bg-amber-50 text-amber-800 border-amber-200' },
    ],
  },
  {
    title: 'In Progress',
    cards: [
      { title: 'Build the 3D stage view', tag: 'Feature', tone: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
    ],
  },
  {
    title: 'Done',
    cards: [{ title: 'Fix the signup path', tag: 'Bug', tone: 'bg-rose-50 text-rose-700 border-rose-200' }],
  },
]

function StagePreview() {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto w-full max-w-xl overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-600 to-violet-600 p-6 shadow-lift sm:p-10"
    >
      <div className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-white/15 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-10 h-64 w-64 rounded-full bg-violet-300/25 blur-3xl" />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/25 to-transparent"
        style={{ clipPath: 'polygon(0 55%, 100% 20%, 100% 100%, 0 100%)' }}
      />

      <div className="relative mb-5 flex items-center justify-between text-white">
        <div>
          <p className="text-xs font-semibold tracking-wide text-brand-100 uppercase">Product launch</p>
          <p className="text-lg font-extrabold">Stage view</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-brand-50">
          <Sparkles className="h-3.5 w-3.5" />
          3D on
        </span>
      </div>

      <div className="stage-preview relative flex items-start gap-4">
        {PREVIEW_LISTS.map((list) => (
          <div
            key={list.title}
            className="stage-preview-column min-w-0 flex-1 rounded-2xl bg-white/95 p-2.5 shadow-xl ring-1 ring-white/40"
          >
            <p className="px-1.5 pt-1 pb-2 text-xs font-bold text-ink">{list.title}</p>
            <div className="space-y-2">
              {list.cards.map((card) => (
                <div
                  key={card.title}
                  className="rounded-xl bg-white p-2.5 shadow-md ring-1 ring-slate-200"
                >
                  <span
                    className={`inline-block rounded-md border px-1.5 py-0.5 text-[9px] leading-none font-semibold ${card.tone}`}
                  >
                    {card.tag}
                  </span>
                  <p className="mt-1.5 text-[11px] leading-snug font-semibold text-ink">{card.title}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function LandingPage() {
  return (
    <div className="min-h-dvh bg-canvas">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Logo />
        <nav className="flex items-center gap-2">
          <Link
            to="/login"
            className="inline-flex h-10 items-center rounded-xl px-4 text-sm font-semibold text-ink transition-colors hover:bg-brand-50 focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            Sign in
          </Link>
          <Link
            to="/signup"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700 focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
          >
            Get started
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </nav>
      </header>

      <main>
        <section className="mx-auto grid w-full max-w-6xl items-center gap-10 px-5 pt-6 pb-16 sm:px-8 lg:grid-cols-2 lg:gap-14 lg:pt-12 lg:pb-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold tracking-wide text-brand-700 uppercase">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Kanban with a new angle
            </p>
            <h1 className="mt-5 text-4xl leading-tight font-extrabold tracking-tight text-ink sm:text-5xl">
              Move work forward on a <span className="text-brand-600">3D stage</span>.
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
              FlowBoard turns your lists into steps on a stage. Cards tilt, lift and fall into place
              as you drag them. It looks alive, and it saves in real time.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/signup"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700 focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
              >
                Create a free account
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/login"
                className="inline-flex h-12 items-center justify-center rounded-xl border border-line bg-white px-6 text-sm font-semibold text-ink transition-colors hover:border-brand-300 hover:bg-brand-50 focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                I already have an account
              </Link>
            </div>
            <p className="mt-4 text-xs text-muted">
              No credit card needed. Your boards stay private to your account.
            </p>
          </div>

          <StagePreview />
        </section>

        <section className="border-y border-line bg-white">
          <div className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-8 lg:py-20">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                Everything a clear board needs
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                Simple tools that keep your team focused on the next step.
              </p>
            </div>
            <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feature) => (
                <li
                  key={feature.title}
                  className="rounded-2xl bg-canvas p-5 ring-1 ring-line transition-shadow hover:shadow-card"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white">
                    <feature.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-base font-bold text-ink">{feature.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{feature.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-5 py-16 text-center sm:px-8 lg:py-20">
          <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Ready to step onto the stage?
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted sm:text-base">
            Sign up in a minute and turn your first board into a stage.
          </p>
          <Link
            to="/signup"
            className="mt-7 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700 focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
          >
            Get started
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-5 py-6 sm:flex-row sm:px-8">
          <Logo />
          <p className="text-xs text-muted">
            © {new Date().getFullYear()} FlowBoard. Built for focused teams.
          </p>
        </div>
      </footer>
    </div>
  )
}
