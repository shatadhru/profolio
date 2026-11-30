// Route: /dashboard
// Scalvio Bangladesh
import Link from 'next/link';
import { AlertCircle, ArrowRight } from 'lucide-react';
import { requireAuth } from '@scalvio/auth/permissions';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const user = await requireAuth('/dashboard');
  const params = await searchParams;

  return (
    <div className="flex flex-col gap-6">
      {params.error === 'forbidden' && (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertTitle>Access denied</AlertTitle>
          <AlertDescription>
            You do not have permission to view that administrative area.
          </AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">
          Welcome, {user.profile.full_name || user.email}
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage your portfolio identity, account settings, and security.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="rounded-2xl border-border">
          <CardHeader className="pb-2">
            <CardDescription>Role</CardDescription>
            <CardTitle className="text-lg capitalize">{user.role.replace('_', ' ')}</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant="secondary">Active</Badge>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border">
          <CardHeader className="pb-2">
            <CardDescription>Email Status</CardDescription>
            <CardTitle className="text-lg">
              {user.emailVerified ? 'Verified' : 'Pending'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border">
          <CardHeader className="pb-2">
            <CardDescription>Public Handle</CardDescription>
            <CardTitle className="text-lg">
              {user.profile.username ? `@${user.profile.username}` : 'Not set'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Button variant="link" className="h-auto p-0 text-xs" render={<Link href="/dashboard/profile" />}>
              Edit profile
              <ArrowRight data-icon="inline-end" />
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
