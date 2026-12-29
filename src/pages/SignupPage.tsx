import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { AlertCircle, CheckCircle2 } from 'lucide-react'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { Button } from '@/components/common/Button'
import { PasswordInput } from '@/components/common/PasswordInput'
import { useAuth } from '@/hooks/useAuth'
import { getAuthErrorMessage } from '@/lib/errors'

const signupSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, 'Enter your full name (at least 2 characters).')
    .max(80, 'Name must be 80 characters or fewer.'),
  email: z.string().trim().min(1, 'Enter your email address.').email('Enter a valid email address.'),
  password: z
    .string()
    .min(8, 'Use at least 8 characters for your password.')
    .max(72, 'Password must be 72 characters or fewer.'),
})

type SignupValues = z.infer<typeof signupSchema>

export default function SignupPage() {
  const { user, loading, signUp } = useAuth()
  const navigate = useNavigate()
  const [formError, setFormError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { full_name: '', email: '', password: '' },
    mode: 'onTouched',
  })

  if (!loading && user) return <Navigate to="/dashboard" replace />

  const onSubmit = async (values: SignupValues) => {
    setFormError(null)
    setSuccessMessage(null)
    try {
      const result = await signUp(values)
      if (result.needsEmailConfirmation) {
        setSuccessMessage(
          `Account created. Open the confirmation link we sent to ${values.email}, then log in.`,
        )
        return
      }
      navigate('/dashboard', { replace: true })
    } catch (error) {
      setFormError(getAuthErrorMessage(error))
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start with a free board. It takes less than a minute."
      footer={
        <>
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-brand-600 underline-offset-4 hover:underline focus-visible:rounded focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {successMessage && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm font-medium text-emerald-800"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{successMessage}</span>
          </div>
        )}

        {formError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm font-medium text-red-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{formError}</span>
          </div>
        )}

        <div>
          <label htmlFor="signup-name" className="field-label">
            Full name
          </label>
          <input
            id="signup-name"
            type="text"
            autoComplete="name"
            placeholder="Ada Lovelace"
            aria-invalid={errors.full_name ? 'true' : undefined}
            aria-describedby={errors.full_name ? 'signup-name-error' : undefined}
            className="field-input"
            {...register('full_name')}
          />
          {errors.full_name && (
            <p id="signup-name-error" role="alert" className="field-error">
              {errors.full_name.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="signup-email" className="field-label">
            Email address
          </label>
          <input
            id="signup-email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@company.com"
            aria-invalid={errors.email ? 'true' : undefined}
            aria-describedby={errors.email ? 'signup-email-error' : undefined}
            className="field-input"
            {...register('email')}
          />
          {errors.email && (
            <p id="signup-email-error" role="alert" className="field-error">
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="signup-password" className="field-label">
            Password
          </label>
          <PasswordInput
            id="signup-password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            aria-invalid={errors.password ? 'true' : undefined}
            aria-describedby={errors.password ? 'signup-password-error' : 'signup-password-hint'}
            {...register('password')}
          />
          {errors.password ? (
            <p id="signup-password-error" role="alert" className="field-error">
              {errors.password.message}
            </p>
          ) : (
            <p id="signup-password-hint" className="field-hint">
              Use 8 or more characters. A mix of letters and numbers works best.
            </p>
          )}
        </div>

        <Button type="submit" size="lg" loading={isSubmitting} className="mt-2 w-full">
          {isSubmitting ? 'Creating account...' : 'Create account'}
        </Button>

        <p className="text-center text-xs leading-relaxed text-muted">
          By creating an account you agree to keep your workspace friendly and your cards tidy.
        </p>
      </form>
    </AuthLayout>
  )
}
