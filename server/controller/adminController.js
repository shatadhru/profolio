// Route: /server/controller/adminController.js
// Scalvio Bangladesh
const { supabaseAdmin, supabasePublic } = require('../lib/supabase');
const { sendSuccess, sendError, isValidUsername, logAudit } = require('../utils/response');

async function getAdminOverview(req, res, next) {
  try {
    const [totalRes, activeRes, suspendedRes, adminRes] = await Promise.all([
      supabaseAdmin.from('profiles').select('id', { count: 'exact', head: true }),
      supabaseAdmin.from('profiles').select('id', { count: 'exact', head: true }).eq('status', 'active'),
      supabaseAdmin
        .from('profiles')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'suspended'),
      supabaseAdmin
        .from('profiles')
        .select('id', { count: 'exact', head: true })
        .in('role', ['admin', 'super_admin']),
    ]);

    return sendSuccess(res, {
      stats: {
        totalUsers: totalRes.count || 0,
        activeUsers: activeRes.count || 0,
        suspendedUsers: suspendedRes.count || 0,
        privilegedUsers: adminRes.count || 0,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function listUsers(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const search = (req.query.search || '').trim().toLowerCase();
    const roleFilter = (req.query.role || '').trim();
    const statusFilter = (req.query.status || '').trim();

    // Load auth users for email enrichment and email-based search
    const { data: authList } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1000 });
    const authUsers = authList?.users || [];
    const authMap = new Map(authUsers.map((u) => [u.id, u]));

    let query = supabaseAdmin
      .from('profiles')
      .select('id, full_name, username, avatar_url, role, status, created_at, updated_at', {
        count: 'exact',
      });

    if (roleFilter && ['user', 'admin', 'super_admin'].includes(roleFilter)) {
      query = query.eq('role', roleFilter);
    }
    if (statusFilter && ['active', 'suspended'].includes(statusFilter)) {
      query = query.eq('status', statusFilter);
    }
    if (search) {
      const emailMatchedIds = authUsers
        .filter((u) => (u.email || '').toLowerCase().includes(search))
        .map((u) => u.id);

      if (emailMatchedIds.length > 0) {
        query = query.or(
          `full_name.ilike.%${search}%,username.ilike.%${search}%,id.in.(${emailMatchedIds.join(',')})`
        );
      } else {
        query = query.or(`full_name.ilike.%${search}%,username.ilike.%${search}%`);
      }
    }

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data: profiles, count, error } = await query
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) throw new Error(error.message);

    const users = (profiles || []).map((profile) => {
      const authUser = authMap.get(profile.id);
      return {
        ...profile,
        email: authUser?.email || null,
        emailVerified: Boolean(authUser?.email_confirmed_at),
        lastSignInAt: authUser?.last_sign_in_at || null,
      };
    });

    return sendSuccess(res, {
      users,
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.max(1, Math.ceil((count || 0) / limit)),
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function getUserById(req, res, next) {
  try {
    const { id } = req.params;
    const { data: profile, error } = await supabaseAdmin
      .from('profiles')
      .select('id, full_name, username, avatar_url, bio, website, role, status, created_at, updated_at')
      .eq('id', id)
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!profile) return sendError(res, 'User not found', 404);

    const { data: authData } = await supabaseAdmin.auth.admin.getUserById(id);
    const authUser = authData?.user;

    return sendSuccess(res, {
      user: {
        ...profile,
        email: authUser?.email || null,
        emailVerified: Boolean(authUser?.email_confirmed_at),
        lastSignInAt: authUser?.last_sign_in_at || null,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function updateUserByAdmin(req, res, next) {
  try {
    const { id } = req.params;
    const { full_name, username, bio, status } = req.body || {};

    const { data: target, error: targetErr } = await supabaseAdmin
      .from('profiles')
      .select('id, role, status')
      .eq('id', id)
      .maybeSingle();

    if (targetErr) throw new Error(targetErr.message);
    if (!target) return sendError(res, 'User not found', 404);

    // Admins cannot modify Super Admins
    if (target.role === 'super_admin' && req.user.role !== 'super_admin') {
      return sendError(res, 'Only a Super Admin can modify another Super Admin', 403);
    }

    // Prevent suspending self
    if (id === req.user.id && status === 'suspended') {
      return sendError(res, 'You cannot suspend your own account', 400);
    }

    const updates = {};
    if (full_name !== undefined) updates.full_name = String(full_name).trim().slice(0, 100);
    if (bio !== undefined) updates.bio = String(bio).trim().slice(0, 500);
    if (username !== undefined) {
      const normalized = String(username).trim().toLowerCase();
      if (normalized === '') {
        updates.username = null;
      } else if (!isValidUsername(normalized)) {
        return sendError(res, 'Invalid username format', 400);
      } else {
        updates.username = normalized;
      }
    }
    if (status !== undefined) {
      if (!['active', 'suspended'].includes(status)) {
        return sendError(res, 'Invalid account status', 400);
      }
      updates.status = status;
    }

    if (Object.keys(updates).length === 0) {
      return sendError(res, 'No valid fields provided', 400);
    }

    const { data: updated, error: updateErr } = await supabaseAdmin
      .from('profiles')
      .update(updates)
      .eq('id', id)
      .select('id, full_name, username, avatar_url, bio, website, role, status, created_at, updated_at')
      .single();

    if (updateErr) {
      if (updateErr.code === '23505') return sendError(res, 'Username already taken', 409);
      throw new Error(updateErr.message);
    }

    await logAudit(req.user.id, 'admin.user_updated', id, { fields: Object.keys(updates), status });

    return sendSuccess(res, { user: updated });
  } catch (err) {
    return next(err);
  }
}

async function triggerPasswordReset(req, res, next) {
  try {
    const { id } = req.params;
    const { data: authData, error: authErr } = await supabaseAdmin.auth.admin.getUserById(id);
    if (authErr || !authData?.user?.email) {
      return sendError(res, 'User email not found', 404);
    }

    if (!supabasePublic) {
      return sendError(res, 'Public Supabase client not configured for email dispatch', 500);
    }

    const redirectBase = (process.env.CLIENT_ORIGIN || 'http://localhost:3000').split(',')[0].trim();
    const { error: resetErr } = await supabasePublic.auth.resetPasswordForEmail(authData.user.email, {
      redirectTo: `${redirectBase}/auth/callback?next=/reset-password`,
    });

    if (resetErr) throw new Error(resetErr.message);

    await logAudit(req.user.id, 'admin.password_reset_sent', id);

    return sendSuccess(res, { sent: true });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getAdminOverview,
  listUsers,
  getUserById,
  updateUserByAdmin,
  triggerPasswordReset,
};
