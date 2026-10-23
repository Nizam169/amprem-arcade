export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  const { email, magicLink } = req.body || {};
  if (!email || !magicLink) {
    return res.status(400).json({ success: false, message: 'Email dan Magic Link wajib diisi' });
  }

  try {
    const targetUrl = 'https://am.neonode.my.id/api/verify-link';
    const upstream = await fetch(targetUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, magicLink })
    });
    const data = await upstream.json();
    return res.status(upstream.status).json(data);
  } catch (err) {
    return res.status(502).json({ success: false, message: 'Gagal terhubung ke engine verifikasi' });
  }
}
