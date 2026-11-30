// Route: /src/components/dashboard/dashboard-nav.tsx
// Scalvio Bangladesh
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, User, Settings, Lock, Shield } from 'lucide-react';
import type { AppRole } from '@scalvio/auth/permissions';
import { cn } from '@/lib/utils';

interface DashboardNavProps {
  role: AppRole;
}

const ITEMS = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/profile', label: 'Profile', icon: User },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
  { href: '/dashboard/security', label: 'Security', icon: Lock },
];

export function DashboardNav({ role }: DashboardNavProps) {
  const pathname = usePathname();

  return (
    <nav aria-label="Dashboard" className="flex flex-row gap-1 overflow-x-auto pb-2 md:flex-col md:pb-0">
      {ITEMS.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href;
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
      {(role === 'admin' || role === 'super_admin') && (
        <Link
          href="/admin"
          className={cn(
            'flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors',
            pathname.startsWith('/admin')
              ? 'bg-secondary text-foreground'
              : 'text-muted-foreground hover:bg-muted hover:text-foreground'
          )}
        >
          <Shield className="size-4 shrink-0" />
          <span>Admin Console</span>
        </Link>
      )}
    </nav>
  );
}
