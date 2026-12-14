// Notificações por email (opcional). Configure SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS e SMTP_FROM.
const nodemailer = require('nodemailer');
const { esc } = require('./helpers');

let transport = null;
if (process.env.SMTP_HOST) {
  transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
}

async function notifySubmission(form, data, to, baseUrl) {
  if (!transport || !to) return false;
  const rows = JSON.parse(form.fields).map((f) => {
    const v = data[f.name];
    const shown = v && typeof v === 'object' ? (v.original || 'ficheiro') : (Array.isArray(v) ? v.join(', ') : v);
    return `<tr><td style="padding:4px 12px 4px 0;color:#666">${esc(f.label)}</td><td style="padding:4px 0">${esc(shown || '—')}</td></tr>`;
  }).join('');
  try {
    await transport.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER, to,
      replyTo: data.email || undefined,
      subject: `[Site] Novo pedido: ${form.name}`,
      html: `<p>Recebeu um novo pedido através do formulário <strong>${esc(form.name)}</strong>.</p><table>${rows}</table><p><a href="${baseUrl}/admin/pedidos">Ver no backoffice</a></p>`,
    });
    return true;
  } catch (e) { console.error('Erro ao enviar email:', e.message); return false; }
}

module.exports = { notifySubmission, mailEnabled: () => !!transport };
