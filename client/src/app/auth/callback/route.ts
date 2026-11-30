// Route: /auth/callback
// Scalvio Bangladesh
import { NextResponse } from 'next/server';
import { createClient } from '@scalvio/supabase/server';
import { getSafeRedirectPath } from '@scalvio/auth/validation';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = getSafeRedirectPath(searchParams.get('next'), '/dashboard');

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && data.user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('status')
        .eq('id', data.user.id)
        .maybeSingle();

      if (profile?.status === 'suspended') {
        await supabase.auth.signOut();
        return NextResponse.redirect(`${origin}/login?error=account_suspended`);
      }

      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
