// Заявки с сайта RAVEN → ваш Telegram-бот.
// Токен и ID чата хранятся в настройках Vercel (Environment Variables), а не в коде сайта.
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return res.status(500).json({ ok: false, error: 'not configured' });

  let b = req.body || {};
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  if (b._honey) return res.status(200).json({ ok: true }); // спам-бот

  const clip = (v, n) => String(v || '').trim().slice(0, n);
  const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const name = clip(b.name, 80), contact = clip(b.contact, 120);
  const services = clip(b.services, 200), message = clip(b.message, 2000);
  if (!name || !contact) return res.status(400).json({ ok: false });

  let contactLine = esc(contact);
  const tg = contact.match(/^(?:@|(?:https?:\/\/)?t\.me\/)([A-Za-z0-9_]{4,32})$/);
  if (tg) contactLine = `<a href="https://t.me/${tg[1]}">@${tg[1]}</a>`;

  const text =
    `🆕 <b>Заявка с сайта RAVEN</b>\n\n` +
    `👤 <b>Имя:</b> ${esc(name)}\n` +
    `📞 <b>Контакт:</b> ${contactLine}\n` +
    `🧩 <b>Что нужно:</b> ${esc(services || '—')}\n` +
    `💬 <b>Сообщение:</b> ${esc(message || '—')}`;

  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chat, text, parse_mode: 'HTML', disable_web_page_preview: true })
    });
    const j = await r.json().catch(() => ({}));
    if (!j.ok) return res.status(502).json({ ok: false });
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(502).json({ ok: false });
  }
};
