// Route: /src/components/auth/reset-password-form.tsx
// Scalvio Bangladesh
'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@scalvio/supabase/client';
import { getAuthErrorMessage } from '@scalvio/auth/errors';
import { validatePassword } from '@scalvio/auth/validation';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';

export function ResetPasswordForm() {
  const router = useRouter();
  const [checkingSession, setCheckingSession] = useState(true);
  const [hasValidSession, setHasValidSession] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then((res: { data: { user: unknown } }) => {
      setHasValidSession(Boolean(res.data.user));
      setCheckingSession(false);
    });
  }, []);

  const passwordError = validatePassword(password);
  const passwordInvalid = Boolean(touched.password && passwordError);
  const confirmInvalid = Boolean(touched.confirmPassword && confirmPassword !== password);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched({ password: true, confirmPassword: true });
    setErrorMsg(null);

    if (passwordError || confirmPassword !== password) return;

    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setErrorMsg(getAuthErrorMessage(error));
        return;
      }
      setDone(true);
      toast.success('Password updated successfully');
      setTimeout(() => {
        router.push('/dashboard');
        router.refresh();
      }, 1200);
    } catch (err) {
      setErrorMsg(getAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  if (checkingSession) {
    return (
      <Card className="rounded-2xl border-border">
        <CardContent className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
          <Spinner />
          <span>Verifying recovery session...</span>
        </CardContent>
      </Card>
    );
  }

  if (!hasValidSession) {
    return (
      <Card className="rounded-2xl border-border">
        <CardContent className="flex flex-col gap-4 pt-6">
          <Alert variant="destructive">
            <AlertCircle />
            <AlertTitle>Recovery link expired or invalid</AlertTitle>
            <AlertDescription>
              Please request a new password reset link to continue.
            </AlertDescription>
          </Alert>
          <Button className="w-full rounded-2xl" render={<Link href="/forgot-password" />}>
            Request new link
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (done) {
    return (
      <Card className="rounded-2xl border-border">
        <CardContent className="pt-6">
          <Alert>
            <CheckCircle2 />
            <AlertTitle>Password updated</AlertTitle>
            <AlertDescription>Redirecting to your dashboard...</AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="rounded-2xl border-border">
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
          {errorMsg && (
            <Alert variant="destructive">
              <AlertCircle />
              <AlertTitle>Update failed</AlertTitle>
              <AlertDescription>{errorMsg}</AlertDescription>
            </Alert>
          )}

          <FieldGroup>
            <Field data-invalid={passwordInvalid || undefined}>
              <FieldLabel htmlFor="password">New password</FieldLabel>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                placeholder="Enter a new password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                aria-invalid={passwordInvalid}
                required
              />
              <FieldDescription>
                {passwordInvalid ? passwordError : 'Minimum 8 characters with at least one letter and one number.'}
              </FieldDescription>
            </Field>

            <Field data-invalid={confirmInvalid || undefined}>
              <FieldLabel htmlFor="confirmPassword">Confirm new password</FieldLabel>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                placeholder="Repeat new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, confirmPassword: true }))}
                aria-invalid={confirmInvalid}
                required
              />
              {confirmInvalid && <FieldDescription>Passwords do not match.</FieldDescription>}
            </Field>
          </FieldGroup>

          <Button type="submit" size="lg" className="w-full rounded-2xl" disabled={loading}>
            {loading && <Spinner data-icon="inline-start" />}
            {loading ? 'Updating password...' : 'Update password'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
