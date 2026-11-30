// Route: /admin/system
// Scalvio Bangladesh
import { requireSuperAdmin } from '@scalvio/auth/permissions';
import { SystemPanel } from '@/components/admin/system-panel';

export default async function SuperAdminSystemPage() {
  await requireSuperAdmin();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">System &amp; Audit Logs</h1>
        <p className="text-sm text-muted-foreground">
          Monitor platform counts and privileged administrative actions.
        </p>
      </div>
      <SystemPanel />
    </div>
  );
}
