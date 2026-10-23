import { authenticateLink, activatePremium, friendlyError } from './_lib/am.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  const { email, magicLink } = req.body || {};
  if (!email || !email.includes('@')) {
    return res.status(400).json({ success: false, message: 'Email tidak valid.' });
  }
  if (!magicLink || !magicLink.trim()) {
    return res.status(400).json({ success: false, message: 'Magic link wajib diisi.' });
  }

  try {
    const em = email.trim().toLowerCase();
    
    // 1. Authenticate magic link dengan Google Identity
    const v = await authenticateLink(em, magicLink.trim());
    if (!v.ok) {
      return res.status(400).json({
        success: false,
        message: friendlyError(v.why),
        code: v.why
      });
    }

    // 2. Aktivasi langganan Alight Motion Pro dengan orderId ZAM-*
    const premium = await activatePremium(v.idToken);

    const now = new Date();
    const until = new Date();
    until.setFullYear(until.getFullYear() + 1);

    return res.status(200).json({
      success: true,
      message: premium.ok ? 'Verifikasi berhasil, premium aktif.' : 'Login berhasil, aktivasi premium gagal.',
      data: {
        uid: v.uid,
        email: v.user?.email || em,
        status: premium.ok ? 'ACTIVE' : 'INACTIVE',
        membershipStatus: premium.ok ? 'PREMIUM_ACTIVE' : 'LOGIN_ONLY',
        orderId: premium.orderId,
        idToken: v.idToken,
        activatedAt: now.toISOString(),
        validUntil: until.toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })
      }
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Gagal memproses verifikasi aktivasi.'
    });
  }
}
