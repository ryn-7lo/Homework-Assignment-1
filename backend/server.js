const path = require('path');
const fs = require('fs');

// Load the committed .env file from the project root (one level up from /backend).
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env'), quiet: true });

const express = require('express');
const { connectDatabase, disconnectDatabase, isDatabaseReady } = require('./db');
const { requireDatabase, apiNotFound, errorHandler } = require('./middleware/errorHandler');
const studentsRouter = require('./routes/students');
const coursesRouter = require('./routes/courses');
const enrollmentsRouter = require('./routes/enrollments');

const PORT = Number(process.env.PORT) || 3000;
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('MONGODB_URI is not set. Add it to the .env file in the project root, e.g.');
  console.error('MONGODB_URI=mongodb://127.0.0.1:27017/cis3339_homework1');
  process.exit(1);
}

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));

// ---------- REST API ----------
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', database: isDatabaseReady() ? 'connected' : 'unavailable' });
});
app.use('/api', requireDatabase);
app.use('/api/students', studentsRouter);
app.use('/api/courses', coursesRouter);
app.use('/api/enrollments', enrollmentsRouter);
app.use('/api', apiNotFound);

// ---------- Vue production build ----------
const distDir = path.resolve(__dirname, '..', 'frontend', 'dist');
const indexHtml = path.join(distDir, 'index.html');

app.use(express.static(distDir));

// SPA fallback: any GET for a page (not a file) returns index.html so Vue Router
// can handle it — refreshing /students or /courses never 404s.
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  if (path.extname(req.path)) return next(); // a missing asset like /assets/x.js should 404
  if (!fs.existsSync(indexHtml)) {
    return res
      .status(503)
      .type('text/plain')
      .send('The frontend has not been built yet. Run "npm run build" in the project root, then restart the server.');
  }
  return res.sendFile(indexHtml);
});

app.use((req, res) => res.status(404).type('text/plain').send('Not found'));
app.use(errorHandler);

// ---------- Start ----------
const server = app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  if (!fs.existsSync(indexHtml)) {
    console.warn('Frontend build not found (frontend/dist). Run "npm run build" to create it.');
  }
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Stop the other process or change PORT in .env.`);
  } else {
    console.error('Server error:', err);
  }
  process.exit(1);
});

connectDatabase(MONGODB_URI);

async function shutdown(signal) {
  console.log(`\n${signal} received, shutting down...`);
  server.close();
  await disconnectDatabase().catch(() => {});
  process.exit(0);
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
