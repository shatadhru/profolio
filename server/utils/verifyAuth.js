// Route: /server/utils/verifyAuth.js
// Scalvio Bangladesh
// Lightweight self-check for RBAC permissions, validators, and auth middleware guards.
const assert = require('assert');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const { hasPermission, requireAuth, requireRole } = require('../middleware/auth');
const { isValidUsername, isValidWebsite } = require('./response');

// 1. RBAC matrix checks
assert.strictEqual(hasPermission('user', 'profile:update_own'), true);
assert.strictEqual(hasPermission('user', 'admin:access'), false);
assert.strictEqual(hasPermission('admin', 'users:list'), true);
assert.strictEqual(hasPermission('admin', 'roles:manage'), false);
assert.strictEqual(hasPermission('super_admin', 'roles:manage'), true);

// 2. Validator checks
assert.strictEqual(isValidUsername('ayesha_99'), true);
assert.strictEqual(isValidUsername('INVALID USER!'), false);
assert.strictEqual(isValidWebsite('https://scalvio.com'), true);
assert.strictEqual(isValidWebsite('javascript:alert(1)'), false);

// 3. Middleware rejection checks (no token / insufficient role)
function mockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

async function run() {
  const res1 = mockRes();
  await requireAuth({ headers: {} }, res1, () => {
    throw new Error('Should not call next without token');
  });
  assert.strictEqual(res1.statusCode, 401);

  const res2 = mockRes();
  requireRole('super_admin')({ user: { role: 'admin' } }, res2, () => {
    throw new Error('Should not allow admin on super_admin route');
  });
  assert.strictEqual(res2.statusCode, 403);

  console.log('All server auth & RBAC checks passed.');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
