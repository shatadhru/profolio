// Route: /src/components/dashboard/security-form.tsx
// Scalvio Bangladesh
'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { apiRequest } from '@scalvio/api';
import { createClient } from '@scalvio/supabase/client';
import { getAuthErrorMessage } from '@scalvio/auth/errors';
import { validatePassword } from '@scalvio/auth/validation';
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
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';

interface SecurityFormProps {
  email: string;
}

export function SecurityForm({ email }: SecurityFormProps) {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteConfirmEmail, setDeleteConfirmEmail] = useState('');
  const [deletePassword, setDeletePassword] = useState('');
  const [deleting, setDeleting] = useState(false);

  const passwordError = newPassword ? validatePassword(newPassword) : null;
  const confirmMismatch = Boolean(confirmPassword && confirmPassword !== newPassword);

  async function handleChangePassword(e: FormEvent) {
    e.preventDefault();
    if (!currentPassword || !newPassword || passwordError || confirmPassword !== newPassword) {
      toast.error('Please fill all password fields correctly.');
      return;
    }

    setSavingPassword(true);
    try {
      const supabase = createClient();
      // Reauthenticate before sensitive password update
      const { error: reauthErr } = await supabase.auth.signInWithPassword({
        email,
        password: currentPassword,
      });
      if (reauthErr) {
        toast.error('Current password is incorrect.');
        return;
      }

      const { error: updateErr } = await supabase.auth.updateUser({ password: newPassword });
      if (updateErr) {
        toast.error(getAuthErrorMessage(updateErr));
        return;
      }

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Password updated successfully.');
    } finally {
      setSavingPassword(false);
    }
  }

  async function handleDeleteAccount(e: FormEvent) {
    e.preventDefault();
    setDeleting(true);
    try {
      const res = await apiRequest<{ deleted: boolean }>('/profile/account', {
        method: 'DELETE',
        body: JSON.stringify({
          confirmEmail: deleteConfirmEmail.trim(),
          password: deletePassword,
        }),
      });
      if (!res.ok) {
        toast.error(res.error || 'Could not delete account.');
        return;
      }

      const supabase = createClient();
      await supabase.auth.signOut();
      toast.success('Your account has been permanently deleted.');
      setDeleteDialogOpen(false);
      router.push('/');
      router.refresh();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <Card className="rounded-2xl border-border">
        <CardHeader>
          <CardTitle>Change Password</CardTitle>
          <CardDescription>
            Verify your current password before setting a new one.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleChangePassword} className="flex flex-col gap-5">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="currentPassword">Current password</FieldLabel>
                <Input
                  id="currentPassword"
                  type="password"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                />
              </Field>
              <Field data-invalid={Boolean(passwordError) || undefined}>
                <FieldLabel htmlFor="newPassword">New password</FieldLabel>
                <Input
                  id="newPassword"
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  aria-invalid={Boolean(passwordError)}
                  required
                />
                <FieldDescription>
                  {passwordError || 'Minimum 8 characters with at least one letter and one number.'}
                </FieldDescription>
              </Field>
              <Field data-invalid={confirmMismatch || undefined}>
                <FieldLabel htmlFor="confirmNewPassword">Confirm new password</FieldLabel>
                <Input
                  id="confirmNewPassword"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  aria-invalid={confirmMismatch}
                  required
                />
                {confirmMismatch && <FieldDescription>Passwords do not match.</FieldDescription>}
              </Field>
            </FieldGroup>
            <div className="flex justify-end">
              <Button type="submit" className="rounded-2xl" disabled={savingPassword}>
                {savingPassword && <Spinner data-icon="inline-start" />}
                {savingPassword ? 'Updating...' : 'Update password'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-destructive/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="size-4" />
            Delete Account
          </CardTitle>
          <CardDescription>
            Permanently delete your account, profile, and associated data. This action cannot be undone.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <DialogTrigger render={<Button variant="destructive" className="rounded-2xl" />}>
              Delete my account
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Confirm Account Deletion</DialogTitle>
                <DialogDescription>
                  Enter your email (<strong>{email}</strong>) and current password to permanently delete your account.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleDeleteAccount} className="flex flex-col gap-4">
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="deleteConfirmEmail">Email address</FieldLabel>
                    <Input
                      id="deleteConfirmEmail"
                      type="email"
                      value={deleteConfirmEmail}
                      onChange={(e) => setDeleteConfirmEmail(e.target.value)}
                      placeholder={email}
                      required
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="deletePassword">Current password</FieldLabel>
                    <Input
                      id="deletePassword"
                      type="password"
                      value={deletePassword}
                      onChange={(e) => setDeletePassword(e.target.value)}
                      required
                    />
                  </Field>
                </FieldGroup>
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setDeleteDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" variant="destructive" disabled={deleting}>
                    {deleting && <Spinner data-icon="inline-start" />}
                    {deleting ? 'Deleting...' : 'Delete permanently'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    </div>
  );
}
