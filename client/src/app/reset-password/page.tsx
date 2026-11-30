// Route: /reset-password
// Scalvio Bangladesh
import { AuthShell } from '@/components/auth/auth-shell';
import { ResetPasswordForm } from '@/components/auth/reset-password-form';

export default function ResetPasswordPage() {
  return (
    <AuthShell
      title="Set a new password"
      description="Choose a strong password for your Profolio account."
    >
      <ResetPasswordForm />
    </AuthShell>
  );
}
