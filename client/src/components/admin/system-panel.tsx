// Route: /src/components/admin/system-panel.tsx
// Scalvio Bangladesh
'use client';

import { useEffect, useState } from 'react';
import { apiRequest } from '@scalvio/api';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface SystemStats {
  stats: {
    totalUsers: number;
    admins: number;
    superAdmins: number;
    suspendedUsers: number;
  };
  runtime: {
    nodeVersion: string;
    environment: string;
    superAdminBootstrapConfigured: boolean;
  };
}

interface AuditLogEntry {
  id: string;
  actor_id: string | null;
  action: string;
  target_user_id: string | null;
  created_at: string;
}

export function SystemPanel() {
  const [system, setSystem] = useState<SystemStats | null>(null);
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      apiRequest<SystemStats>('/super-admin/system'),
      apiRequest<{ logs: AuditLogEntry[] }>('/super-admin/audit-logs?limit=20'),
    ]).then(([sysRes, logRes]) => {
      if (!sysRes.ok || !sysRes.data) {
        setError(sysRes.error || 'Failed to load system metrics.');
      } else {
        setSystem(sysRes.data);
      }
      if (logRes.ok && logRes.data) {
        setLogs(logRes.data.logs);
      }
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
        <Spinner />
        <span>Loading system overview...</span>
      </div>
    );
  }

  if (error || !system) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-4">
        <Card className="rounded-2xl border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Total Users</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">{system.stats.totalUsers}</CardContent>
        </Card>
        <Card className="rounded-2xl border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Admins</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">{system.stats.admins}</CardContent>
        </Card>
        <Card className="rounded-2xl border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Super Admins</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">{system.stats.superAdmins}</CardContent>
        </Card>
        <Card className="rounded-2xl border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Suspended</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">{system.stats.suspendedUsers}</CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl border-border">
        <CardHeader>
          <CardTitle className="text-base">Recent Administrative Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {logs.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">No audit events recorded yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Action</TableHead>
                  <TableHead>Actor</TableHead>
                  <TableHead>Target</TableHead>
                  <TableHead>Timestamp</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell>
                      <Badge variant="secondary">{log.action}</Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {log.actor_id ? log.actor_id.slice(0, 8) : 'system'}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {log.target_user_id ? log.target_user_id.slice(0, 8) : '—'}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {new Date(log.created_at).toLocaleString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
