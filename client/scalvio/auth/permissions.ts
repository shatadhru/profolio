// Route: /scalvio/auth/permissions.ts
// Scalvio Bangladesh
import { redirect } from 'next/navigation';
import { createClient } from '@scalvio/supabase/server';

export type AppRole = 'user' | 'admin' | 'super_admin';
export type AccountStatus = 'active' | 'suspended';

export interface UserProfile {
  id: string;
  full_name: string;
  username: string | null;
  avatar_url: string | null;
  bio: string;
  website: string;
  role: AppRole;
  status: AccountStatus;
  created_at: string;
  updated_at: string;
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  emailVerified: boolean;
  role: AppRole;
  status: AccountStatus;
  profile: UserProfile;
}

const ROLE_PERMISSIONS: Record<AppRole, string[]> = {
  user: ['profile:read_own', 'profile:update_own', 'account:delete_own'],
  admin: [
    'profile:read_own',
    'profile:update_own',
    'account:delete_own',
    'admin:access',
    'users:list',
    'users:read',
    'users:update_profile',
    'users:suspend',
    'users:reset_password',
  ],
  super_admin: [
    'profile:read_own',
    'profile:update_own',
    'account:delete_own',
    'admin:access',
    'users:list',
    'users:read',
    'users:update_profile',
    'users:suspend',
    'users:reset_password',
    'users:delete',
    'roles:manage',
    'system:read',
    'audit:read',
  ],
};

export function hasPermission(role: AppRole, permission: string): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export async function getCurrentUser(): Promise<AuthenticatedUser | null> {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, full_name, username, avatar_url, bio, website, role, status, created_at, updated_at')
    .eq('id', user.id)
    .maybeSingle();

  const resolvedProfile: UserProfile = profile ?? {
    id: user.id,
    full_name: String(user.user_metadata?.full_name || ''),
    username: null,
    avatar_url: null,
    bio: '',
    website: '',
    role: 'user',
    status: 'active',
    created_at: user.created_at,
    updated_at: user.created_at,
  };

  return {
    id: user.id,
    email: user.email || '',
    emailVerified: Boolean(user.email_confirmed_at),
    role: resolvedProfile.role,
    status: resolvedProfile.status,
    profile: resolvedProfile,
  };
}

export async function requireAuth(redirectTo = '/dashboard'): Promise<AuthenticatedUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(redirectTo)}`);
  }
  if (user.status === 'suspended') {
    redirect('/login?error=account_suspended');
  }
  return user;
}

export async function requireRole(allowedRoles: AppRole[], redirectTo = '/dashboard'): Promise<AuthenticatedUser> {
  const user = await requireAuth(redirectTo);
  if (!allowedRoles.includes(user.role)) {
    redirect('/dashboard?error=forbidden');
  }
  return user;
}

export async function requireAdmin(): Promise<AuthenticatedUser> {
  return requireRole(['admin', 'super_admin'], '/admin');
}

export async function requireSuperAdmin(): Promise<AuthenticatedUser> {
  return requireRole(['super_admin'], '/admin/roles');
}
