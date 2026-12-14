// Menu móvel
const toggle = document.querySelector('.nav-toggle');
const nav = document.getElementById('nav');
if (toggle && nav) {
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });
}

// Carrossel de imagens
document.querySelectorAll('[data-carousel]').forEach((c) => {
  const slides = [...c.querySelectorAll('.slide')];
  const dots = [...c.querySelectorAll('.carousel-dots button')];
  if (slides.length < 2) return;
  let i = 0; let timer;
  const go = (n) => {
    slides[i].classList.remove('is-active'); dots[i]?.classList.remove('is-active');
    i = (n + slides.length) % slides.length;
    slides[i].classList.add('is-active'); dots[i]?.classList.add('is-active');
  };
  const auto = () => { clearInterval(timer); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(() => go(i + 1), 6000); };
  if (!c.querySelector('.prev')) return auto();
  c.querySelector('.prev').onclick = () => { go(i - 1); auto(); };
  c.querySelector('.next').onclick = () => { go(i + 1); auto(); };
  dots.forEach((d, n) => { d.onclick = () => { go(n); auto(); }; });
  auto();
});

// Índice automático (Estatutos)
const tocSrc = document.querySelector('[data-toc]');
const tocList = document.getElementById('toc-list');
if (tocSrc && tocList) {
  tocSrc.querySelectorAll('h2').forEach((h, n) => {
    h.id = h.id || 'art-' + (n + 1);
    const li = document.createElement('li');
    li.innerHTML = `<a href="#${h.id}"></a>`;
    li.firstChild.textContent = h.textContent;
    tocList.appendChild(li);
  });
  if (!tocList.children.length) tocList.closest('details').remove();
}

// Partilha
document.querySelectorAll('[data-share]').forEach((a) => { a.href = a.dataset.share + encodeURIComponent(location.href); });

// Formulários: impedir duplo envio
document.querySelectorAll('form.form').forEach((f) => f.addEventListener('submit', () => {
  const b = f.querySelector('button[type=submit]'); if (b) { b.disabled = true; b.textContent = 'A enviar…'; }
}));

// Assistente
(() => {
  const panel = document.getElementById('assist');
  if (!panel) return;
  const openBtn = document.getElementById('assist-open'), log = document.getElementById('assist-log');
  const form = document.getElementById('assist-form'), input = document.getElementById('assist-q');
  const turns = []; let busy = false;
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const inline = (s) => esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => {
      const href = u.replace(/&amp;/g, '&');
      if (!/^(https?:\/\/|\/|#|mailto:|tel:)/.test(href)) return t;
      return `<a href="${esc(href)}"${/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`;
    });
  const md = (t) => t.trim().split(/\n{2,}/).map((b) => {
    const lines = b.split('\n');
    if (lines.every((l) => /^\s*([-*•]|\d+[.)])\s+/.test(l))) return '<ul>' + lines.map((l) => `<li>${inline(l.replace(/^\s*([-*•]|\d+[.)])\s+/, ''))}</li>`).join('') + '</ul>';
    return `<p>${lines.map((l) => inline(l.replace(/^#+\s*/, ''))).join('<br>')}</p>`;
  }).join('');
  const bubble = (who, html, cls = '') => { const d = document.createElement('div'); d.className = `amsg ${who} ${cls}`.trim(); d.innerHTML = html; log.append(d); log.scrollTop = log.scrollHeight; return d; };
  const open = () => { panel.hidden = false; openBtn.hidden = true; input.focus(); };
  const close = () => { panel.hidden = true; openBtn.hidden = false; openBtn.focus(); };
  openBtn.addEventListener('click', open);
  document.getElementById('assist-close').addEventListener('click', close);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) close(); });
  async function ask(q) {
    q = q.trim(); if (!q || busy) return;
    busy = true; input.value = ''; log.querySelector('.assist-sug')?.remove();
    bubble('user', esc(q)); turns.push({ role: 'user', content: q });
    const out = bubble('bot', 'A procurar…', 'thinking');
    let text;
    try {
      const r = await fetch('/api/assistente', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ mensagens: turns }) });
      const j = await r.json().catch(() => ({}));
      text = r.ok ? j.texto : (j.erro || (r.status === 429 ? 'Muitas perguntas seguidas. Espere um pouco e tente outra vez.' : 'Não foi possível responder agora. Tente novamente.'));
    } catch { text = 'Sem ligação. Tente novamente.'; }
    out.classList.remove('thinking'); out.innerHTML = md(text);
    turns.push({ role: 'assistant', content: text });
    log.scrollTop = log.scrollHeight; busy = false; input.focus();
  }
  form.addEventListener('submit', (e) => { e.preventDefault(); ask(input.value); });
  log.addEventListener('click', (e) => { const b = e.target.closest('[data-ask]'); if (b) ask(b.dataset.ask); });
})();
