// Route: /src/components/layout/site-header.tsx
// Scalvio Bangladesh
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { LogOut, Shield, User, Settings } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@scalvio/supabase/client';
import type { AuthenticatedUser } from '@scalvio/auth/permissions';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { ProfolioLogo } from '@/components/brand/profolio-logo';

interface SiteHeaderProps {
  user: AuthenticatedUser | null;
}

export function SiteHeader({ user }: SiteHeaderProps) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function handleLogout() {
    setSigningOut(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      toast.success('Signed out successfully');
      router.push('/login');
      router.refresh();
    } catch {
      toast.error('Failed to sign out. Please try again.');
    } finally {
      setSigningOut(false);
    }
  }

  const initials =
    user?.profile.full_name
      ?.split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() ||
    user?.email?.slice(0, 2).toUpperCase() ||
    'U';

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <ProfolioLogo variant="navbar" />
          {user && (
            <nav aria-label="Primary" className="hidden sm:flex items-center gap-1">
              <Link
                href="/dashboard"
                className="rounded-xl px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                Dashboard
              </Link>
              <Link
                href="/dashboard/profile"
                className="rounded-xl px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                Profile
              </Link>
              {(user.role === 'admin' || user.role === 'super_admin') && (
                <Link
                  href="/admin"
                  className="rounded-xl px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  Admin
                </Link>
              )}
            </nav>
          )}
        </div>

        <div className="flex items-center gap-2">
          {!user ? (
            <>
              <Button variant="secondary" className="rounded-2xl" render={<Link href="/login" />}>
                Log in
              </Button>
              <Button className="rounded-2xl" render={<Link href="/register" />}>
                Sign up
              </Button>
            </>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    className="flex items-center gap-2 rounded-2xl px-2"
                    aria-label="Account menu"
                  />
                }
              >
                <Avatar className="size-8">
                  <AvatarImage src={user.profile.avatar_url || undefined} alt={user.profile.full_name || 'User'} />
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
                <span className="hidden text-sm font-medium sm:inline">
                  {user.profile.full_name || user.email}
                </span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="flex flex-col gap-1">
                    <span className="truncate font-medium">{user.profile.full_name || 'Account'}</span>
                    <span className="truncate text-xs font-normal text-muted-foreground">{user.email}</span>
                    <Badge variant="secondary" className="w-fit text-[10px] uppercase">
                      {user.role.replace('_', ' ')}
                    </Badge>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem render={<Link href="/dashboard/profile" />}>
                    <User data-icon="inline-start" />
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem render={<Link href="/dashboard/settings" />}>
                    <Settings data-icon="inline-start" />
                    Settings
                  </DropdownMenuItem>
                  {(user.role === 'admin' || user.role === 'super_admin') && (
                    <DropdownMenuItem render={<Link href="/admin" />}>
                      <Shield data-icon="inline-start" />
                      Admin Console
                    </DropdownMenuItem>
                  )}
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem disabled={signingOut} onClick={handleLogout}>
                  <LogOut data-icon="inline-start" />
                  {signingOut ? 'Signing out...' : 'Log out'}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </header>
  );
}
