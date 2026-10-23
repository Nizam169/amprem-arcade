import crypto from 'crypto';

const CFG = {
  key: 'AIzaSyDtG1AU22ErnQD60AzBAcaknySiz9_CEq0',
  idt: 'https://www.googleapis.com/identitytoolkit/v3/relyingparty',
  vfy: 'https://us-central1-alight-creative.cloudfunctions.net/verifyPurchase'
};

const dip = () => `${crypto.randomInt(1, 255)}.${crypto.randomInt(0, 255)}.${crypto.randomInt(0, 255)}.${crypto.randomInt(1, 255)}`;

const sp = (headers) => ({
  ...headers,
  'x-forwarded-for': dip(),
  'x-real-ip': dip(),
  'client-ip': dip(),
  'x-client-ip': dip(),
  'x-originating-ip': dip(),
  'x-cluster-client-ip': dip()
});

const h1 = {
  'content-type': 'application/json',
  'x-android-package': 'com.alightcreative.motion',
  'x-android-cert': 'ECA6BF91B8715A6F810ED0BBFC65B6CD578F52A8',
  'user-agent': 'dalvik/2.1.0 (linux; u; android 15; 23127pn0cc build/bp1a.250505.005)'
};

const h2 = {
  'content-type': 'application/json; charset=utf-8',
  'user-agent': 'okhttp/3.12.1',
  'accept-encoding': 'gzip'
};

export function extractCode(raw) {
  if (!raw) return null;
  let s = String(raw).replace(/&amp;/g, '&');
  try { s = decodeURIComponent(s); } catch (_) {}
  try {
    const u = new URL(s);
    let c = u.searchParams.get('oobCode');
    if (!c) {
      const n = u.searchParams.get('link') || u.searchParams.get('q') || u.searchParams.get('url');
      if (n) {
        try { c = new URL(n).searchParams.get('oobCode'); } catch (_) {}
      }
    }
    if (c) return c.replace(/[^a-zA-Z0-9_-]/g, '');
  } catch (_) {}
  const m = s.match(/oobCode=([a-zA-Z0-9_-]+)/i);
  if (m) return m[1];
  const t = raw.trim();
  if (/^[a-zA-Z0-9_-]{10,}$/.test(t) && !t.includes('://')) return t;
  return null;
}

export function friendlyError(errStr) {
  if (!errStr || typeof errStr !== 'string') return 'Terjadi kesalahan sistem.';
  if (errStr.includes('INVALID_OOB_CODE')) return 'Kode magic link tidak valid atau sudah pernah digunakan.';
  if (errStr.includes('EXPIRED_OOB_CODE')) return 'Magic link telah kadaluarsa. Kirim ulang tautan baru.';
  if (errStr.includes('INVALID_EMAIL')) return 'Format email tidak valid.';
  if (errStr.includes('EMAIL_NOT_FOUND')) return 'Email tidak ditemukan. Kirim magic link terlebih dahulu.';
  if (errStr.includes('USER_DISABLED')) return 'Akun dinonaktifkan oleh admin.';
  if (errStr.includes('TOO_MANY_ATTEMPTS_TRY_LATER')) return 'Terlalu banyak percobaan. Coba lagi nanti.';
  return errStr.length > 300 ? errStr.slice(0, 300) : errStr;
}

export async function sendMagicLink(email) {
  const body = {
    requestType: 6,
    email: email,
    androidInstallApp: true,
    canHandleCodeInApp: true,
    continueUrl: 'https://alightcreative.com?ui_sid=0366624874&ui_sd=0',
    iosBundleId: 'com.alightcreative.motion',
    androidPackageName: 'com.alightcreative.motion',
    androidMinimumVersion: '585',
    clientType: 'CLIENT_TYPE_ANDROID'
  };

  const resp = await fetch(`${CFG.idt}/getOobConfirmationCode?key=${CFG.key}`, {
    method: 'POST',
    headers: sp(h1),
    body: JSON.stringify(body)
  });

  const data = await resp.json();
  if (!resp.ok) {
    const errMsg = data?.error?.message || JSON.stringify(data);
    return { ok: false, why: errMsg };
  }
  return { ok: true, data };
}

export async function authenticateLink(email, rawLink) {
  const c = extractCode(rawLink);
  if (!c) return { ok: false, why: 'Kode verifikasi / oobCode tidak ditemukan dalam link.' };

  const resp = await fetch(`${CFG.idt}/emailLinkSignin?key=${CFG.key}`, {
    method: 'POST',
    headers: sp(h1),
    body: JSON.stringify({
      email: email,
      oobCode: c,
      clientType: 'CLIENT_TYPE_ANDROID'
    })
  });

  const a = await resp.json();
  if (!resp.ok) {
    const errMsg = a?.error?.message || JSON.stringify(a);
    return { ok: false, why: errMsg };
  }

  let u = null;
  try {
    const accResp = await fetch(`${CFG.idt}/getAccountInfo?key=${CFG.key}`, {
      method: 'POST',
      headers: sp(h1),
      body: JSON.stringify({ idToken: a.idToken })
    });
    const accData = await accResp.json();
    u = accData?.users?.[0] || null;
  } catch (_) {}

  return {
    ok: true,
    email: email,
    idToken: a.idToken,
    refreshToken: a.refreshToken,
    uid: a.localId,
    isNewUser: !!a.isNewUser,
    user: u
  };
}

export async function activatePremium(idToken) {
  // Order ID format ZAM-[random hex]
  const orderId = 'ZAM-' + crypto.randomBytes(6).toString('hex').toUpperCase();

  const body = {
    data: {
      productId: 'am.full.sub.annual.19q4',
      token: 'mmgaobamlahbbeccfplmbkbb.AO-J1OzqG0or_GJJIx-ms8GrTm-jaglCRfhQSRPUZKpl2YspYS-oN7_94uv8RC5vQbvd_Ios2pPDStZ2n7F0hLE3FiOU7HS3R6Fquulv5xLXFECSv4ctElw',
      skuType: 'subs',
      orderId: orderId
    }
  };

  const headers = {
    ...h2,
    authorization: 'Bearer ' + idToken,
    'firebase-instance-id-token': 'cSDnCyp3T-uwp07z3tL86T:APA91bFkmvvsHw5nnqa1SBFci-99DRsKClLiETdRrVcJjS5yBx1v_FbCb1d8WhBuea_zmwnYBktyTIzcRhN4b6uNOUur9wPc0gKXmJDoZic0LhNq5V2s0xI'
  };

  const resp = await fetch(CFG.vfy, {
    method: 'POST',
    headers: sp(headers),
    body: JSON.stringify(body)
  });

  const rData = await resp.json();
  if (!resp.ok) {
    const errMsg = rData?.error?.message || JSON.stringify(rData);
    return { ok: false, orderId, why: errMsg };
  }
  return { ok: true, orderId, r: rData };
}
