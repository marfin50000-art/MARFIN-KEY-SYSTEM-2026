const crypto = require('crypto');

const BASE = (process.env.REDIS_PREFIX || 'marfin:getkey:').replace(/:+$/, '') + ':';
const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

async function redis(command, ...args) {
  if (!redisUrl || !redisToken) throw new Error('Database belum dikonfigurasi. Isi UPSTASH_REDIS_REST_URL dan UPSTASH_REDIS_REST_TOKEN.');
  const response = await fetch(redisUrl, {
    method: 'POST',
    headers: { Authorization: `Bearer ${redisToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify([command, ...args])
  });
  const data = await response.json();
  if (!response.ok || data.error) throw new Error(data.error || 'Database error');
  return data.result;
}

function send(res, status, data) {
  res.status(status).setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  return res.end(JSON.stringify(data));
}
function body(req) { return req.body && typeof req.body === 'object' ? req.body : {}; }
function admin(req) {
  const token = req.headers['x-admin-token'] || (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  return !!process.env.ADMIN_TOKEN && token === process.env.ADMIN_TOKEN;
}
function makeCode() {
  const raw = crypto.randomBytes(12).toString('hex').toUpperCase();
  return `MARFIN-${raw.slice(0,4)}-${raw.slice(4,8)}-${raw.slice(8,12)}-${raw.slice(12,16)}`;
}
function cleanId(value) { return String(value || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0,40); }
function now() { return Date.now(); }
async function getJson(key) { const v = await redis('GET', BASE + key); if (!v) return null; try { return JSON.parse(v); } catch { return null; } }
async function setJson(key, value) { return redis('SET', BASE + key, JSON.stringify(value)); }
async function requireAdmin(req, res) { if (!admin(req)) { send(res, 401, { ok:false, error:'Akses admin ditolak.' }); return false; } return true; }

module.exports = { BASE, redis, send, body, admin, makeCode, cleanId, now, getJson, setJson, requireAdmin };
