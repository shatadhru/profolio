// Route: /register
// Scalvio Bangladesh
import { AuthShell } from '@/components/auth/auth-shell';
import { RegisterForm } from '@/components/auth/register-form';

export default function RegisterPage() {
  return (
    <AuthShell
      title="Create your account"
      description="Start building your portfolio and auto-generated CV."
    >
      <RegisterForm />
    </AuthShell>
  );
}
