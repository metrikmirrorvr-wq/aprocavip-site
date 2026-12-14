// Base de dados SQLite (módulo nativo do Node 22+, sem dependências a compilar)
const path = require('path');
const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const db = new DatabaseSync(path.join(DATA_DIR, 'site.db'));
db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

db.exec(`
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'editor',
  active INTEGER NOT NULL DEFAULT 1, last_login TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS pages (
  id INTEGER PRIMARY KEY, title TEXT NOT NULL, slug TEXT UNIQUE NOT NULL, kicker TEXT,
  excerpt TEXT, content TEXT, cover TEXT, attachments TEXT, published INTEGER DEFAULT 1,
  seo_title TEXT, seo_description TEXT, updated_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, slug TEXT UNIQUE NOT NULL, description TEXT,
  position INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS posts (
  id INTEGER PRIMARY KEY, title TEXT NOT NULL, slug TEXT UNIQUE NOT NULL,
  category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  excerpt TEXT, content TEXT, cover TEXT, attachments TEXT, author TEXT,
  published_at TEXT, published INTEGER DEFAULT 1, featured INTEGER DEFAULT 0,
  form_id INTEGER, seo_title TEXT, seo_description TEXT, updated_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS slides (
  id INTEGER PRIMARY KEY, title TEXT, text TEXT, image TEXT, button_label TEXT, button_url TEXT,
  active INTEGER DEFAULT 1, position INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS benefits (
  id INTEGER PRIMARY KEY, title TEXT NOT NULL, subtitle TEXT, text TEXT, icon TEXT,
  active INTEGER DEFAULT 1, position INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS logos (
  id INTEGER PRIMARY KEY, name TEXT, image TEXT NOT NULL, url TEXT, grp TEXT DEFAULT 'associados',
  active INTEGER DEFAULT 1, position INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS organs (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, description TEXT, position INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS members (
  id INTEGER PRIMARY KEY, organ_id INTEGER REFERENCES organs(id) ON DELETE CASCADE,
  name TEXT NOT NULL, role TEXT, photo TEXT, bio TEXT, active INTEGER DEFAULT 1, position INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS menu_items (
  id INTEGER PRIMARY KEY, label TEXT NOT NULL, url TEXT NOT NULL, parent_id INTEGER,
  location TEXT DEFAULT 'principal', new_tab INTEGER DEFAULT 0, active INTEGER DEFAULT 1, position INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS forms (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, slug TEXT UNIQUE NOT NULL, intro TEXT,
  fields TEXT NOT NULL DEFAULT '[]', success_message TEXT, submit_label TEXT,
  notify_email TEXT, active INTEGER DEFAULT 1, position INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS submissions (
  id INTEGER PRIMARY KEY, form_id INTEGER REFERENCES forms(id) ON DELETE CASCADE,
  data TEXT NOT NULL, status TEXT DEFAULT 'novo', notes TEXT, ip TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS media (
  id INTEGER PRIMARY KEY, filename TEXT NOT NULL, original TEXT, mime TEXT, size INTEGER,
  alt TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS activity (
  id INTEGER PRIMARY KEY, user TEXT, action TEXT, entity TEXT, entity_id INTEGER, label TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP);
`);

// Migrações de colunas
const cols = (t) => db.prepare(`PRAGMA table_info(${t})`).all().map((c) => c.name);
if (!cols('slides').includes('place')) db.exec("ALTER TABLE slides ADD COLUMN place TEXT DEFAULT 'galeria'");

const q = {
  all: (sql, ...p) => db.prepare(sql).all(...p),
  get: (sql, ...p) => db.prepare(sql).get(...p),
  run: (sql, ...p) => db.prepare(sql).run(...p),
};

function getSettings() {
  const out = {};
  for (const r of q.all('SELECT key, value FROM settings')) out[r.key] = r.value;
  return out;
}
function setSetting(key, value) {
  q.run('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value', key, value ?? '');
}

module.exports = { db, q, getSettings, setSetting, DATA_DIR, UPLOAD_DIR };
