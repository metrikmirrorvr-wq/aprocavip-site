const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const multer = require('multer');
const { q, getSettings, DATA_DIR } = require('../db');
const { parseJSON, rateLimit, slugify } = require('../helpers');
const { notifySubmission } = require('../mailer');
const assistant = require('../assistant');

const router = express.Router();
const PRIVATE_DIR = path.join(DATA_DIR, 'private');
fs.mkdirSync(PRIVATE_DIR, { recursive: true });

// Ficheiros enviados nos formulários ficam fora da pasta pública
const privateUpload = multer({
  storage: multer.diskStorage({
    destination: PRIVATE_DIR,
    filename: (req, f, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${path.extname(f.originalname).toLowerCase()}`),
  }),
  limits: { fileSize: 10 * 1024 * 1024, files: 10 },
  fileFilter: (req, f, cb) => cb(null, /\.(pdf|jpe?g|png|docx?|xlsx?|zip)$/i.test(f.originalname)),
});

function menuTree(location) {
  const items = q.all('SELECT * FROM menu_items WHERE active=1 AND location=? ORDER BY position, id', location);
  const top = items.filter((i) => !i.parent_id);
  top.forEach((t) => { t.children = items.filter((i) => i.parent_id === t.id); });
  return top;
}

router.use((req, res, next) => {
  res.locals.s = getSettings();
  res.locals.menu = menuTree('principal');
  res.locals.footerMenu = menuTree('rodape');
  res.locals.path = req.path;
  res.locals.loggedIn = !!(req.session && req.session.userId);
  res.locals.meta = {};
  next();
});

// Redirecionamentos dos endereços do site antigo
router.get('/blog', (req, res) => res.redirect(301, req.query.category ? `/noticias/categoria/${slugify(req.query.category)}` : '/noticias'));
router.get('/blog/:slug', (req, res) => res.redirect(301, `/noticias/${req.params.slug}`));
router.get('/page/:slug', (req, res) => res.redirect(301, `/${req.params.slug}`));
router.get('/aviso-convocatoria', (req, res) => res.redirect(301, '/noticias/aviso-convocatoria'));
router.get('/ficha-tecnica-do-projeto-2', (req, res) => res.redirect(301, '/noticias/ficha-tecnica-do-projeto-2'));
router.get('/legal/privacy', (req, res) => res.redirect(301, '/politica-de-privacidade'));
router.get('/legal/terms', (req, res) => res.redirect(301, '/termos-e-condicoes'));

const postSelect = `SELECT p.*, c.name AS category_name, c.slug AS category_slug FROM posts p
  LEFT JOIN categories c ON c.id=p.category_id WHERE p.published=1 AND (p.published_at IS NULL OR p.published_at <= date('now'))`;

router.get('/', (req, res) => {
  res.render('public/home', {
    slides: q.all("SELECT * FROM slides WHERE active=1 AND COALESCE(place,'galeria')='galeria' ORDER BY position"),
    heroSlides: q.all("SELECT * FROM slides WHERE active=1 AND place='topo' ORDER BY position"),
    benefits: q.all('SELECT * FROM benefits WHERE active=1 ORDER BY position'),
    apoios: q.all("SELECT * FROM logos WHERE active=1 AND grp='apoios' ORDER BY position"),
    associados: q.all("SELECT * FROM logos WHERE active=1 AND grp='associados' ORDER BY position"),
    posts: q.all(`${postSelect} ORDER BY p.featured DESC, p.published_at DESC LIMIT 3`),
    forms: q.all('SELECT name, slug FROM forms WHERE active=1 ORDER BY position'),
  });
});

router.get('/orgaos-sociais', (req, res) => {
  const organs = q.all('SELECT * FROM organs ORDER BY position');
  organs.forEach((o) => { o.members = q.all('SELECT * FROM members WHERE organ_id=? AND active=1 ORDER BY position', o.id); });
  res.render('public/organs', { organs, meta: { title: 'Órgãos Sociais' } });
});

router.get('/contactos', (req, res) => {
  const form = q.get("SELECT * FROM forms WHERE slug='contacto' AND active=1");
  if (form) form.fieldList = parseJSON(form.fields, []);
  res.render('public/contact', { form, values: {}, errors: {}, sent: req.query.enviado === '1', meta: { title: 'Contactos' } });
});

const PER_PAGE = 9;
function listPosts(req, res, category) {
  const page = Math.max(1, parseInt(req.query.pagina, 10) || 1);
  const term = String(req.query.q || '').trim();
  const where = []; const params = [];
  if (category) { where.push('p.category_id=?'); params.push(category.id); }
  if (term) { where.push('(p.title LIKE ? OR p.excerpt LIKE ? OR p.content LIKE ?)'); params.push(`%${term}%`, `%${term}%`, `%${term}%`); }
  const w = where.length ? ' AND ' + where.join(' AND ') : '';
  const total = q.get(`SELECT COUNT(*) n FROM (${postSelect}${w})`, ...params).n;
  const posts = q.all(`${postSelect}${w} ORDER BY p.published_at DESC LIMIT ? OFFSET ?`, ...params, PER_PAGE, (page - 1) * PER_PAGE);
  const categories = q.all(`SELECT c.*, (SELECT COUNT(*) FROM posts p WHERE p.category_id=c.id AND p.published=1) n FROM categories c ORDER BY position`);
  res.render('public/posts', {
    posts, categories, category, term, page, pages: Math.max(1, Math.ceil(total / PER_PAGE)), total,
    meta: { title: category ? category.name : 'Notícias e atividades', description: category?.description },
  });
}
router.get('/noticias', (req, res) => listPosts(req, res, null));
router.get('/noticias/categoria/:slug', (req, res, next) => {
  const c = q.get('SELECT * FROM categories WHERE slug=?', req.params.slug);
  if (!c) return next();
  listPosts(req, res, c);
});
router.get('/noticias/:slug', (req, res, next) => {
  const post = q.get(`${postSelect} AND p.slug=?`, req.params.slug)
    || (req.session && req.session.userId && req.query.preview ? q.get('SELECT p.*, c.name category_name, c.slug category_slug FROM posts p LEFT JOIN categories c ON c.id=p.category_id WHERE p.slug=?', req.params.slug) : null);
  if (!post) return next();
  post.files = parseJSON(post.attachments, []);
  const form = post.form_id ? q.get('SELECT name, slug, intro FROM forms WHERE id=? AND active=1', post.form_id) : null;
  const related = q.all(`${postSelect} AND p.id<>? AND p.category_id IS ? ORDER BY p.published_at DESC LIMIT 3`, post.id, post.category_id);
  res.render('public/post', { post, form, related, meta: { title: post.seo_title || post.title, description: post.seo_description || post.excerpt, image: post.cover } });
});

// Formulários
function loadForm(slug) {
  const form = q.get('SELECT * FROM forms WHERE slug=? AND active=1', slug);
  if (form) form.fieldList = parseJSON(form.fields, []);
  return form;
}
router.get('/formulario/:slug', (req, res, next) => {
  const form = loadForm(req.params.slug);
  if (!form) return next();
  res.render('public/form', { form, values: {}, errors: {}, sent: req.query.enviado === '1', meta: { title: form.name } });
});

router.post('/formulario/:slug', rateLimit(8, 10 * 60 * 1000), privateUpload.any(), async (req, res, next) => {
  const form = loadForm(req.params.slug);
  if (!form) return next();
  const body = req.body || {};
  const back = body._back && String(body._back).startsWith('/') ? String(body._back) : null;
  if (body.website_hp) return res.redirect((back || `/formulario/${form.slug}`) + '?enviado=1'); // armadilha anti-spam
  const data = {}; const errors = {};
  for (const f of form.fieldList) {
    if (f.type === 'file') {
      const file = (req.files || []).find((x) => x.fieldname === f.name);
      if (file) data[f.name] = { file: file.filename, original: Buffer.from(file.originalname, 'latin1').toString('utf8'), size: file.size };
      else if (f.required) errors[f.name] = 'Anexe o ficheiro.';
      continue;
    }
    let v = body[f.name];
    if (Array.isArray(v)) v = v.map(String); else v = v == null ? '' : String(v).trim().slice(0, 5000);
    if (f.required && (!v || (Array.isArray(v) && !v.length))) errors[f.name] = 'Campo obrigatório.';
    else if (v && f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) errors[f.name] = 'Indique um email válido.';
    data[f.name] = v;
  }
  if (!body.consent) errors._consent = 'É necessário aceitar a política de privacidade.';
  if (Object.keys(errors).length) {
    for (const f of req.files || []) fs.unlink(f.path, () => {});
    const view = back === '/contactos' ? 'public/contact' : 'public/form';
    return res.status(422).render(view, { form, values: data, errors, sent: false, meta: { title: form.name } });
  }
  q.run('INSERT INTO submissions(form_id,data,ip) VALUES(?,?,?)', form.id, JSON.stringify(data), req.ip);
  const s = getSettings();
  notifySubmission(form, data, form.notify_email || s.notify_email, `${req.protocol}://${req.get('host')}`);
  res.redirect((back || `/formulario/${form.slug}`) + '?enviado=1');
});

// ---------- Assistente ----------
router.post('/api/assistente', rateLimit(20, 5 * 60 * 1000), async (req, res) => {
  if (getSettings().assistant_enabled === '0') return res.status(404).json({ erro: 'O assistente está desligado.' });
  const raw = Array.isArray(req.body && req.body.mensagens) ? req.body.mensagens : [];
  const msgs = raw.slice(-12)
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .map((m) => ({ role: m.role, content: m.content.slice(0, m.role === 'user' ? 500 : 3000) }));
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();
  if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return res.status(400).json({ erro: 'Escreva uma pergunta.' });
  res.json({ texto: await assistant.answer(msgs) });
});

router.get('/sitemap.xml', (req, res) => {
  const base = `${req.protocol}://${req.get('host')}`;
  const urls = ['/', '/orgaos-sociais', '/noticias', '/contactos',
    ...q.all('SELECT slug FROM pages WHERE published=1').map((p) => '/' + p.slug),
    ...q.all('SELECT slug FROM categories').map((c) => '/noticias/categoria/' + c.slug),
    ...q.all('SELECT slug FROM posts WHERE published=1').map((p) => '/noticias/' + p.slug),
    ...q.all('SELECT slug FROM forms WHERE active=1').map((f) => '/formulario/' + f.slug)];
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${base}${u}</loc></url>`).join('')}</urlset>`);
});
router.get('/robots.txt', (req, res) => res.type('text/plain').send(`User-agent: *\nDisallow: /admin\nSitemap: ${req.protocol}://${req.get('host')}/sitemap.xml\n`));

// Páginas livres (criadas no backoffice): /<slug>
router.get('/:slug', (req, res, next) => {
  const page = q.get('SELECT * FROM pages WHERE slug=? AND (published=1 OR ?)', req.params.slug, req.session && req.session.userId && req.query.preview ? 1 : 0);
  if (!page) return next();
  page.files = parseJSON(page.attachments, []);
  res.render('public/page', { page, meta: { title: page.seo_title || page.title, description: page.seo_description || page.excerpt } });
});

module.exports = router;
