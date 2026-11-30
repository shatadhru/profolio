// Route: /admin/settings
// Scalvio Bangladesh
import { requireAdmin } from '@scalvio/auth/permissions';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default async function AdminSettingsPage() {
  await requireAdmin();

  const googleEnabled = process.env.NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED === 'true';

  const checks = [
    {
      name: 'Database Row Level Security (RLS)',
      status: 'Enforced',
      detail: 'Non-recursive get_my_role() policies + column escalation trigger on public.profiles.',
    },
    {
      name: 'Google OAuth Provider',
      status: googleEnabled ? 'Enabled' : 'Disabled',
      detail: 'Requires Google Client ID & Secret configured in Supabase Dashboard -> Authentication -> Providers.',
    },
    {
      name: 'Express API Rate Limiting & CORS',
      status: 'Active',
      detail: '120 req/min per IP, strict CLIENT_ORIGIN CORS, and JWT verification via SUPABASE_SECRET_KEY.',
    },
    {
      name: 'Super Admin Bootstrap',
      status: 'Server-Only',
      detail: 'Controlled via server/.env SUPER_ADMIN_EMAIL and utils/bootstrapSuperAdmin.js (no public endpoint).',
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Admin Settings</h1>
        <p className="text-sm text-muted-foreground">
          Security posture and authentication configuration for this workspace.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {checks.map((item) => (
          <Card key={item.name} className="rounded-2xl border-border">
            <CardHeader className="flex flex-row items-start justify-between gap-3">
              <div>
                <CardTitle className="text-base">{item.name}</CardTitle>
                <CardDescription className="mt-1">{item.detail}</CardDescription>
              </div>
              <Badge variant="secondary">{item.status}</Badge>
            </CardHeader>
            <CardContent />
          </Card>
        ))}
      </div>
    </div>
  );
}
