// Route: /server/routes/index.js
// Scalvio Bangladesh
const express = require('express');
const { requireAuth, requireAdmin, requireSuperAdmin } = require('../middleware/auth');
const { getMyProfile, updateMyProfile, deleteMyAccount } = require('../controller/profileController');
const {
  getAdminOverview,
  listUsers,
  getUserById,
  updateUserByAdmin,
  triggerPasswordReset,
} = require('../controller/adminController');
const {
  updateUserRole,
  deleteUserBySuperAdmin,
  getAuditLogs,
  getSystemOverview,
} = require('../controller/superAdminController');
const { sendSuccess } = require('../utils/response');

const router = express.Router();

// Public health check
router.get('/health', (req, res) => {
  return sendSuccess(res, { status: 'ok', service: 'profolio-api' });
});

// Authenticated User Profile & Account routes
router.get('/profile', requireAuth, getMyProfile);
router.patch('/profile', requireAuth, updateMyProfile);
router.delete('/profile/account', requireAuth, deleteMyAccount);

// Admin routes (admin + super_admin)
router.get('/admin/overview', ...requireAdmin, getAdminOverview);
router.get('/admin/users', ...requireAdmin, listUsers);
router.get('/admin/users/:id', ...requireAdmin, getUserById);
router.patch('/admin/users/:id', ...requireAdmin, updateUserByAdmin);
router.post('/admin/users/:id/reset-password', ...requireAdmin, triggerPasswordReset);

// Super Admin routes (super_admin only)
router.patch('/super-admin/users/:id/role', ...requireSuperAdmin, updateUserRole);
router.delete('/super-admin/users/:id', ...requireSuperAdmin, deleteUserBySuperAdmin);
router.get('/super-admin/audit-logs', ...requireSuperAdmin, getAuditLogs);
router.get('/super-admin/system', ...requireSuperAdmin, getSystemOverview);

module.exports = router;
