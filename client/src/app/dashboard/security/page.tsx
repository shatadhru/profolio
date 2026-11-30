// Route: /dashboard/security
// Scalvio Bangladesh
import { requireAuth } from '@scalvio/auth/permissions';
import { SecurityForm } from '@/components/dashboard/security-form';

export default async function DashboardSecurityPage() {
  const user = await requireAuth('/dashboard/security');

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Security</h1>
        <p className="text-sm text-muted-foreground">
          Update your password or permanently delete your account.
        </p>
      </div>
      <SecurityForm email={user.email} />
    </div>
  );
}
