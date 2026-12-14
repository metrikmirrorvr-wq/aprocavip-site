const express = require('express');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const { q, getSettings, setSetting, UPLOAD_DIR, DATA_DIR } = require('../db');
const H = require('../helpers');
const resources = require('../resources');
const { mailEnabled } = require('../mailer');

const router = express.Router();
const PRIVATE_DIR = path.join(DATA_DIR, 'private');

// ---------- Autenticação ----------
router.use((req, res, next) => {
  res.locals.s = getSettings();
  res.locals.resources = resources;
  res.locals.H = H;
  res.locals.path = req.path;
  res.locals.flash = req.session.flash; delete req.session.flash;
  if (req.session.userId) {
    req.user = q.get('SELECT id,name,email,role FROM users WHERE id=? AND active=1', req.session.userId);
    if (!req.user) req.session.userId = null;
  }
  res.locals.user = req.user;
  res.locals.newCount = req.user ? q.get("SELECT COUNT(*) n FROM submissions WHERE status='novo'").n : 0;
  next();
});
const flash = (req, type, msg) => { req.session.flash = { type, msg }; };
const hasUsers = () => q.get('SELECT COUNT(*) n FROM users').n > 0;

router.get('/setup', (req, res) => (hasUsers() ? res.redirect('/admin/login') : res.render('admin/setup', { error: null })));
router.post('/setup', (req, res) => {
  if (hasUsers()) return res.redirect('/admin/login');
  const { name, email, password } = req.body;
  if (!name || !email || !password || password.length < 8) return res.render('admin/setup', { error: 'Preencha todos os campos (palavra-passe com 8+ caracteres).' });
  const id = q.run("INSERT INTO users(name,email,password_hash,role) VALUES(?,?,?,'admin')", name.trim(), email.trim().toLowerCase(), bcrypt.hashSync(password, 10)).lastInsertRowid;
  req.session.userId = Number(id);
  res.redirect('/admin');
});

router.get('/login', (req, res) => (hasUsers() ? res.render('admin/login', { error: null, email: '' }) : res.redirect('/admin/setup')));
router.post('/login', H.rateLimit(10, 15 * 60 * 1000), (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const u = q.get('SELECT * FROM users WHERE email=? AND active=1', email);
  if (!u || !bcrypt.compareSync(String(req.body.password || ''), u.password_hash)) {
    return res.status(401).render('admin/login', { error: 'Email ou palavra-passe incorretos.', email });
  }
  req.session.userId = u.id;
  q.run('UPDATE users SET last_login=CURRENT_TIMESTAMP WHERE id=?', u.id);
  const next = req.session.returnTo || '/admin'; delete req.session.returnTo;
  res.redirect(next);
});
router.post('/logout', (req, res) => { req.session = null; res.redirect('/admin/login'); });

router.use((req, res, next) => {
  if (req.user) return next();
  if (req.method === 'GET') req.session.returnTo = req.originalUrl;
  res.redirect('/admin/login');
});
const isManager = (u) => u && (u.role === 'admin' || u.role === 'supervisor');
const adminOnly = (req, res, next) => (req.user.role === 'admin' ? next() : res.status(403).render('admin/message', { title: 'Sem permissão', text: 'Esta área é reservada a administradores.' }));
const managerOnly = (req, res, next) => (isManager(req.user) ? next() : res.status(403).render('admin/message', { title: 'Sem permissão', text: 'Esta área é reservada a administradores e supervisores.' }));

