// Route: /server/app.js
// Scalvio Bangladesh
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const express = require('express');
const { corsMiddleware, securityHeaders, rateLimit } = require('./middleware/security');
const apiRoutes = require('./routes');
const { sendError } = require('./utils/response');
const { bootstrapSuperAdmin } = require('./utils/bootstrapSuperAdmin');

const app = express();
const PORT = parseInt(process.env.PORT || '8000', 10);

// Core security & parsing middleware
app.disable('x-powered-by');
app.use(securityHeaders);
app.use(corsMiddleware);
app.use(rateLimit({ windowMs: 60_000, max: 120 }));
app.use(express.json({ limit: '100kb' }));

// Root & API routes
app.get('/', (req, res) => {
  res.json({ ok: true, service: 'Profolio API — Scalvio Bangladesh' });
});

app.use('/api', apiRoutes);

// 404 handler
app.use((req, res) => {
  return sendError(res, 'Route not found', 404);
});

// Global error handler — never leak stack traces or internal DB details
app.use((err, req, res, _next) => {
  if (err?.message === 'Origin not allowed by CORS') {
    return sendError(res, 'CORS origin denied', 403);
  }
  console.error('[Server Error]', err?.message || err);
  return sendError(res, 'An unexpected server error occurred', 500);
});

app.listen(PORT, async () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  try {
    const res = await bootstrapSuperAdmin();
    if (res.promoted) {
      console.log('Super Admin bootstrap: initial Super Admin assigned.');
    }
  } catch (err) {
    console.warn('Super Admin bootstrap skipped:', err.message);
  }
});
