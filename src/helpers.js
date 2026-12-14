const crypto = require('crypto');
const path = require('path');
const multer = require('multer');
const sanitizeHtml = require('sanitize-html');
const { q, UPLOAD_DIR } = require('./db');

function slugify(s) {
  return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'item';
}

function uniqueSlug(table, base, id) {
  let slug = slugify(base); let n = 2;
  while (q.get(`SELECT id FROM ${table} WHERE slug=? AND id IS NOT ?`, slug, id || null)) slug = `${slugify(base)}-${n++}`;
  return slug;
}

const cleanHtml = (html) => sanitizeHtml(html || '', {
  allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'h1', 'h2', 'iframe', 'u', 's', 'span', 'figure', 'figcaption']),
  allowedAttributes: {
    a: ['href', 'name', 'target', 'rel'], img: ['src', 'alt', 'width', 'height'],
    iframe: ['src', 'width', 'height', 'allowfullscreen', 'frameborder'],
    '*': ['class', 'style'], ol: ['type', 'start'], li: ['data-list'],
  },
  allowedStyles: { '*': { 'text-align': [/^(left|right|center|justify)$/], color: [/^#[0-9a-f]{3,6}$/i, /^rgb\(/] } },
  allowedIframeHostnames: ['www.youtube.com', 'www.youtube-nocookie.com', 'player.vimeo.com', 'www.google.com'],
});

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
function fmtDate(d) {
  if (!d) return '';
  const x = new Date(String(d).length <= 10 ? d + 'T12:00:00' : String(d).replace(' ', 'T') + 'Z');
  if (isNaN(x)) return d;
  return `${x.getDate()} de ${MESES[x.getMonth()]} de ${x.getFullYear()}`;
}
function fmtDateTime(d) {
  if (!d) return '';
  const x = new Date(String(d).replace(' ', 'T') + (String(d).includes('Z') ? '' : 'Z'));
  return isNaN(x) ? d : x.toLocaleString('pt-PT', { timeZone: 'Europe/Lisbon', dateStyle: 'short', timeStyle: 'short' });
}

function parseJSON(s, fallback) { try { return JSON.parse(s) ?? fallback; } catch { return fallback; } }

// CSRF simples baseado na sessão
function csrf(req, res, next) {
  if (!req.session.csrf) req.session.csrf = crypto.randomBytes(24).toString('hex');
  res.locals.csrf = req.session.csrf;
  if (['POST', 'PUT', 'DELETE'].includes(req.method)) {
    const token = (req.body && req.body._csrf) || req.get('x-csrf-token') || req.query._csrf;
    if (token !== req.session.csrf) return res.status(403).send('Sessão expirada. Volte atrás e recarregue a página.');
  }
  next();
}

// Para formulários com ficheiros: verificar o token depois de o multer ler o corpo
function csrfAfterUpload(req, res, next) {
  const token = (req.body && req.body._csrf) || req.get('x-csrf-token') || req.query._csrf;
  if (!req.session.csrf || token !== req.session.csrf) return res.status(403).send('Sessão expirada. Volte atrás e recarregue a página.');
  next();
}

// Limite simples de pedidos por IP (formulários públicos e login)
function rateLimit(max, windowMs) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now(); const key = req.ip;
    const arr = (hits.get(key) || []).filter((t) => now - t < windowMs);
    if (arr.length >= max) return res.status(429).send('Demasiados pedidos. Tente novamente dentro de alguns minutos.');
    arr.push(now); hits.set(key, arr); next();
  };
}

const ALLOWED = /\.(jpe?g|png|gif|webp|svg|pdf|docx?|xlsx?|pptx?|zip|txt|csv|odt|ods)$/i;
const storage = multer.diskStorage({
  destination: UPLOAD_DIR,
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${crypto.randomBytes(4).toString('hex')}-${slugify(path.basename(file.originalname, ext))}${ext}`);
  },
});
const upload = multer({
  storage, limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, ALLOWED.test(file.originalname)),
});

function registerMedia(file) {
  if (!file) return null;
  file.originalname = Buffer.from(file.originalname, 'latin1').toString('utf8');
  q.run('INSERT INTO media(filename,original,mime,size) VALUES(?,?,?,?)', file.filename, file.originalname, file.mimetype, file.size);
  return '/uploads/' + file.filename;
}

function log(req, action, entity, id, label) {
  q.run('INSERT INTO activity(user,action,entity,entity_id,label) VALUES(?,?,?,?,?)', req.user ? req.user.name : 'sistema', action, entity, id || null, label || '');
}

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nl2br = (s) => esc(s).replace(/\n/g, '<br>');

module.exports = { slugify, uniqueSlug, cleanHtml, fmtDate, fmtDateTime, parseJSON, csrf, csrfAfterUpload, rateLimit, upload, registerMedia, log, esc, nl2br };