// ---------- Painel ----------
router.get('/', (req, res) => {
  const counts = {
    posts: q.get('SELECT COUNT(*) n FROM posts').n,
    pages: q.get('SELECT COUNT(*) n FROM pages').n,
    subs: q.get('SELECT COUNT(*) n FROM submissions').n,
    novos: res.locals.newCount,
    socios: q.get("SELECT COUNT(*) n FROM submissions s JOIN forms f ON f.id=s.form_id WHERE f.slug='inscricao-socio'").n,
    media: q.get('SELECT COUNT(*) n FROM media').n,
  };
  const subs = q.all('SELECT s.*, f.name form_name FROM submissions s JOIN forms f ON f.id=s.form_id ORDER BY s.id DESC LIMIT 6');
  subs.forEach((x) => { x.d = H.parseJSON(x.data, {}); });
  const lastPost = q.get('SELECT title, published_at FROM posts WHERE published=1 ORDER BY published_at DESC LIMIT 1');
  const external = q.get("SELECT (SELECT COUNT(*) FROM slides WHERE image LIKE 'http%') + (SELECT COUNT(*) FROM benefits WHERE icon LIKE 'http%') + (SELECT COUNT(*) FROM logos WHERE image LIKE 'http%') + (SELECT COUNT(*) FROM posts WHERE cover LIKE 'http%') n").n
    + Object.values(getSettings()).filter((v) => /^https?:\/\/.*\.(jpe?g|png|gif|webp)(\?|$)/i.test(v || '')).length;
  res.render('admin/dashboard', {
    counts, subs, lastPost, external, mail: mailEnabled(),
    activity: q.all('SELECT * FROM activity ORDER BY id DESC LIMIT 8'),
  });
});

