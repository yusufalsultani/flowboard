import { Database, FileCode2, KeyRound, Rocket } from 'lucide-react'
import { Logo } from '@/components/common/Logo'

const STEPS = [
  {
    icon: Database,
    title: 'Create a Supabase project',
    text: 'Go to supabase.com, create a project, and open the SQL editor.',
  },
  {
    icon: FileCode2,
    title: 'Run the database migration',
    text: 'Paste the contents of supabase/migrations/20261229000001_init.sql into the SQL editor and run it. It creates the tables, triggers, indexes and Row Level Security policies.',
  },
  {
    icon: KeyRound,
    title: 'Add your public keys',
    text: 'Copy .env.example to .env, then fill in the Project URL and the anon public key from Project Settings -> API. Never use the service_role key in the frontend.',
  },
  {
    icon: Rocket,
    title: 'Restart the app',
    text: 'Restart the dev server, then create an account on the signup page and start building boards.',
  },
]

export default function SetupPage() {
  return (
    <div className="min-h-dvh bg-canvas px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-2xl">
        <Logo />

        <div className="mt-8 rounded-2xl bg-white p-6 shadow-card sm:p-8">
          <span className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold tracking-wide text-amber-800 uppercase">
            Setup needed
          </span>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Connect Supabase to start FlowBoard
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            This app stores accounts, boards, lists and cards in Supabase. The frontend is ready,
            but the backend settings are missing. Complete these four steps and the app will start
            working.
          </p>

          <ol className="mt-8 space-y-6">
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <step.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-sm font-bold text-ink">
                    {index + 1}. {step.title}
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-8 rounded-xl bg-brand-950 p-4 font-mono text-xs leading-relaxed text-brand-100 sm:text-sm">
            <p className="text-brand-300"># .env</p>
            <p>VITE_SUPABASE_URL=https://your-project-ref.supabase.co</p>
            <p>VITE_SUPABASE_ANON_KEY=your-anon-public-key</p>
          </div>

          <p className="mt-6 text-xs leading-relaxed text-muted">
            More details, including SQL snippets and email confirmation settings, are in README.md.
          </p>
        </div>
      </div>
    </div>
  )
}
