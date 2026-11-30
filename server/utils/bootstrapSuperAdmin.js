// Route: /server/utils/bootstrapSuperAdmin.js
// Scalvio Bangladesh
// Idempotent Super Admin bootstrap via trusted server-side SUPER_ADMIN_EMAIL env var.
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const { supabaseAdmin } = require('../lib/supabase');
const { logAudit } = require('./response');

async function bootstrapSuperAdmin() {
  const targetEmail = (process.env.SUPER_ADMIN_EMAIL || '').trim().toLowerCase();
  if (!targetEmail) {
    return { skipped: true, reason: 'SUPER_ADMIN_EMAIL not configured' };
  }

  // Paginate auth users to find exact email match
  let page = 1;
  let matchedUser = null;

  while (!matchedUser) {
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: 100 });
    if (error) throw new Error(`Failed to list users: ${error.message}`);
    const users = data?.users || [];
    matchedUser = users.find((u) => (u.email || '').toLowerCase() === targetEmail) || null;
    if (users.length < 100) break;
    page += 1;
  }

  if (!matchedUser) {
    return { skipped: true, reason: 'Target Super Admin account not registered yet' };
  }

  if (!matchedUser.email_confirmed_at) {
    return { skipped: true, reason: 'Target Super Admin email is not verified yet' };
  }

  const { data: existingProfile, error: profileErr } = await supabaseAdmin
    .from('profiles')
    .select('id, role')
    .eq('id', matchedUser.id)
    .maybeSingle();

  if (profileErr) throw new Error(`Profile lookup failed: ${profileErr.message}`);

  if (existingProfile?.role === 'super_admin') {
    return { ok: true, alreadyBootstrapped: true, userId: matchedUser.id };
  }

  const { error: upsertErr } = await supabaseAdmin.from('profiles').upsert({
    id: matchedUser.id,
    full_name: matchedUser.user_metadata?.full_name || 'Super Admin',
    role: 'super_admin',
    status: 'active',
  });

  if (upsertErr) throw new Error(`Bootstrap role assignment failed: ${upsertErr.message}`);

  await logAudit(matchedUser.id, 'super_admin.bootstrapped', matchedUser.id, {
    method: 'env_bootstrap',
  });

  return { ok: true, promoted: true, userId: matchedUser.id };
}

if (require.main === module) {
  bootstrapSuperAdmin()
    .then((result) => {
      console.log('Super Admin bootstrap result:', result);
      process.exit(0);
    })
    .catch((err) => {
      console.error('Super Admin bootstrap failed:', err.message);
      process.exit(1);
    });
}

module.exports = { bootstrapSuperAdmin };
