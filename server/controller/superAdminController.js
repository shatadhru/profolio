// Route: /server/controller/superAdminController.js
// Scalvio Bangladesh
const { supabaseAdmin } = require('../lib/supabase');
const { sendSuccess, sendError, logAudit } = require('../utils/response');

const VALID_ROLES = ['user', 'admin', 'super_admin'];

async function updateUserRole(req, res, next) {
  try {
    const { id } = req.params;
    const { role } = req.body || {};

    if (!VALID_ROLES.includes(role)) {
      return sendError(res, 'Invalid role. Allowed: user, admin, super_admin', 400);
    }

    if (id === req.user.id) {
      return sendError(res, 'You cannot change your own role', 400);
    }

    const { data: target, error: targetErr } = await supabaseAdmin
      .from('profiles')
      .select('id, role')
      .eq('id', id)
      .maybeSingle();

    if (targetErr) throw new Error(targetErr.message);
    if (!target) return sendError(res, 'User not found', 404);

    const { data: updated, error: updateErr } = await supabaseAdmin
      .from('profiles')
      .update({ role })
      .eq('id', id)
      .select('id, full_name, username, role, status, updated_at')
      .single();

    if (updateErr) throw new Error(updateErr.message);

    await logAudit(req.user.id, 'super_admin.role_changed', id, {
      previousRole: target.role,
      newRole: role,
    });

    return sendSuccess(res, { user: updated });
  } catch (err) {
    return next(err);
  }
}

async function deleteUserBySuperAdmin(req, res, next) {
  try {
    const { id } = req.params;
    if (id === req.user.id) {
      return sendError(res, 'Use your security settings to delete your own account', 400);
    }

    const { data: target } = await supabaseAdmin
      .from('profiles')
      .select('id, role')
      .eq('id', id)
      .maybeSingle();

    if (!target) return sendError(res, 'User not found', 404);

    await logAudit(req.user.id, 'super_admin.user_deleted', id, {
      deletedRole: target.role,
    });

    const { error } = await supabaseAdmin.auth.admin.deleteUser(id);
    if (error) throw new Error(error.message);

    return sendSuccess(res, { deleted: true });
  } catch (err) {
    return next(err);
  }
}

async function getAuditLogs(req, res, next) {
  try {
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 25));
    const { data, error } = await supabaseAdmin
      .from('audit_logs')
      .select('id, actor_id, action, target_user_id, metadata, created_at')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw new Error(error.message);

    return sendSuccess(res, { logs: data || [] });
  } catch (err) {
    return next(err);
  }
}

async function getSystemOverview(req, res, next) {
  try {
    const [totalRes, adminRes, superAdminRes, suspendedRes] = await Promise.all([
      supabaseAdmin.from('profiles').select('id', { count: 'exact', head: true }),
      supabaseAdmin.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'admin'),
      supabaseAdmin
        .from('profiles')
        .select('id', { count: 'exact', head: true })
        .eq('role', 'super_admin'),
      supabaseAdmin
        .from('profiles')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'suspended'),
    ]);

    return sendSuccess(res, {
      stats: {
        totalUsers: totalRes.count || 0,
        admins: adminRes.count || 0,
        superAdmins: superAdminRes.count || 0,
        suspendedUsers: suspendedRes.count || 0,
      },
      runtime: {
        nodeVersion: process.version,
        environment: process.env.NODE_ENV || 'development',
        superAdminBootstrapConfigured: Boolean(process.env.SUPER_ADMIN_EMAIL),
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  updateUserRole,
  deleteUserBySuperAdmin,
  getAuditLogs,
  getSystemOverview,
};
