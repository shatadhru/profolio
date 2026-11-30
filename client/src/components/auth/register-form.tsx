// Route: /src/components/auth/register-form.tsx
// Scalvio Bangladesh
'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { AlertCircle, MailCheck } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@scalvio/supabase/client';
import { getAuthErrorMessage } from '@scalvio/auth/errors';
import { isValidEmail, validatePassword } from '@scalvio/auth/validation';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Spinner } from '@/components/ui/spinner';
import { GoogleAuthButton } from '@/components/auth/google-auth-button';

const googleOAuthEnabled = process.env.NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED === 'true';

export function RegisterForm() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [verificationSent, setVerificationSent] = useState(false);

  const nameInvalid = Boolean(touched.fullName && fullName.trim().length < 2);
  const emailInvalid = Boolean(touched.email && !isValidEmail(email));
  const passwordError = validatePassword(password);
  const passwordInvalid = Boolean(touched.password && passwordError);
  const confirmInvalid = Boolean(touched.confirmPassword && confirmPassword !== password);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched({ fullName: true, email: true, password: true, confirmPassword: true });
    setErrorMsg(null);

    if (
      fullName.trim().length < 2 ||
      !isValidEmail(email) ||
      passwordError ||
      confirmPassword !== password
    ) {
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: fullName.trim() },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
        },
      });

      if (error) {
        setErrorMsg(getAuthErrorMessage(error));
        return;
      }

      // Supabase returns an empty identities array when email already exists (with confirmation enabled)
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        setErrorMsg('An account with this email already exists. Try signing in instead.');
        return;
      }

      setVerificationSent(true);
      toast.success('Account created! Please verify your email.');
    } catch (err) {
      setErrorMsg(getAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setResending(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email.trim(),
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
        },
      });
      if (error) throw error;
      toast.success('Verification email resent.');
    } catch (err) {
      toast.error(getAuthErrorMessage(err));
    } finally {
      setResending(false);
    }
  }

  if (verificationSent) {
    return (
      <Card className="rounded-2xl border-border">
        <CardContent className="flex flex-col gap-4 pt-6">
          <Alert>
            <MailCheck />
            <AlertTitle>Verify your email</AlertTitle>
            <AlertDescription>
              We sent a verification link to <strong>{email}</strong>. Open the link in your inbox
              to activate your account before logging in.
            </AlertDescription>
          </Alert>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="secondary"
              className="rounded-2xl"
              disabled={resending}
              onClick={handleResend}
            >
              {resending && <Spinner data-icon="inline-start" />}
              Resend verification email
            </Button>
            <Button variant="outline" className="rounded-2xl" render={<Link href="/login" />}>
              Go to Log in
            </Button>
          </div>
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
              <AlertTitle>Registration failed</AlertTitle>
              <AlertDescription>{errorMsg}</AlertDescription>
            </Alert>
          )}

          <FieldGroup>
            <Field data-invalid={nameInvalid || undefined}>
              <FieldLabel htmlFor="fullName">Full name</FieldLabel>
              <Input
                id="fullName"
                name="fullName"
                type="text"
                autoComplete="name"
                placeholder="Ayesha Rahman"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, fullName: true }))}
                aria-invalid={nameInvalid}
                required
              />
              {nameInvalid && <FieldDescription>Enter at least 2 characters.</FieldDescription>}
            </Field>

            <Field data-invalid={emailInvalid || undefined}>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                aria-invalid={emailInvalid}
                required
              />
              {emailInvalid && <FieldDescription>Enter a valid email address.</FieldDescription>}
            </Field>

            <Field data-invalid={passwordInvalid || undefined}>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                placeholder="Create a password"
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
              <FieldLabel htmlFor="confirmPassword">Confirm password</FieldLabel>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                placeholder="Repeat your password"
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
            {loading ? 'Creating account...' : 'Sign up'}
          </Button>

          {googleOAuthEnabled && (
            <>
              <div className="relative flex items-center justify-center">
                <Separator />
                <span className="bg-card px-2 text-xs text-muted-foreground">or</span>
              </div>
              <GoogleAuthButton label="Sign up with Google" disabled={loading} />
            </>
          )}
        </form>
      </CardContent>
      <CardFooter className="justify-center border-t border-border py-4 text-sm text-muted-foreground">
        <span>
          Already have an account?{' '}
          <Link href="/login" className="font-medium text-foreground hover:underline">
            Log in
          </Link>
        </span>
      </CardFooter>
    </Card>
  );
}
