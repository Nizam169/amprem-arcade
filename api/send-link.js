import { sendMagicLink } from './_lib/am.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  const { email, turnstileToken } = req.body || {};
  if (!email || !email.includes('@')) {
    return res.status(400).json({ success: false, message: 'Email tidak valid.' });
  }

  if (!turnstileToken) {
    return res.status(400).json({ success: false, message: 'Harap selesaikan verifikasi Cloudflare Turnstile terlebih dahulu.' });
  }

  // 1. Verifikasi Cloudflare Turnstile di Server
  const secretKey = '0x4AAAAAAFiVvUePSmoakxbQcyw1n23vJls';
  try {
    const formData = new URLSearchParams();
    formData.append('secret', secretKey);
    formData.append('response', turnstileToken);
    if (req.headers['x-forwarded-for']) {
      formData.append('remoteip', req.headers['x-forwarded-for'].split(',')[0].trim());
    }

    const cfResp = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: formData,
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });
    const cfData = await cfResp.json();
    if (!cfData.success) {
      return res.status(400).json({ success: false, message: 'Verifikasi Cloudflare gagal. Silakan centang ulang.' });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Gagal memvalidasi keamanan Cloudflare.' });
  }

  // 2. Kirim magic link langsung via engine internal (am-reverse)
  try {
    const em = email.trim().toLowerCase();
    const result = await sendMagicLink(em);
    if (result.ok) {
      return res.status(200).json({ success: true, message: 'Link berhasil dikirim ke email.' });
    } else {
      return res.status(400).json({ success: false, message: result.why || 'Gagal mengirim magic link.' });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan sistem saat mengirim link.' });
  }
}
