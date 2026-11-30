// Route: /admin (layout)
// Scalvio Bangladesh
import { Suspense, type ReactNode } from 'react';
import { requireAdmin } from '@scalvio/auth/permissions';
import { SiteHeader } from '@/components/layout/site-header';
import { AdminNav } from '@/components/admin/admin-nav';
import { Spinner } from '@/components/ui/spinner';

async function AdminShell({ children }: { children: ReactNode }) {
  const user = await requireAdmin();

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader user={user} />
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row">
        <aside className="w-full shrink-0 md:w-56">
          <AdminNav role={user.role} />
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center gap-2 text-sm text-muted-foreground">
          <Spinner />
          <span>Loading...</span>
        </div>
      }
    >
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
