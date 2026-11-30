// Route: /src/components/admin/admin-nav.tsx
// Scalvio Bangladesh
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, ShieldCheck, Activity, Settings, ArrowLeft } from 'lucide-react';
import type { AppRole } from '@scalvio/auth/permissions';
import { cn } from '@/lib/utils';

interface AdminNavProps {
  role: AppRole;
}

export function AdminNav({ role }: AdminNavProps) {
  const pathname = usePathname();
  const isSuperAdmin = role === 'super_admin';

  const items = [
    { href: '/admin', label: 'Overview', icon: LayoutDashboard, show: true },
    { href: '/admin/users', label: 'Users', icon: Users, show: true },
    { href: '/admin/settings', label: 'Settings', icon: Settings, show: true },
    { href: '/admin/roles', label: 'Roles', icon: ShieldCheck, show: isSuperAdmin },
    { href: '/admin/system', label: 'System & Audit', icon: Activity, show: isSuperAdmin },
  ];

  return (
    <nav aria-label="Admin" className="flex flex-row gap-1 overflow-x-auto pb-2 md:flex-col md:pb-0">
      {items
        .filter((i) => i.show)
        .map((item) => {
          const Icon = item.icon;
          const active =
            item.href === '/admin'
              ? pathname === '/admin'
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors',
                active
                  ? 'bg-secondary text-foreground'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      <Link
        href="/dashboard"
        className="mt-0 flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:mt-4"
      >
        <ArrowLeft className="size-4 shrink-0" />
        <span>Back to Dashboard</span>
      </Link>
    </nav>
  );
}