// ---------- Definições ----------
const SETTINGS = [
  ['Identidade', [
    ['site_name', 'Nome curto'], ['topbar_text', 'Faixa no topo do site (primeira linha)'], ['site_full_name', 'Nome completo'], ['tagline', 'Frase de apresentação'],
    ['logo', 'Logótipo', 'image'], ['header_show_name', 'Mostrar o nome ao lado do logótipo (1 = sim, 0 = não)'], ['header_subtitle', 'Texto por baixo do nome no topo', 'textarea'], ['logo_light', 'Logótipo para fundo escuro (opcional)', 'image'], ['favicon', 'Ícone do separador (favicon)', 'image'],
  ]],
  ['Contactos', [
    ['phone', 'Telefone'], ['phone_note', 'Nota do telefone'], ['email', 'Email geral'], ['address', 'Morada', 'textarea'],
    ['hours', 'Horário de atendimento', 'textarea'], ['map_embed', 'Mapa (endereço de incorporação Google Maps)'],
    ['facebook', 'Facebook'], ['instagram', 'Instagram'], ['linkedin', 'LinkedIn'], ['youtube', 'YouTube'],
  ]],
  ['Página inicial', [
    ['hero_kicker', 'Destaque — pré-título'], ['hero_title', 'Destaque — título'], ['hero_text', 'Destaque — texto', 'textarea'], ['hero_image', 'Destaque — imagem (opcional; sem imagem mostra os números)', 'image'],
    ['hero_cta_label', 'Botão 1 — texto'], ['hero_cta_url', 'Botão 1 — ligação'], ['hero_cta2_label', 'Botão 2 — texto'], ['hero_cta2_url', 'Botão 2 — ligação'],
    ['president_title', 'Mensagem — título'], ['president_quote', 'Mensagem do Presidente (citação)', 'textarea'], ['president_photo', 'Fotografia do Presidente', 'image'], ['president_signature', 'Assinatura (imagem)', 'image'], ['president_signed', 'Assinado por'],
    ['why_title', '"Porquê" — título'], ['why_subtitle', '"Porquê" — subtítulo'], ['why_text', '"Porquê" — texto', 'textarea'], ['why_image', '"Porquê" — imagem', 'image'],
    ['feat1_title', 'Bloco 1 — título'], ['feat1_text', 'Bloco 1 — texto', 'textarea'], ['feat1_label', 'Bloco 1 — botão'], ['feat1_url', 'Bloco 1 — ligação'], ['feat1_image', 'Bloco 1 — imagem', 'image'],
    ['feat2_title', 'Bloco 2 — título'], ['feat2_text', 'Bloco 2 — texto', 'textarea'], ['feat2_label', 'Bloco 2 — botão'], ['feat2_url', 'Bloco 2 — ligação'], ['feat2_image', 'Bloco 2 — imagem', 'image'],
    ['stat1_value', 'Número 1'], ['stat1_label', 'Número 1 — legenda'], ['stat2_value', 'Número 2'], ['stat2_label', 'Número 2 — legenda'], ['stat3_value', 'Número 3'], ['stat3_label', 'Número 3 — legenda'],
    ['cta_title', 'Chamada para sócios — título'], ['cta_text', 'Chamada para sócios — texto', 'textarea'], ['cta_image', 'Chamada para sócios — imagem de fundo', 'image'],
    ['page_head_image', 'Imagem do topo das páginas interiores', 'image'],
  ]],
  ['Rodapé e SEO', [
    ['footer_about', 'Texto do rodapé', 'textarea'], ['funding_image', 'Logótipos de financiamento (rodapé)', 'image'], ['complaints_url', 'Livro de Reclamações (ligação)'], ['seo_description', 'Descrição do site para o Google', 'textarea'],
    ['cookie_text', 'Aviso de cookies', 'textarea'], ['analytics_code', 'Código de estatísticas (ex.: Google Analytics)', 'code'],
  ]],
  ['Notificações', [['notify_email', 'Email que recebe os pedidos dos formulários']]],
  ['Assistente', [
    ['assistant_enabled', 'Mostrar o assistente no site (1 = sim, 0 = não)'], ['assistant_title', 'Título'], ['assistant_subtitle', 'Subtítulo'],
    ['assistant_button', 'Texto do botão'], ['assistant_welcome', 'Mensagem de boas-vindas', 'textarea'],
    ['assistant_suggestions', 'Perguntas sugeridas (uma por linha)', 'textarea'], ['assistant_note', 'Nota por baixo da caixa de pergunta'],
    ['assistant_instructions', 'Indicações para o assistente (tom, o que deve ou não responder)', 'textarea'],
    ['assistant_knowledge', 'Informação extra que o assistente pode usar (perguntas frequentes, quotas, prazos…)', 'textarea'],
    ['assistant_api_key', 'Chave da API da Anthropic (para respostas com IA; sem chave responde com pesquisa no site)', 'secret'],
  ]],
];
router.get('/definicoes', (req, res) => res.render('admin/settings', { groups: SETTINGS, tab: req.query.tab || SETTINGS[0][0] }));
router.post('/definicoes', H.upload.any(), H.csrfAfterUpload, (req, res) => {
  const tab = req.body._tab;
  const group = SETTINGS.find((g) => g[0] === tab) || SETTINGS[0];
  for (const [key, , type] of group[1]) {
    if ((key === 'analytics_code' || type === 'secret') && !isManager(req.user)) continue;
    if (type === 'secret') { const v = String(req.body[key] || '').trim(); if (v === '-') setSetting(key, ''); else if (v) setSetting(key, v); continue; }
    const file = (req.files || []).find((f) => f.fieldname === key + '__file');
    if (type === 'image' && file) setSetting(key, H.registerMedia(file));
    else if (key in req.body) setSetting(key, String(req.body[key]).trim());
  }
  H.log(req, 'alterou', 'definições', null, tab);
  flash(req, 'ok', 'Definições guardadas.');
  res.redirect('/admin/definicoes?tab=' + encodeURIComponent(tab));
});

