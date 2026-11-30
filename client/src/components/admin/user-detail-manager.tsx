// Route: /src/components/admin/user-detail-manager.tsx
// Scalvio Bangladesh
'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { apiRequest } from '@scalvio/api';
import type { AccountStatus, AppRole } from '@scalvio/auth/permissions';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';

interface UserDetail {
  id: string;
  full_name: string;
  username: string | null;
  bio: string;
  website: string;
  email: string | null;
  emailVerified: boolean;
  role: AppRole;
  status: AccountStatus;
  created_at: string;
}

interface UserDetailManagerProps {
  userId: string;
  actorRole: AppRole;
  actorId: string;
}

export function UserDetailManager({ userId, actorRole, actorId }: UserDetailManagerProps) {
  const router = useRouter();
  const [user, setUser] = useState<UserDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const loadUser = useCallback(async () => {
    const res = await apiRequest<{ user: UserDetail }>(`/admin/users/${userId}`);
    if (!res.ok || !res.data) {
      setError(res.error || 'User not found.');
      setLoading(false);
      return;
    }
    setUser(res.data.user);
    setFullName(res.data.user.full_name || '');
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    let active = true;
    apiRequest<{ user: UserDetail }>(`/admin/users/${userId}`).then((res) => {
      if (!active) return;
      if (!res.ok || !res.data) {
        setError(res.error || 'User not found.');
      } else {
        setUser(res.data.user);
        setFullName(res.data.user.full_name || '');
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [userId]);

  async function handleSaveProfile() {
    setSaving(true);
    const res = await apiRequest<{ user: UserDetail }>(`/admin/users/${userId}`, {
      method: 'PATCH',
      body: JSON.stringify({ full_name: fullName.trim() }),
    });
    setSaving(false);
    if (!res.ok) {
      toast.error(res.error || 'Failed to update user.');
      return;
    }
    toast.success('User profile updated.');
    void loadUser();
  }

  async function handleToggleStatus() {
    if (!user) return;
    const nextStatus: AccountStatus = user.status === 'active' ? 'suspended' : 'active';
    setSaving(true);
    const res = await apiRequest<{ user: UserDetail }>(`/admin/users/${userId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: nextStatus }),
    });
    setSaving(false);
    if (!res.ok) {
      toast.error(res.error || 'Failed to update status.');
      return;
    }
    toast.success(`User ${nextStatus === 'suspended' ? 'suspended' : 'restored'}.`);
    void loadUser();
  }

  async function handleRoleChange(nextRole: AppRole) {
    setSaving(true);
    const res = await apiRequest<{ user: UserDetail }>(`/super-admin/users/${userId}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role: nextRole }),
    });
    setSaving(false);
    if (!res.ok) {
      toast.error(res.error || 'Failed to update role.');
      return;
    }
    toast.success(`Role updated to ${nextRole.replace('_', ' ')}.`);
    void loadUser();
  }

  async function handleResetPassword() {
    setSaving(true);
    const res = await apiRequest<{ sent: boolean }>(`/admin/users/${userId}/reset-password`, {
      method: 'POST',
    });
    setSaving(false);
    if (!res.ok) {
      toast.error(res.error || 'Failed to send password reset.');
      return;
    }
    toast.success('Password recovery email sent.');
  }

  async function handleDeleteUser() {
    setSaving(true);
    const res = await apiRequest<{ deleted: boolean }>(`/super-admin/users/${userId}`, {
      method: 'DELETE',
    });
    setSaving(false);
    if (!res.ok) {
      toast.error(res.error || 'Failed to delete user.');
      return;
    }
    toast.success('User deleted.');
    setDeleteOpen(false);
    router.push('/admin/users');
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
        <Spinner />
        <span>Loading user details...</span>
      </div>
    );
  }

  if (error || !user) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Unable to load user</AlertTitle>
        <AlertDescription>{error || 'User not found.'}</AlertDescription>
      </Alert>
    );
  }

  const isSelf = actorId === user.id;
  const isSuperAdmin = actorRole === 'super_admin';

  return (
    <div className="flex flex-col gap-6">
      <Card className="rounded-2xl border-border">
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div>
            <CardTitle>{user.full_name || 'Unnamed User'}</CardTitle>
            <CardDescription>{user.email || user.id}</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="capitalize">
              {user.role.replace('_', ' ')}
            </Badge>
            <Badge variant={user.status === 'active' ? 'outline' : 'destructive'}>
              {user.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="adminFullName">Full name</FieldLabel>
              <Input
                id="adminFullName"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </Field>
          </FieldGroup>
          <div className="flex flex-wrap items-center gap-3">
            <Button className="rounded-2xl" disabled={saving} onClick={handleSaveProfile}>
              Save profile
            </Button>
            <Button
              variant="outline"
              className="rounded-2xl"
              disabled={saving}
              onClick={handleResetPassword}
            >
              Send password reset
            </Button>
            {!isSelf && (
              <Button
                variant={user.status === 'active' ? 'destructive' : 'secondary'}
                className="rounded-2xl"
                disabled={saving}
                onClick={handleToggleStatus}
              >
                {user.status === 'active' ? 'Suspend account' : 'Restore account'}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {isSuperAdmin && !isSelf && (
        <Card className="rounded-2xl border-border">
          <CardHeader>
            <CardTitle className="text-base">Super Admin Controls</CardTitle>
            <CardDescription>Assign role or permanently remove this user.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Role:</span>
              {(['user', 'admin', 'super_admin'] as AppRole[]).map((r) => (
                <Button
                  key={r}
                  variant={user.role === r ? 'default' : 'outline'}
                  size="sm"
                  className="rounded-xl capitalize"
                  disabled={saving || user.role === r}
                  onClick={() => handleRoleChange(r)}
                >
                  {r.replace('_', ' ')}
                </Button>
              ))}
            </div>

            <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
              <DialogTrigger render={<Button variant="destructive" size="sm" className="rounded-xl" />}>
                Delete user
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Delete user permanently?</DialogTitle>
                  <DialogDescription>
                    This removes {user.email || user.id} and all associated profile data.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setDeleteOpen(false)}>
                    Cancel
                  </Button>
                  <Button variant="destructive" disabled={saving} onClick={handleDeleteUser}>
                    Confirm delete
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
