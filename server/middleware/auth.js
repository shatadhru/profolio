// Route: /server/middleware/auth.js
// Scalvio Bangladesh
const { supabaseAdmin } = require('../lib/supabase');
const { sendError } = require('../utils/response');

const ROLE_HIERARCHY = {
  user: 1,
  admin: 2,
  super_admin: 3,
};

const ROLE_PERMISSIONS = {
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

function hasPermission(role, permission) {
  const perms = ROLE_PERMISSIONS[role];
  return Array.isArray(perms) && perms.includes(permission);
}

async function getCurrentUser(req) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;

  const token = authHeader.slice(7).trim();
  if (!token) return null;

  const { data: userData, error: authErr } = await supabaseAdmin.auth.getUser(token);
  if (authErr || !userData?.user) return null;

  const authUser = userData.user;

  let { data: profile, error: profileErr } = await supabaseAdmin
    .from('profiles')
    .select('id, full_name, username, avatar_url, bio, website, role, status, created_at, updated_at')
    .eq('id', authUser.id)
    .maybeSingle();

  if (profileErr) {
    throw new Error(`Profile lookup failed: ${profileErr.message}`);
  }

  // Ensure profile exists even if user predated trigger
  if (!profile) {
    const { data: inserted, error: insertErr } = await supabaseAdmin
      .from('profiles')
      .insert({
        id: authUser.id,
        full_name: authUser.user_metadata?.full_name || '',
        role: 'user',
        status: 'active',
      })
      .select('id, full_name, username, avatar_url, bio, website, role, status, created_at, updated_at')
      .single();

    if (insertErr) {
      throw new Error(`Profile auto-create failed: ${insertErr.message}`);
    }
    profile = inserted;
  }

  return {
    id: authUser.id,
    email: authUser.email,
    emailVerified: Boolean(authUser.email_confirmed_at),
    profile,
    role: profile.role,
    status: profile.status,
  };
}

async function requireAuth(req, res, next) {
  try {
    const currentUser = await getCurrentUser(req);
    if (!currentUser) {
      return sendError(res, 'Authentication required', 401);
    }
    if (currentUser.status === 'suspended') {
      return sendError(res, 'Your account has been suspended', 403);
    }
    req.user = currentUser;
    return next();
  } catch (err) {
    return next(err);
  }
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 'Authentication required', 401);
    }
    if (!allowedRoles.includes(req.user.role)) {
      return sendError(res, 'Insufficient permissions', 403);
    }
    return next();
  };
}

const requireAdmin = [requireAuth, requireRole('admin', 'super_admin')];
const requireSuperAdmin = [requireAuth, requireRole('super_admin')];

module.exports = {
  ROLE_HIERARCHY,
  hasPermission,
  getCurrentUser,
  requireAuth,
  requireRole,
  requireAdmin,
  requireSuperAdmin,
};
