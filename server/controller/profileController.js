// Route: /server/controller/profileController.js
// Scalvio Bangladesh
const { supabaseAdmin, supabasePublic } = require('../lib/supabase');
const {
  sendSuccess,
  sendError,
  isValidUsername,
  isValidWebsite,
  logAudit,
} = require('../utils/response');

async function getMyProfile(req, res) {
  return sendSuccess(res, {
    user: {
      id: req.user.id,
      email: req.user.email,
      emailVerified: req.user.emailVerified,
      role: req.user.role,
      status: req.user.status,
    },
    profile: req.user.profile,
  });
}

async function updateMyProfile(req, res, next) {
  try {
    const { full_name, username, bio, website, avatar_url } = req.body || {};
    const updates = {};

    if (full_name !== undefined) {
      if (typeof full_name !== 'string' || full_name.trim().length > 100) {
        return sendError(res, 'Full name must be 100 characters or fewer', 400);
      }
      updates.full_name = full_name.trim();
    }

    if (username !== undefined) {
      const normalized = typeof username === 'string' ? username.trim().toLowerCase() : '';
      if (normalized === '') {
        updates.username = null;
      } else if (!isValidUsername(normalized)) {
        return sendError(
          res,
          'Username must be 3-30 characters using lowercase letters, numbers, underscores, or hyphens',
          400
        );
      } else {
        updates.username = normalized;
      }
    }

    if (bio !== undefined) {
      if (typeof bio !== 'string' || bio.trim().length > 500) {
        return sendError(res, 'Bio must be 500 characters or fewer', 400);
      }
      updates.bio = bio.trim();
    }

    if (website !== undefined) {
      const cleaned = typeof website === 'string' ? website.trim() : '';
      if (!isValidWebsite(cleaned) || cleaned.length > 200) {
        return sendError(res, 'Website must be a valid http(s) URL under 200 characters', 400);
      }
      updates.website = cleaned;
    }

    if (avatar_url !== undefined) {
      if (avatar_url !== null && !isValidWebsite(avatar_url)) {
        return sendError(res, 'Invalid avatar URL', 400);
      }
      updates.avatar_url = avatar_url;
    }

    if (Object.keys(updates).length === 0) {
      return sendError(res, 'No valid profile fields provided', 400);
    }

    const { data, error } = await supabaseAdmin
      .from('profiles')
      .update(updates)
      .eq('id', req.user.id)
      .select('id, full_name, username, avatar_url, bio, website, role, status, created_at, updated_at')
      .single();

    if (error) {
      if (error.code === '23505') {
        return sendError(res, 'That username is already taken', 409);
      }
      throw new Error(error.message);
    }

    return sendSuccess(res, { profile: data });
  } catch (err) {
    return next(err);
  }
}

async function deleteMyAccount(req, res, next) {
  try {
    const { password, confirmEmail } = req.body || {};

    if (!confirmEmail || confirmEmail.trim().toLowerCase() !== (req.user.email || '').toLowerCase()) {
      return sendError(res, 'Please enter your exact email address to confirm account deletion', 400);
    }

    // Reauthenticate with password when provided and public client is available
    if (password && supabasePublic) {
      const { error: signInErr } = await supabasePublic.auth.signInWithPassword({
        email: req.user.email,
        password,
      });
      if (signInErr) {
        return sendError(res, 'Incorrect password. Reauthentication failed.', 401);
      }
    } else if (!password) {
      return sendError(res, 'Current password is required to delete your account', 400);
    }

    // Prevent deleting the last super_admin
    if (req.user.role === 'super_admin') {
      const { count } = await supabaseAdmin
        .from('profiles')
        .select('id', { count: 'exact', head: true })
        .eq('role', 'super_admin');

      if ((count || 0) <= 1) {
        return sendError(res, 'Cannot delete the only Super Admin account', 409);
      }
    }

    await logAudit(req.user.id, 'account.self_deleted', req.user.id, {
      email: req.user.email,
    });

    const { error: deleteErr } = await supabaseAdmin.auth.admin.deleteUser(req.user.id);
    if (deleteErr) {
      throw new Error(deleteErr.message);
    }

    return sendSuccess(res, { deleted: true });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getMyProfile, updateMyProfile, deleteMyAccount };
