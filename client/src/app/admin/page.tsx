// Route: /admin
// Scalvio Bangladesh
import { requireAdmin } from '@scalvio/auth/permissions';
import { AdminOverview } from '@/components/admin/admin-overview';
import { UsersTable } from '@/components/admin/users-table';

export default async function AdminOverviewPage() {
  await requireAdmin();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Admin Console</h1>
        <p className="text-sm text-muted-foreground">
          Monitor registered accounts, manage user profiles, and enforce access policies.
        </p>
      </div>
      <AdminOverview />
      <UsersTable />
    </div>
  );
}