// ---------- Pedidos (submissões dos formulários) ----------
const STATUS = { novo: 'Novo', lido: 'Em análise', tratado: 'Tratado', arquivado: 'Arquivado' };
router.get('/pedidos', (req, res) => {
  const forms = q.all('SELECT f.*, (SELECT COUNT(*) FROM submissions WHERE form_id=f.id) n, (SELECT COUNT(*) FROM submissions WHERE form_id=f.id AND status=\'novo\') novos FROM forms f ORDER BY position');
  const where = []; const p = [];
  if (req.query.form) { where.push('s.form_id=?'); p.push(Number(req.query.form)); }
  if (req.query.status) { where.push('s.status=?'); p.push(req.query.status); }
  else where.push("s.status<>'arquivado'");
  if (req.query.q) { where.push('s.data LIKE ?'); p.push(`%${req.query.q}%`); }
  const rows = q.all(`SELECT s.*, f.name form_name, f.fields FROM submissions s JOIN forms f ON f.id=s.form_id ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY s.id DESC LIMIT 500`, ...p);
  rows.forEach((r) => { r.d = H.parseJSON(r.data, {}); });
  res.render('admin/submissions', { forms, rows, STATUS, query: req.query });
});
router.get('/pedidos/exportar.csv', (req, res) => {
  const form = q.get('SELECT * FROM forms WHERE id=?', Number(req.query.form));
  if (!form) return res.redirect('/admin/pedidos');
  const fields = H.parseJSON(form.fields, []);
  const cell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [['Data', 'Estado', ...fields.map((f) => f.label), 'Notas'].map(cell).join(';')];
  for (const s of q.all('SELECT * FROM submissions WHERE form_id=? ORDER BY id', form.id)) {
    const d = H.parseJSON(s.data, {});
    lines.push([H.fmtDateTime(s.created_at), STATUS[s.status], ...fields.map((f) => { const v = d[f.name]; return v && typeof v === 'object' && !Array.isArray(v) ? v.original : Array.isArray(v) ? v.join(', ') : v; }), s.notes].map(cell).join(';'));
  }
  res.set('Content-Disposition', `attachment; filename="${form.slug}-${new Date().toISOString().slice(0, 10)}.csv"`);
  res.type('text/csv; charset=utf-8').send('﻿' + lines.join('\r\n'));
});
router.get('/pedidos/:id', (req, res, next) => {
  const s = q.get('SELECT s.*, f.name form_name, f.fields FROM submissions s JOIN forms f ON f.id=s.form_id WHERE s.id=?', Number(req.params.id));
  if (!s) return next();
  if (s.status === 'novo') { q.run("UPDATE submissions SET status='lido' WHERE id=?", s.id); s.status = 'lido'; }
  res.render('admin/submission', { sub: s, d: H.parseJSON(s.data, {}), fields: H.parseJSON(s.fields, []), STATUS });
});
router.post('/pedidos/:id', (req, res) => {
  const id = Number(req.params.id);
  if (req.body._action === 'delete') {
    const s = q.get('SELECT data FROM submissions WHERE id=?', id);
    if (s) for (const v of Object.values(H.parseJSON(s.data, {}))) if (v && v.file) fs.unlink(path.join(PRIVATE_DIR, path.basename(v.file)), () => {});
    q.run('DELETE FROM submissions WHERE id=?', id);
    H.log(req, 'eliminou', 'pedido', id);
    flash(req, 'ok', 'Pedido eliminado.');
    return res.redirect('/admin/pedidos');
  }
  q.run('UPDATE submissions SET status=?, notes=? WHERE id=?', STATUS[req.body.status] ? req.body.status : 'lido', req.body.notes || '', id);
  H.log(req, 'atualizou', 'pedido', id, STATUS[req.body.status]);
  flash(req, 'ok', 'Pedido atualizado.');
  res.redirect(req.body._back || `/admin/pedidos/${id}`);
});
router.get('/pedidos/:id/ficheiro/:field', (req, res, next) => {
  const s = q.get('SELECT data FROM submissions WHERE id=?', Number(req.params.id));
  const v = s && H.parseJSON(s.data, {})[req.params.field];
  if (!v || !v.file) return next();
  res.download(path.join(PRIVATE_DIR, path.basename(v.file)), v.original);
});

