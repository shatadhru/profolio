// Route: /dashboard (layout)
// Scalvio Bangladesh
import { Suspense, type ReactNode } from 'react';
import { requireAuth } from '@scalvio/auth/permissions';
import { SiteHeader } from '@/components/layout/site-header';
import { DashboardNav } from '@/components/dashboard/dashboard-nav';
import { Spinner } from '@/components/ui/spinner';

async function DashboardShell({ children }: { children: ReactNode }) {
  const user = await requireAuth('/dashboard');

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader user={user} />
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row">
        <aside className="w-full shrink-0 md:w-56">
          <DashboardNav role={user.role} />
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center gap-2 text-sm text-muted-foreground">
          <Spinner />
          <span>Loading...</span>
        </div>
      }
    >
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}
