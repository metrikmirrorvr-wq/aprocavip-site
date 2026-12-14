/* Backoffice APROCAVIP — comportamento das páginas de edição */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  async function uploadFiles(files) {
    const fd = new FormData();
    [...files].forEach((f) => fd.append('files', f));
    fd.append('_csrf', window.CSRF);
    const r = await fetch('/admin/ficheiros?_csrf=' + encodeURIComponent(window.CSRF), { method: 'POST', body: fd, headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error('upload');
    return (await r.json()).urls;
  }

  // Confirmações
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-confirm]');
    if (b && !confirm(b.dataset.confirm)) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  // Copiar endereço
  $$('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
    await navigator.clipboard.writeText(location.origin + b.dataset.copy);
    const t = b.textContent; b.textContent = 'Copiado!'; setTimeout(() => { b.textContent = t; }, 1500);
  }));

  // Aviso de alterações por guardar
  $$('form[data-dirty]').forEach((f) => {
    let dirty = false;
    f.addEventListener('input', () => { dirty = true; });
    f.addEventListener('change', () => { dirty = true; });
    f.addEventListener('submit', () => { dirty = false; });
    window.addEventListener('beforeunload', (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });
    f._markDirty = () => { dirty = true; };
  });

  // Biblioteca de ficheiros
  const lib = $('#library');
  let libPick = null;
  async function openLibrary(kind, onPick) {
    if (!lib) return;
    libPick = onPick;
    const grid = $('.library-grid', lib);
    const load = async (term = '') => {
      const rows = await (await fetch(`/admin/ficheiros?format=json&tipo=${kind}&q=${encodeURIComponent(term)}`)).json();
      grid.innerHTML = rows.length ? rows.map((m) => `<button type="button" data-url="${esc(m.url)}" data-name="${esc(m.original)}">${(m.mime || '').startsWith('image/') ? `<img src="${esc(m.url)}" alt="">` : `<span class="doc">${esc((m.filename.split('.').pop() || '').toUpperCase())}</span>`}<span>${esc(m.original)}</span></button>`).join('')
        : '<p class="muted">Sem ficheiros. Carregue-os primeiro na página Ficheiros ou com o botão Carregar.</p>';
    };
    $('[data-lib-search]', lib).oninput = (e) => load(e.target.value);
    await load();
    lib.showModal();
  }
  if (lib) {
    lib.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-url]');
      if (b && libPick) { libPick(b.dataset.url, b.dataset.name); lib.close(); }
      if (e.target.closest('[data-lib-close]') || e.target === lib) lib.close();
    });
  }

  // Campo de imagem
  $$('[data-imgpick]').forEach((box) => {
    const hidden = $('input[type=hidden]', box); const file = $('input[type=file]', box); const prev = $('.imgpick-prev', box);
    const show = (src) => { prev.innerHTML = src ? `<img src="${esc(src)}" alt="">` : '<span>Sem imagem</span>'; };
    file.addEventListener('change', () => { if (file.files[0]) { const r = new FileReader(); r.onload = () => show(r.result); r.readAsDataURL(file.files[0]); } });
    $('[data-clear]', box).addEventListener('click', () => { hidden.value = ''; file.value = ''; show(''); box.closest('form')?._markDirty?.(); });
    $('[data-library]', box).addEventListener('click', () => openLibrary('imagens', (url) => { hidden.value = url; file.value = ''; show(url); box.closest('form')?._markDirty?.(); }));
  });

  // Documentos anexos
  $$('[data-attach]').forEach((box) => {
    const name = box.dataset.attach; const rows = $('.attach-rows', box);
    const addRow = (label = '', url = '') => {
      const d = document.createElement('div'); d.className = 'attach-row';
      d.innerHTML = `<input name="${name}_label" placeholder="Nome do documento" value="${esc(label)}"><input name="${name}_url" placeholder="Endereço (https://…)" value="${esc(url)}"><button type="button" class="icon-btn" data-remove title="Remover">✕</button>`;
      rows.appendChild(d); return d;
    };
    box.addEventListener('click', (e) => {
      if (e.target.closest('[data-remove]')) e.target.closest('.attach-row').remove();
      if (e.target.closest('[data-add]')) $('input', addRow()).focus();
      if (e.target.closest('[data-library-doc]')) openLibrary('', (url, n) => addRow(n.replace(/\.[^.]+$/, ''), url));
    });
    const up = $('input[type=file]', box);
    up.addEventListener('change', () => { $('.attach-pending', box).textContent = up.files.length ? `${up.files.length} ficheiro(s) serão carregados ao guardar` : ''; });
  });

  // Editor de texto
  if (window.Quill) {
    $$('[data-rte]').forEach((box) => {
      const ta = $('textarea', box);
      const q = new Quill($('.rte-editor', box), {
        theme: 'snow',
        modules: {
          toolbar: {
            container: [[{ header: [2, 3, false] }], ['bold', 'italic', 'underline', 'link'], [{ list: 'ordered' }, { list: 'bullet' }], ['blockquote', { align: [] }], ['image', 'video'], ['clean']],
            handlers: {
              image() {
                const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
                inp.onchange = async () => {
                  try { const [url] = await uploadFiles(inp.files); const r = q.getSelection(true); q.insertEmbed(r.index, 'image', url, 'user'); } catch { alert('Não foi possível carregar a imagem.'); }
                };
                inp.click();
              },
            },
          },
        },
      });
      const form = box.closest('form');
      q.on('text-change', () => form?._markDirty?.());
      form.addEventListener('submit', () => { ta.value = q.getLength() <= 1 ? "" : q.getSemanticHTML().replace(/&nbsp;/g, " "); });
    });
  }

  // Construtor de campos de formulário
  const TYPES = { text: 'Texto curto', textarea: 'Texto longo', email: 'Email', tel: 'Telefone', url: 'Website', number: 'Número', date: 'Data', select: 'Lista de opções', radio: 'Escolha única', checkbox: 'Escolha múltipla', file: 'Ficheiro (anexo)' };
  $$('[data-ffb]').forEach((box) => {
    const ta = $('textarea', box); const list = $('.ffb-list', box);
    let fields = []; try { fields = JSON.parse(ta.value || '[]'); } catch { fields = []; }
    const sync = () => { ta.value = JSON.stringify(fields); box.closest('form')?._markDirty?.(); };
    const render = () => {
      list.innerHTML = '';
      fields.forEach((f, i) => {
        const el = document.createElement('div'); el.className = 'ffb-item';
        const hasOpts = ['select', 'radio', 'checkbox'].includes(f.type);
        el.innerHTML = `<div class="ffb-move"><button type="button" data-up title="Subir">▲</button><button type="button" data-down title="Descer">▼</button></div>
          <input data-k="label" value="${esc(f.label)}" placeholder="Pergunta / nome do campo">
          <select data-k="type">${Object.entries(TYPES).map(([k, l]) => `<option value="${k}" ${f.type === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
          <label class="ffb-req"><input type="checkbox" data-k="required" ${f.required ? 'checked' : ''}> Obrigatório</label>
          <button type="button" class="icon-btn" data-del title="Remover campo">✕</button>
          ${hasOpts ? `<textarea data-k="options" rows="3" placeholder="Uma opção por linha">${esc((f.options || []).join('\n'))}</textarea>` : ''}
          <input data-k="help" value="${esc(f.help || '')}" placeholder="Texto de ajuda (opcional)" style="grid-column:2/-1">`;
        el.addEventListener('input', (e) => {
          const k = e.target.dataset.k; if (!k) return;
          if (k === 'required') f.required = e.target.checked;
          else if (k === 'options') f.options = e.target.value.split('\n').map((s) => s.trim()).filter(Boolean);
          else f[k] = e.target.value;
          sync();
        });
        el.addEventListener('change', (e) => { if (e.target.dataset.k === 'type') { f.type = e.target.value; sync(); render(); } });
        el.addEventListener('click', (e) => {
          if (e.target.closest('[data-del]') && confirm('Remover este campo? Os pedidos antigos mantêm os dados.')) { fields.splice(i, 1); sync(); render(); }
          if (e.target.closest('[data-up]') && i > 0) { [fields[i - 1], fields[i]] = [fields[i], fields[i - 1]]; sync(); render(); }
          if (e.target.closest('[data-down]') && i < fields.length - 1) { [fields[i + 1], fields[i]] = [fields[i], fields[i + 1]]; sync(); render(); }
        });
        list.appendChild(el);
      });
    };
    $('[data-ffb-add]', box).addEventListener('click', () => { fields.push({ label: '', type: 'text', required: false }); sync(); render(); $('.ffb-item:last-child input[data-k=label]', list).focus(); });
    render();
  });

  // Ordenar arrastando
  $$('table[data-sortable]').forEach((t) => {
    const body = $('tbody', t); let drag = null;
    body.addEventListener('dragstart', (e) => { drag = e.target.closest('tr'); drag.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; });
    body.addEventListener('dragover', (e) => {
      e.preventDefault(); const over = e.target.closest('tr'); if (!over || over === drag) return;
      const r = over.getBoundingClientRect(); body.insertBefore(drag, e.clientY > r.top + r.height / 2 ? over.nextSibling : over);
    });
    body.addEventListener('dragend', async () => {
      drag.classList.remove('dragging'); drag = null;
      const ids = $$('tr', body).map((tr) => tr.dataset.id).join(',');
      await fetch(t.dataset.sortable, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'x-csrf-token': window.CSRF }, body: 'ids=' + ids });
    });
  });

  // Zona de arrastar ficheiros
  $$('[data-dropzone]').forEach((z) => {
    const inp = $('input[type=file]', z);
    ['dragenter', 'dragover'].forEach((ev) => z.addEventListener(ev, (e) => { e.preventDefault(); z.classList.add('over'); }));
    ['dragleave', 'drop'].forEach((ev) => z.addEventListener(ev, () => z.classList.remove('over')));
    z.addEventListener('drop', (e) => { e.preventDefault(); inp.files = e.dataTransfer.files; z.submit(); });
  });
})();
