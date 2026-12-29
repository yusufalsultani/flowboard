interface ErrorLike {
  message?: string
  code?: string
  details?: string
  hint?: string
}

const FRIENDLY_MESSAGES: Record<string, string> = {
  '42501': 'You do not have permission to change this item.',
  '23505': 'An item with these details already exists.',
  '23514': 'Some of the entered values are not valid. Check the form and try again.',
  '23503': 'This item is linked to something that no longer exists. Refresh and try again.',
  PGRST116: 'This item no longer exists. It may have been deleted.',
  PGRST301: 'Your session has expired. Please log in again.',
}

/** Turn Supabase / network / unknown errors into a readable message. */
export function getErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (!error) return fallback

  if (typeof error === 'string') return error

  if (error instanceof Error) {
    const code = (error as ErrorLike).code
    if (code && FRIENDLY_MESSAGES[code]) return FRIENDLY_MESSAGES[code]
    const message = error.message?.trim()
    if (!message) return fallback
    if (/failed to fetch|networkerror|load failed/i.test(message)) {
      return 'Network error. Check your internet connection and try again.'
    }
    return message
  }

  const err = error as ErrorLike
  if (err.code && FRIENDLY_MESSAGES[err.code]) return FRIENDLY_MESSAGES[err.code]
  if (err.message) return err.message
  return fallback
}

/** Translate common Supabase Auth error codes into clear text. */
export function getAuthErrorMessage(error: unknown): string {
  const err = error as ErrorLike | null
  const code = err?.code ?? ''
  const message = (err?.message ?? '').toLowerCase()

  if (code === 'invalid_credentials' || message.includes('invalid login credentials')) {
    return 'Incorrect email or password. Check the details and try again.'
  }
  if (code === 'user_already_exists' || message.includes('already registered') || message.includes('already been registered')) {
    return 'An account with this email already exists. Log in instead.'
  }
  if (code === 'email_not_confirmed' || message.includes('email not confirmed')) {
    return 'Your email is not confirmed yet. Open the link in your inbox, then log in.'
  }
  if (code === 'over_request_rate_limit' || message.includes('rate limit') || message.includes('too many requests')) {
    return 'Too many requests. Wait a minute and try again.'
  }
  if (code === 'weak_password' || message.includes('password should be')) {
    return 'This password is too weak. Use at least 8 characters.'
  }
  if (code === 'validation_failed' && message.includes('email')) {
    return 'Enter a valid email address.'
  }
  if (message.includes('failed to fetch')) {
    return 'Cannot reach the server. Check your internet connection and try again.'
  }
  return getErrorMessage(error, 'Authentication failed. Please try again.')
}
