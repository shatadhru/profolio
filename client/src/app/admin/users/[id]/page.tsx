// Route: /admin/users/[id]
// Scalvio Bangladesh
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { requireAdmin } from '@scalvio/auth/permissions';
import { UserDetailManager } from '@/components/admin/user-detail-manager';
import { Button } from '@/components/ui/button';

export default async function AdminUserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const actor = await requireAdmin();
  const { id } = await params;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" className="rounded-xl" render={<Link href="/admin/users" />}>
          <ArrowLeft data-icon="inline-start" />
          Users
        </Button>
        <h1 className="text-2xl font-bold tracking-tight">User Details</h1>
      </div>
      <UserDetailManager userId={id} actorRole={actor.role} actorId={actor.id} />
    </div>
  );
}
