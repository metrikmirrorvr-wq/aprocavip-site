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
