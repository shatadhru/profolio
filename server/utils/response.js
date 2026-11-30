// Route: /server/utils/response.js
// Scalvio Bangladesh
const { supabaseAdmin } = require('../lib/supabase');

function sendSuccess(res, data, status = 200) {
  return res.status(status).json({ ok: true, data });
}

function sendError(res, message, status = 400) {
  return res.status(status).json({ ok: false, error: message });
}

function isValidUsername(username) {
  return typeof username === 'string' && /^[a-z0-9_-]{3,30}$/.test(username);
}

function isValidWebsite(url) {
  if (!url) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

async function logAudit(actorId, action, targetUserId = null, metadata = {}) {
  const { error } = await supabaseAdmin.from('audit_logs').insert({
    actor_id: actorId,
    action,
    target_user_id: targetUserId,
    metadata,
  });
  if (error) {
    console.error('[AuditLog Error]', error.message);
  }
}

module.exports = {
  sendSuccess,
  sendError,
  isValidUsername,
  isValidWebsite,
  logAudit,
};
