// Route: /admin/roles
// Scalvio Bangladesh
import Link from 'next/link';
import { requireSuperAdmin } from '@scalvio/auth/permissions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const ROLE_MATRIX = [
  {
    role: 'User',
    badge: 'user',
    permissions: ['Manage own profile & avatar', 'Change own email & password', 'Delete own account'],
  },
  {
    role: 'Admin',
    badge: 'admin',
    permissions: [
      'All User permissions',
      'View & search registered users',
      'Edit user profiles & suspend/restore accounts',
      'Trigger password recovery emails',
    ],
  },
  {
    role: 'Super Admin',
    badge: 'super_admin',
    permissions: [
      'All Admin permissions',
      'Assign & revoke admin/super_admin roles',
      'Delete any non-self account',
      'Inspect system overview & audit logs',
    ],
  },
];

export default async function SuperAdminRolesPage() {
  await requireSuperAdmin();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Role Management</h1>
          <p className="text-sm text-muted-foreground">
            Server-enforced RBAC hierarchy. Assign or revoke roles from any user detail page.
          </p>
        </div>
        <Button className="rounded-2xl" render={<Link href="/admin/users" />}>
          Manage User Roles
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {ROLE_MATRIX.map((item) => (
          <Card key={item.badge} className="rounded-2xl border-border">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{item.role}</CardTitle>
                <Badge variant="secondary">{item.badge}</Badge>
              </div>
              <CardDescription>Enforced by Express middleware &amp; Supabase RLS</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
                {item.permissions.map((perm) => (
                  <li key={perm}>• {perm}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
