// Route: /dashboard/settings
// Scalvio Bangladesh
import { requireAuth } from '@scalvio/auth/permissions';
import { SettingsForm } from '@/components/dashboard/settings-form';

export default async function DashboardSettingsPage() {
  const user = await requireAuth('/dashboard/settings');

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage your primary email address and verification status.
        </p>
      </div>
      <SettingsForm currentEmail={user.email} emailVerified={user.emailVerified} />
    </div>
  );
}
