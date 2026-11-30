// Route: /src/components/admin/admin-overview.tsx
// Scalvio Bangladesh
'use client';

import { useEffect, useState } from 'react';
import { apiRequest } from '@scalvio/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface OverviewStats {
  totalUsers: number;
  activeUsers: number;
  suspendedUsers: number;
  privilegedUsers: number;
}

export function AdminOverview() {
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiRequest<{ stats: OverviewStats }>('/admin/overview').then((res) => {
      if (!active) return;
      if (res.ok && res.data) {
        setStats(res.data.stats);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const cards = [
    { label: 'Total Users', value: stats?.totalUsers ?? 0 },
    { label: 'Active Accounts', value: stats?.activeUsers ?? 0 },
    { label: 'Suspended', value: stats?.suspendedUsers ?? 0 },
    { label: 'Admin & Super Admin', value: stats?.privilegedUsers ?? 0 },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((item) => (
        <Card key={item.label} className="rounded-2xl border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              {item.label}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <p className="text-2xl font-bold tabular-nums">{item.value}</p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
