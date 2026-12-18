const crypto = require('node:crypto');
const express = require('express');
const cors = require('cors');
const { db, initializeDatabase } = require('./db');

const app = express();
const port = Number(process.env.PORT || 3000);
const SESSION_DAYS = 30;

app.use(cors({ origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));

const publicUser = (row) => ({ id: String(row.id), name: row.name, email: row.email });
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');
const passwordHash = (password, salt) => crypto.scryptSync(password, salt, 64).toString('hex');

function issueSession(userId) {
  return async () => {
    const token = crypto.randomBytes(32).toString('base64url');
    const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000)
      .toISOString().slice(0, 19).replace('T', ' ');
    await db.execute(
      'INSERT INTO user_sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)',
      [hashToken(token), userId, expires],
    );
    return token;
  };
}

async function requireAuth(req, res, next) {
  const authorization = req.get('authorization') || '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7).trim() : '';
  if (!token) return res.status(401).json({ error: 'Sign in to continue.' });
  try {
    const [rows] = await db.execute(
      `SELECT u.id, u.name, u.email, s.token_hash
       FROM user_sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > UTC_TIMESTAMP() LIMIT 1`,
      [hashToken(token)],
    );
    if (!rows.length) return res.status(401).json({ error: 'Your session expired. Please sign in again.' });
    req.user = rows[0];
    req.sessionHash = rows[0].token_hash;
    return next();
  } catch (error) {
    return next(error);
  }
}

app.get('/', (_req, res) => res.send('MediFriend MySQL API is running.'));
app.get('/api/health', async (_req, res, next) => {
  try {
    await db.query('SELECT 1');
    res.json({ ok: true, database: 'connected' });
  } catch (error) { next(error); }
});

app.post('/api/auth/register', async (req, res, next) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!name || name.length > 100) return res.status(400).json({ error: 'Enter your name (up to 100 characters).' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return res.status(400).json({ error: 'Enter a valid email address.' });
  if (password.length < 8 || password.length > 128) return res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });

  try {
    const salt = crypto.randomBytes(16).toString('hex');
    const [result] = await db.execute(
      'INSERT INTO users (name, email, password_hash, password_salt) VALUES (?, ?, ?, ?)',
      [name, email, passwordHash(password, salt), salt],
    );
    const user = { id: String(result.insertId), name, email };
    const token = await issueSession(result.insertId)();
    res.status(201).json({ user, token });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'An account already exists for that email. Sign in instead.' });
    next(error);
  }
});

app.post('/api/auth/login', async (req, res, next) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  try {
    const [rows] = await db.execute('SELECT id, name, email, password_hash, password_salt FROM users WHERE email = ? LIMIT 1', [email]);
    const user = rows[0];
    const suppliedHash = user ? Buffer.from(passwordHash(password, user.password_salt), 'hex') : Buffer.alloc(64);
    const savedHash = user ? Buffer.from(user.password_hash, 'hex') : Buffer.alloc(64);
    if (!user || suppliedHash.length !== savedHash.length || !crypto.timingSafeEqual(suppliedHash, savedHash)) {
      return res.status(401).json({ error: 'Email or password is incorrect.' });
    }
    const token = await issueSession(user.id)();
    res.json({ user: publicUser(user), token });
  } catch (error) { next(error); }
});

app.get('/api/auth/me', requireAuth, (req, res) => res.json({ user: publicUser(req.user) }));

app.post('/api/auth/logout', requireAuth, async (req, res, next) => {
  try {
    await db.execute('DELETE FROM user_sessions WHERE token_hash = ?', [req.sessionHash]);
    res.json({ ok: true });
  } catch (error) { next(error); }
});

app.get('/api/state', requireAuth, async (req, res, next) => {
  try {
    const [rows] = await db.execute('SELECT state FROM user_app_state WHERE user_id = ? LIMIT 1', [req.user.id]);
    let state = rows[0]?.state || {};
    if (typeof state === 'string') state = JSON.parse(state);
    res.json({
      profile: { uid: String(req.user.id), name: req.user.name, email: req.user.email },
      stock: Array.isArray(state.stock) ? state.stock : [],
      todayList: Array.isArray(state.todayList) ? state.todayList : [],
      doseHistory: Array.isArray(state.doseHistory) ? state.doseHistory : [],
      dayKey: state.dayKey || null,
    });
  } catch (error) { next(error); }
});

app.put('/api/state', requireAuth, async (req, res, next) => {
  const { stock, todayList, doseHistory, dayKey } = req.body || {};
  if (!Array.isArray(stock) || !Array.isArray(todayList) || !Array.isArray(doseHistory) || typeof dayKey !== 'string') {
    return res.status(400).json({ error: 'Medicine and dose data is incomplete.' });
  }
  const state = { stock, todayList, doseHistory: doseHistory.slice(-30), dayKey };
  if (JSON.stringify(state).length > 800_000) return res.status(413).json({ error: 'Saved medicine data is too large.' });
  try {
    await db.execute(
      `INSERT INTO user_app_state (user_id, state) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE state = VALUES(state)`,
      [req.user.id, JSON.stringify(state)],
    );
    res.json({ ok: true });
  } catch (error) { next(error); }
});

app.use((error, _req, res, _next) => {
  console.error('API request failed:', error.code || error.message);
  res.status(500).json({ error: 'The server could not complete the request. Check the backend log.' });
});

async function start() {
  try {
    await db.query('SELECT 1');
    await initializeDatabase();
    await db.execute('DELETE FROM user_sessions WHERE expires_at <= UTC_TIMESTAMP()');
    app.listen(port, () => console.log(`MediFriend API listening on port ${port}; MySQL is connected.`));
  } catch (error) {
    console.error(`Could not start MediFriend API: ${error.code || error.message}`);
    if (error.code === 'ECONNREFUSED') console.error('Check that MySQL is running and DB_HOST/DB_PORT point to its listener.');
    if (error.code === 'ER_BAD_DB_ERROR') console.error('Create the database named by DB_NAME, then restart the API.');
    await db.end().catch(() => {});
    process.exitCode = 1;
  }
}

start();
