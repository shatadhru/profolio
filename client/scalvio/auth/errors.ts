// Route: /scalvio/auth/errors.ts
// Scalvio Bangladesh

export function getAuthErrorMessage(err: unknown): string {
  const message =
    err instanceof Error
      ? err.message
      : typeof err === 'object' && err !== null && 'message' in err
        ? String((err as { message: unknown }).message)
        : '';

  const lower = message.toLowerCase();

  if (lower.includes('invalid login credentials')) {
    return 'Invalid email or password. Please check your credentials and try again.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Please verify your email address before signing in.';
  }
  if (lower.includes('user already registered') || lower.includes('already been registered')) {
    return 'An account with this email already exists. Try signing in or resetting your password.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Too many attempts. Please wait a moment before trying again.';
  }
  if (lower.includes('expired') || lower.includes('otp_expired') || lower.includes('invalid token')) {
    return 'This verification or recovery link has expired or is invalid. Please request a new one.';
  }
  if (lower.includes('same password')) {
    return 'Your new password must be different from your current password.';
  }
  if (lower.includes('network') || lower.includes('failed to fetch')) {
    return 'Unable to reach the server. Please check your connection and try again.';
  }

  return message || 'Something went wrong. Please try again.';
}
