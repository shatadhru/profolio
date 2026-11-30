// Route: /src/components/auth/login-form.tsx
// Scalvio Bangladesh
'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, MailCheck } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@scalvio/supabase/client';
import { getAuthErrorMessage } from '@scalvio/auth/errors';
import { getSafeRedirectPath, isValidEmail } from '@scalvio/auth/validation';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Spinner } from '@/components/ui/spinner';
import { GoogleAuthButton } from '@/components/auth/google-auth-button';

const googleOAuthEnabled = process.env.NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED === 'true';

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = getSafeRedirectPath(searchParams.get('next'));
  const urlError = searchParams.get('error');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState<{ email?: boolean; password?: boolean }>({});
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(
    urlError === 'account_suspended'
      ? 'Your account has been suspended. Contact an administrator.'
      : urlError === 'auth_callback_failed'
        ? 'Authentication link is invalid or expired. Please try again.'
        : null
  );
  const [needsVerification, setNeedsVerification] = useState(false);

  const emailInvalid = Boolean(touched.email && !isValidEmail(email));
  const passwordInvalid = Boolean(touched.password && password.length < 1);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched({ email: true, password: true });
    setErrorMsg(null);
    setNeedsVerification(false);

    if (!isValidEmail(email) || !password) {
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        if (error.message.toLowerCase().includes('email not confirmed')) {
          setNeedsVerification(true);
        }
        setErrorMsg(getAuthErrorMessage(error));
        return;
      }

      if (!data.user?.email_confirmed_at) {
        setNeedsVerification(true);
        setErrorMsg('Please verify your email address before accessing your account.');
        await supabase.auth.signOut();
        return;
      }

      toast.success('Welcome back');
      router.push(nextPath);
      router.refresh();
    } catch (err) {
      setErrorMsg(getAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleResendVerification() {
    if (!isValidEmail(email)) return;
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
      toast.success('Verification email sent. Check your inbox.');
    } catch (err) {
      toast.error(getAuthErrorMessage(err));
    } finally {
      setResending(false);
    }
  }

  return (
    <Card className="rounded-2xl border-border">
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
          {errorMsg && (
            <Alert variant="destructive">
              <AlertCircle />
              <AlertTitle>Sign in failed</AlertTitle>
              <AlertDescription className="flex flex-col gap-2">
                <span>{errorMsg}</span>
                {needsVerification && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-fit"
                    disabled={resending}
                    onClick={handleResendVerification}
                  >
                    {resending ? <Spinner data-icon="inline-start" /> : <MailCheck data-icon="inline-start" />}
                    Resend verification email
                  </Button>
                )}
              </AlertDescription>
            </Alert>
          )}

          <FieldGroup>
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
              <div className="flex items-center justify-between">
                <FieldLabel htmlFor="password">Password</FieldLabel>
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-muted-foreground hover:text-foreground hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                aria-invalid={passwordInvalid}
                required
              />
              {passwordInvalid && <FieldDescription>Password is required.</FieldDescription>}
            </Field>
          </FieldGroup>

          <Button type="submit" size="lg" className="w-full rounded-2xl" disabled={loading}>
            {loading && <Spinner data-icon="inline-start" />}
            {loading ? 'Signing in...' : 'Log in'}
          </Button>

          {googleOAuthEnabled && (
            <>
              <div className="relative flex items-center justify-center">
                <Separator />
                <span className="bg-card px-2 text-xs text-muted-foreground">or</span>
              </div>
              <GoogleAuthButton nextPath={nextPath} disabled={loading} />
            </>
          )}
        </form>
      </CardContent>
      <CardFooter className="justify-center border-t border-border py-4 text-sm text-muted-foreground">
        <span>
          Don&apos;t have an account?{' '}
          <Link href="/register" className="font-medium text-foreground hover:underline">
            Sign up
          </Link>
        </span>
      </CardFooter>
    </Card>
  );
}
