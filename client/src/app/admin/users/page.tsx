// Route: /admin/users
// Scalvio Bangladesh
import { requireAdmin } from '@scalvio/auth/permissions';
import { UsersTable } from '@/components/admin/users-table';

export default async function AdminUsersPage() {
  await requireAdmin();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">User Management</h1>
        <p className="text-sm text-muted-foreground">
          Search, filter, and inspect registered portfolio users.
        </p>
      </div>
      <UsersTable />
    </div>
  );
}