// ---------- Biblioteca de ficheiros ----------
router.get('/ficheiros', (req, res) => {
  const term = req.query.q ? `%${req.query.q}%` : '%';
  const type = req.query.tipo;
  let sql = 'SELECT * FROM media WHERE (original LIKE ? OR alt LIKE ?)'; const p = [term, term];
  if (type === 'imagens') sql += " AND mime LIKE 'image/%'"; else if (type === 'documentos') sql += " AND mime NOT LIKE 'image/%'";
  const rows = q.all(sql + ' ORDER BY id DESC LIMIT 300', ...p);
  if (req.query.format === 'json') return res.json(rows.map((m) => ({ ...m, url: '/uploads/' + m.filename })));
  res.render('admin/media', { rows, query: req.query });
});
router.post('/ficheiros', H.upload.array('files', 30), H.csrfAfterUpload, (req, res) => {
  const urls = (req.files || []).map(H.registerMedia);
  H.log(req, 'carregou', 'ficheiros', null, `${urls.length} ficheiro(s)`);
  if (req.get('accept')?.includes('application/json')) return res.json({ urls });
  flash(req, urls.length ? 'ok' : 'erro', urls.length ? `${urls.length} ficheiro(s) carregado(s).` : 'Nenhum ficheiro válido (tipos permitidos: imagens, PDF, Office, ZIP).');
  res.redirect('/admin/ficheiros');
});
router.post('/ficheiros/:id', (req, res) => {
  const m = q.get('SELECT * FROM media WHERE id=?', Number(req.params.id));
  if (!m) return res.redirect('/admin/ficheiros');
  if (req.body._action === 'delete') {
    fs.unlink(path.join(UPLOAD_DIR, path.basename(m.filename)), () => {});
    q.run('DELETE FROM media WHERE id=?', m.id);
    H.log(req, 'eliminou', 'ficheiro', m.id, m.original);
    flash(req, 'ok', 'Ficheiro eliminado.');
  } else {
    q.run('UPDATE media SET alt=? WHERE id=?', req.body.alt || '', m.id);
    flash(req, 'ok', 'Descrição guardada.');
  }
  res.redirect('/admin/ficheiros');
});

