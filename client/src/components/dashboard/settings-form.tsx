// Route: /src/components/dashboard/settings-form.tsx
// Scalvio Bangladesh
'use client';

import { useState, type FormEvent } from 'react';
import { MailCheck } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@scalvio/supabase/client';
import { getAuthErrorMessage } from '@scalvio/auth/errors';
import { isValidEmail } from '@scalvio/auth/validation';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';

interface SettingsFormProps {
  currentEmail: string;
  emailVerified: boolean;
}

export function SettingsForm({ currentEmail, emailVerified }: SettingsFormProps) {
  const [newEmail, setNewEmail] = useState(currentEmail);
  const [saving, setSaving] = useState(false);
  const [pendingConfirmation, setPendingConfirmation] = useState(false);

  const emailInvalid = !isValidEmail(newEmail);

  async function handleEmailChange(e: FormEvent) {
    e.preventDefault();
    if (emailInvalid || newEmail.trim().toLowerCase() === currentEmail.toLowerCase()) return;

    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser(
        { email: newEmail.trim() },
        { emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard/settings` }
      );
      if (error) {
        toast.error(getAuthErrorMessage(error));
        return;
      }
      setPendingConfirmation(true);
      toast.success('Confirmation links sent to update your email.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="rounded-2xl border-border">
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <div>
            <CardTitle>Account Settings</CardTitle>
            <CardDescription>Manage your login email and verification status.</CardDescription>
          </div>
          <Badge variant={emailVerified ? 'secondary' : 'destructive'}>
            {emailVerified ? 'Verified' : 'Unverified'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {pendingConfirmation && (
          <Alert>
            <MailCheck />
            <AlertTitle>Confirm email change</AlertTitle>
            <AlertDescription>
              Check your inbox to confirm the new email address before it takes effect.
            </AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleEmailChange} noValidate className="flex flex-col gap-5">
          <FieldGroup>
            <Field data-invalid={emailInvalid || undefined}>
              <FieldLabel htmlFor="email">Email address</FieldLabel>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                aria-invalid={emailInvalid}
              />
              <FieldDescription>
                Changing your email requires verification from the new address.
              </FieldDescription>
            </Field>
          </FieldGroup>

          <div className="flex justify-end">
            <Button
              type="submit"
              className="rounded-2xl"
              disabled={saving || emailInvalid || newEmail.trim().toLowerCase() === currentEmail.toLowerCase()}
            >
              {saving && <Spinner data-icon="inline-start" />}
              {saving ? 'Updating...' : 'Update email'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
