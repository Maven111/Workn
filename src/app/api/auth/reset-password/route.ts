import { NextResponse } from 'next/server';
import { createClient } from '@/lib/auth/server';
import type { EmailOtpType } from '@supabase/supabase-js';

/**
 * GET /api/auth/reset-password
 *
 * Exchanges a Supabase recovery code (PKCE) or token_hash for an authenticated
 * recovery session, then redirects to /auth?view=reset-password so the user
 * can enter their new password.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type') as EmailOtpType | null;

  const supabase = await createClient();

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}/auth?view=reset-password`);
    }
  }

  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type,
    });
    if (!error) {
      return NextResponse.redirect(`${origin}/auth?view=reset-password`);
    }
  }

  // Invalid or expired recovery link
  return NextResponse.redirect(`${origin}/auth?view=forgot-password&error=reset_link_expired`);
}

