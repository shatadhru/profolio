// Route: /src/components/auth/google-auth-button.tsx
// Scalvio Bangladesh
'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { createClient } from '@scalvio/supabase/client';
import { getAuthErrorMessage } from '@scalvio/auth/errors';
import { getSafeRedirectPath } from '@scalvio/auth/validation';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

interface GoogleAuthButtonProps {
  nextPath?: string;
  label?: string;
  disabled?: boolean;
}

export function GoogleAuthButton({
  nextPath = '/dashboard',
  label = 'Continue with Google',
  disabled = false,
}: GoogleAuthButtonProps) {
  const [loading, setLoading] = useState(false);

  async function handleGoogleSignIn() {
    setLoading(true);
    try {
      const supabase = createClient();
      const safeNext = getSafeRedirectPath(nextPath, '/dashboard');
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext)}`,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        },
      });
      if (error) {
        toast.error(getAuthErrorMessage(error));
        setLoading(false);
      }
    } catch (err) {
      toast.error(getAuthErrorMessage(err));
      setLoading(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      className="w-full rounded-2xl"
      disabled={disabled || loading}
      onClick={handleGoogleSignIn}
    >
      {loading ? (
        <Spinner data-icon="inline-start" />
      ) : (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 shrink-0" data-icon="inline-start">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
          />
          <path
            fill="#FBBC04"
            d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
          />
          <path
            fill="#E94235"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
          />
        </svg>
      )}
      {loading ? 'Connecting to Google...' : label}
    </Button>
  );
}