// Importa para o servidor as imagens que ainda estão alojadas no site antigo (CEODigital)
router.post('/importar-imagens', managerOnly, async (req, res) => {
  const targets = [['slides', 'image'], ['benefits', 'icon'], ['logos', 'image'], ['members', 'photo'], ['posts', 'cover'], ['pages', 'cover']];
  const cache = new Map(); let ok = 0; let fail = 0;
  async function localize(url) {
    if (!url || !/^https?:\/\//.test(url)) return url;
    if (cache.has(url)) return cache.get(url);
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(r.status);
      const buf = Buffer.from(await r.arrayBuffer());
      const ext = (path.extname(new URL(url).pathname) || '.bin').toLowerCase();
      const name = `${Date.now()}-${Math.random().toString(16).slice(2, 8)}-importado${ext}`;
      fs.writeFileSync(path.join(UPLOAD_DIR, name), buf);
      q.run('INSERT INTO media(filename,original,mime,size) VALUES(?,?,?,?)', name, path.basename(new URL(url).pathname), r.headers.get('content-type') || '', buf.length);
      ok++; cache.set(url, '/uploads/' + name); return '/uploads/' + name;
    } catch { fail++; cache.set(url, url); return url; }
  }
  for (const [t, col] of targets) {
    for (const row of q.all(`SELECT id, ${col} v FROM ${t} WHERE ${col} LIKE 'http%'`)) q.run(`UPDATE ${t} SET ${col}=? WHERE id=?`, await localize(row.v), row.id);
  }
  for (const row of q.all('SELECT id, attachments FROM posts')) {
    const list = H.parseJSON(row.attachments, []);
    for (const it of list) if (it.url && /ceodigital|iclient\.app/.test(it.url)) it.url = await localize(it.url);
    q.run('UPDATE posts SET attachments=? WHERE id=?', JSON.stringify(list), row.id);
  }
  for (const [key, v] of Object.entries(getSettings())) {
    if (/^https?:\/\//.test(v || '') && /\.(jpe?g|png|gif|webp|svg)$/i.test(new URL(v).pathname)) setSetting(key, await localize(v));
  }
  H.log(req, 'importou', 'imagens', null, `${ok} importadas, ${fail} falharam`);
  flash(req, fail ? 'erro' : 'ok', `${ok} ficheiro(s) copiados para o servidor${fail ? `, ${fail} falharam` : ''}.`);
  res.redirect('/admin');
});

// ---------- Conta e atividade ----------
router.get('/conta', (req, res) => res.render('admin/account', { error: null }));
router.post('/conta', (req, res) => {
  const u = q.get('SELECT * FROM users WHERE id=?', req.user.id);
  const { current, password, password2, name } = req.body;
  if (name) q.run('UPDATE users SET name=? WHERE id=?', name.trim(), u.id);
  if (password) {
    if (!bcrypt.compareSync(current || '', u.password_hash)) return res.render('admin/account', { error: 'A palavra-passe atual está errada.' });
    if (password.length < 8 || password !== password2) return res.render('admin/account', { error: 'A nova palavra-passe deve ter 8+ caracteres e ser igual nos dois campos.' });
    q.run('UPDATE users SET password_hash=? WHERE id=?', bcrypt.hashSync(password, 10), u.id);
  }
  flash(req, 'ok', 'Conta atualizada.');
  res.redirect('/admin/conta');
});
router.get('/atividade', managerOnly, (req, res) => res.render('admin/activity', { rows: q.all('SELECT * FROM activity ORDER BY id DESC LIMIT 300') }));

// ---------- Cópia de segurança ----------
router.get('/copia-seguranca', managerOnly, (req, res) => {
  const dump = {};
  for (const t of ['settings', 'pages', 'categories', 'posts', 'slides', 'benefits', 'logos', 'organs', 'members', 'menu_items', 'forms', 'submissions', 'media']) dump[t] = q.all(`SELECT * FROM ${t}`);
  res.set('Content-Disposition', `attachment; filename="aprocavip-backup-${new Date().toISOString().slice(0, 10)}.json"`);
  res.json(dump);
});

// ---------- Recursos genéricos (CRUD) ----------
function loadRes(req, res, next) {
  const r = resources[req.params.res];
  if (!r) return next('route');
  if (r.adminOnly && req.user.role !== 'admin') return adminOnly(req, res, next);
  req.r = r; req.rKey = req.params.res; res.locals.r = r; res.locals.rKey = req.params.res;
  next();
}

router.get('/:res', loadRes, (req, res) => {
  const r = req.r; const where = []; const p = [];
  for (const f of r.filters || []) if (req.query[f.name]) { where.push(`${f.name}=?`); p.push(req.query[f.name]); }
  if (req.query.q && r.search) { where.push('(' + r.search.map((c) => `${c} LIKE ?`).join(' OR ') + ')'); r.search.forEach(() => p.push(`%${req.query.q}%`)); }
  const order = r.order || (r.sortable ? 'position, id' : 'id DESC');
  const rows = q.all(`SELECT * FROM ${r.table} ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY ${order}`, ...p);
  const lookups = {};
  for (const c of r.columns) if (c.type === 'lookup') { lookups[c.name] = {}; for (const x of q.all(`SELECT id, name FROM ${c.lookup}`)) lookups[c.name][x.id] = x.name; }
  for (const c of r.columns) if (c.type === 'count') rows.forEach((row) => { row['_count_' + c.name] = q.get(c.count, row.id).n; });
  const filters = (r.filters || []).map((f) => ({ ...f, opts: f.options() }));
  res.render('admin/list', { rows, lookups, filters, query: req.query });
});

router.post('/:res/ordenar', loadRes, (req, res) => {
  const ids = String(req.body.ids || '').split(',').map(Number).filter(Boolean);
  ids.forEach((id, i) => q.run(`UPDATE ${req.r.table} SET position=? WHERE id=?`, i, id));
  res.json({ ok: true });
});

function formFields(r) {
  return r.fields.map((f) => ({ ...f, opts: f.options ? f.options() : null }));
}
function linkTargets() {
  return [
    { label: 'Página inicial', url: '/' }, { label: 'Contactos', url: '/contactos' }, { label: 'Órgãos Sociais', url: '/orgaos-sociais' }, { label: 'Notícias (todas)', url: '/noticias' },
    ...q.all('SELECT title, slug FROM pages ORDER BY title').map((x) => ({ label: 'Página: ' + x.title, url: '/' + x.slug })),
    ...q.all('SELECT name, slug FROM categories ORDER BY position').map((x) => ({ label: 'Categoria: ' + x.name, url: '/noticias/categoria/' + x.slug })),
    ...q.all('SELECT name, slug FROM forms ORDER BY position').map((x) => ({ label: 'Formulário: ' + x.name, url: '/formulario/' + x.slug })),
    ...q.all('SELECT title, slug FROM posts ORDER BY published_at DESC LIMIT 50').map((x) => ({ label: 'Artigo: ' + x.title, url: '/noticias/' + x.slug })),
  ];
}

router.get('/:res/novo', loadRes, (req, res) => {
  const row = {};
  for (const f of req.r.fields) if (f.default !== undefined) row[f.name] = typeof f.default === 'function' ? f.default() : f.default;
  for (const f of req.r.filters || []) if (req.query[f.name]) row[f.name] = req.query[f.name];
  res.render('admin/edit', { row, fields: formFields(req.r), isNew: true, links: linkTargets(), error: null });
});
router.get('/:res/:id', loadRes, (req, res, next) => {
  const row = q.get(`SELECT * FROM ${req.r.table} WHERE id=?`, Number(req.params.id));
  if (!row) return next();
  res.render('admin/edit', { row, fields: formFields(req.r), isNew: false, links: linkTargets(), error: null });
});

function readBody(req, r, existing) {
  const data = {}; const b = req.body;
  for (const f of r.fields) {
    const file = (req.files || []).find((x) => x.fieldname === f.name + '__file');
    switch (f.type) {
      case 'checkbox': data[f.name] = b[f.name] ? 1 : 0; break;
      case 'richtext': data[f.name] = H.cleanHtml(b[f.name]); break;
      case 'image': case 'file': data[f.name] = file ? H.registerMedia(file) : (b[f.name] || '').trim(); break;
      case 'select': data[f.name] = b[f.name] === '' || b[f.name] == null ? null : (/^\d+$/.test(b[f.name]) && f.name.endsWith('_id') ? Number(b[f.name]) : b[f.name]); break;
      case 'attachments': {
        const labels = [].concat(b[f.name + '_label'] || []); const urls = [].concat(b[f.name + '_url'] || []);
        const files = (req.files || []).filter((x) => x.fieldname === f.name + '_upload');
        const list = labels.map((l, i) => ({ label: String(l).trim(), url: String(urls[i] || '').trim() })).filter((x) => x.url);
        for (const fl of files) { const url = H.registerMedia(fl); list.push({ label: fl.originalname.replace(/\.[^.]+$/, ''), url }); }
        data[f.name] = JSON.stringify(list); break;
      }
      case 'formfields': {
        const list = H.parseJSON(b[f.name], []).filter((x) => x.label).map((x) => ({
          name: x.name ? H.slugify(x.name).replace(/-/g, '_') : H.slugify(x.label).replace(/-/g, '_').slice(0, 30),
          label: String(x.label), type: x.type || 'text', required: !!x.required, help: x.help || '',
          options: Array.isArray(x.options) ? x.options.filter(Boolean) : String(x.options || '').split('\n').map((s) => s.trim()).filter(Boolean),
        }));
        data[f.name] = JSON.stringify(list); break;
      }
      case 'password': if (b.password) data.password_hash = bcrypt.hashSync(b.password, 10); break;
      case 'slug': break;
      default: data[f.name] = b[f.name] == null ? null : String(b[f.name]).trim();
    }
  }
  if (r.fields.some((f) => f.type === 'slug')) data.slug = H.uniqueSlug(r.table, b.slug || b[r.slugFrom] || 'item', existing && existing.id);
  return data;
}

router.post('/:res/:id', loadRes, H.upload.any(), H.csrfAfterUpload, (req, res, next) => {
  const r = req.r; const isNew = req.params.id === 'novo';
  const existing = isNew ? null : q.get(`SELECT * FROM ${r.table} WHERE id=?`, Number(req.params.id));
  if (!isNew && !existing) return next();

  if (req.body._action === 'delete') {
    if (r.table === 'users' && existing.id === req.user.id) { flash(req, 'erro', 'Não pode eliminar a sua própria conta.'); return res.redirect(`/admin/${req.rKey}/${existing.id}`); }
    q.run(`DELETE FROM ${r.table} WHERE id=?`, existing.id);
    H.log(req, 'eliminou', r.singular, existing.id, existing.title || existing.name || existing.label);
    flash(req, 'ok', `${cap(r.singular)} eliminado(a).`);
    return res.redirect(`/admin/${req.rKey}`);
  }
  if (req.body._action === 'duplicate' && existing) {
    const copy = { ...existing }; delete copy.id;
    if ('title' in copy) copy.title += ' (cópia)'; else if ('name' in copy) copy.name += ' (cópia)';
    if ('slug' in copy) copy.slug = H.uniqueSlug(r.table, copy.slug);
    if ('published' in copy) copy.published = 0;
    if ('email' in copy) return res.redirect(`/admin/${req.rKey}/${existing.id}`);
    const cols = Object.keys(copy);
    const id = q.run(`INSERT INTO ${r.table}(${cols.join(',')}) VALUES(${cols.map(() => '?').join(',')})`, ...cols.map((c) => copy[c])).lastInsertRowid;
    flash(req, 'ok', 'Cópia criada (não publicada).');
    return res.redirect(`/admin/${req.rKey}/${id}`);
  }

  const data = readBody(req, r, existing);
  const missing = r.fields.filter((f) => f.required && f.type !== 'password' && !data[f.name]);
  if (r.table === 'users') {
    if (req.body.password && req.body.password.length < 8) missing.push({ label: 'Palavra-passe (mínimo 8 caracteres)' });
    if (isNew && !req.body.password) missing.push({ label: 'Palavra-passe' });
    if (data.email) data.email = data.email.toLowerCase();
    const dup = q.get('SELECT id FROM users WHERE email=? AND id IS NOT ?', data.email, existing ? existing.id : null);
    if (dup) missing.push({ label: 'Email (já existe outro utilizador com este email)' });
    if (existing && existing.id === req.user.id) { data.role = existing.role; data.active = 1; }
  }
  if (missing.length) {
    return res.status(422).render('admin/edit', { row: { ...existing, ...data, ...req.body }, fields: formFields(r), isNew, links: linkTargets(), error: 'Preencha: ' + missing.map((f) => f.label).join(', ') });
  }
  const cols = Object.keys(data);
  if (['posts', 'pages'].includes(r.table)) data.updated_at = new Date().toISOString().replace('T', ' ').slice(0, 19), cols.push('updated_at');
  let id;
  if (isNew) {
    if (r.sortable) { data.position = (q.get(`SELECT MAX(position) m FROM ${r.table}`).m ?? -1) + 1; cols.push('position'); }
    id = q.run(`INSERT INTO ${r.table}(${cols.join(',')}) VALUES(${cols.map(() => '?').join(',')})`, ...cols.map((c) => data[c])).lastInsertRowid;
  } else {
    id = existing.id;
    q.run(`UPDATE ${r.table} SET ${cols.map((c) => `${c}=?`).join(',')} WHERE id=?`, ...cols.map((c) => data[c]), id);
  }
  H.log(req, isNew ? 'criou' : 'alterou', r.singular, Number(id), data.title || data.name || data.label);
  flash(req, 'ok', 'Alterações guardadas.');
  res.redirect(req.body._action === 'save_close' ? `/admin/${req.rKey}` : `/admin/${req.rKey}/${id}`);
});

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

module.exports = router;
