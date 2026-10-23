export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  const { token } = req.body || {};
  if (!token) {
    return res.status(400).json({ success: false, message: 'Turnstile token missing' });
  }

  const secretKey = process.env.CF_SECRET_KEY || '0x4AAAAAAFiVvUePSmoakxbQcyw1n23vJls';

  try {
    const formData = new URLSearchParams();
    formData.append('secret', secretKey);
    formData.append('response', token);
    if (req.headers['x-forwarded-for']) {
      formData.append('remoteip', req.headers['x-forwarded-for'].split(',')[0].trim());
    }

    const cfResp = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: formData,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });

    const cfData = await cfResp.json();
    if (cfData.success) {
      return res.status(200).json({ success: true });
    } else {
      return res.status(400).json({ 
        success: false, 
        message: 'Verifikasi Cloudflare gagal. Silakan centang captcha kembali.',
        errorCodes: cfData['error-codes']
      });
    }
  } catch (error) {
    return res.status(500).json({ 
      success: false, 
      message: 'Gagal menghubungi server verifikasi Cloudflare.' 
    });
  }
}
