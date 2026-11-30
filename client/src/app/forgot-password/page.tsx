// Route: /forgot-password
// Scalvio Bangladesh
import { AuthShell } from '@/components/auth/auth-shell';
import { ForgotPasswordForm } from '@/components/auth/forgot-password-form';

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Reset your password"
      description="Enter your email address and we will send you a recovery link."
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
