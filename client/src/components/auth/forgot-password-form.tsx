// Route: /src/components/auth/forgot-password-form.tsx
// Scalvio Bangladesh
'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { MailCheck } from 'lucide-react';
import { createClient } from '@scalvio/supabase/client';
import { isValidEmail } from '@scalvio/auth/validation';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';

export function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [touched, setTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const emailInvalid = Boolean(touched && !isValidEmail(email));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (!isValidEmail(email)) return;

    setLoading(true);
    try {
      const supabase = createClient();
      await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
      });
      // Always show generic success to avoid email enumeration
      setSubmitted(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="rounded-2xl border-border">
      <CardContent className="pt-6">
        {submitted ? (
          <Alert>
            <MailCheck />
            <AlertTitle>Check your inbox</AlertTitle>
            <AlertDescription>
              If an account exists for <strong>{email}</strong>, we have sent a password recovery
              link. The link expires shortly for your security.
            </AlertDescription>
          </Alert>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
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
                  onBlur={() => setTouched(true)}
                  aria-invalid={emailInvalid}
                  required
                />
                {emailInvalid && <FieldDescription>Enter a valid email address.</FieldDescription>}
              </Field>
            </FieldGroup>

            <Button type="submit" size="lg" className="w-full rounded-2xl" disabled={loading}>
              {loading && <Spinner data-icon="inline-start" />}
              {loading ? 'Sending link...' : 'Send recovery link'}
            </Button>
          </form>
        )}
      </CardContent>
      <CardFooter className="justify-center border-t border-border py-4 text-sm text-muted-foreground">
        <Link href="/login" className="font-medium text-foreground hover:underline">
          Back to Log in
        </Link>
      </CardFooter>
    </Card>
  );
}
