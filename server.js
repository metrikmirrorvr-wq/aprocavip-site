process.removeAllListeners('warning'); // esconde o aviso "SQLite is experimental" do Node
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const cookieSession = require('cookie-session');
const { UPLOAD_DIR, getSettings, setSetting } = require('./src/db');
const { seed, migrate } = require('./src/seed');
const H = require('./src/helpers');

if (seed()) console.log('Base de dados criada com o conteúdo inicial.');
migrate();

// Chave das sessões: SESSION_SECRET ou uma chave aleatória guardada na base de dados
let secret = process.env.SESSION_SECRET || getSettings()._session_secret;
if (!secret) { secret = crypto.randomBytes(32).toString('hex'); setSetting('_session_secret', secret); }

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use((req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'SAMEORIGIN' });
  next();
});
app.use('/static', express.static(path.join(__dirname, 'public'), { maxAge: '7d' }));
app.use('/vendor/quill', express.static(path.join(__dirname, 'node_modules/quill/dist'), { maxAge: '30d' }));
app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '30d' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));
app.use(express.json({ limit: '2mb' }));
app.use(cookieSession({ name: 'apv', keys: [secret], maxAge: 1000 * 60 * 60 * 12, sameSite: 'lax', httpOnly: true, secure: process.env.NODE_ENV === 'production' }));

app.locals.H = H;
app.use('/admin', H.csrf, require('./src/routes/admin'));
app.use('/', require('./src/routes/public'));

app.use((req, res) => res.status(404).render('public/404', { meta: { title: 'Página não encontrada' } }));
app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  console.error(err);
  res.status(500).send('Ocorreu um erro. Tente novamente.');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`APROCAVIP a correr em http://localhost:${PORT}`));
