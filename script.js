// AmPrem Engine Connector
const API_BASE = 'https://am.neonode.my.id';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Live Stats Loader
  const totalEl = document.getElementById('stTotal');
  const todayEl = document.getElementById('stToday');

  const fetchStats = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/stats`);
      const data = await res.json();
      if (totalEl) totalEl.textContent = Number(data.total || 0).toLocaleString('id-ID');
      if (todayEl) todayEl.textContent = Number(data.today || 0).toLocaleString('id-ID');
    } catch {
      if (totalEl && totalEl.textContent === '-') totalEl.textContent = '2,900+';
      if (todayEl && todayEl.textContent === '-') todayEl.textContent = '25+';
    }
  };
  fetchStats();

  // 2. Toast Notice
  let toastEl = null;
  const showToast = (message) => {
    if (toastEl) toastEl.remove();
    toastEl = document.createElement('div');
    toastEl.className = 'toast-notice';
    toastEl.textContent = message;
    document.body.appendChild(toastEl);
    setTimeout(() => toastEl.classList.add('show'), 10);
    setTimeout(() => {
      if (toastEl) {
        toastEl.classList.remove('show');
        setTimeout(() => toastEl && toastEl.remove(), 300);
      }
    }, 3000);
  };

  // 3. Activation Flow Elements
  const emailInput = document.getElementById('emailInput');
  const sendBtn = document.getElementById('sendBtn');
  const stepEmail = document.getElementById('stepEmail');
  const stepLink = document.getElementById('stepLink');
  const stepDone = document.getElementById('stepDone');
  const magicInput = document.getElementById('magicLinkInput');
  const verifyBtn = document.getElementById('verifyBtn');
  const backToEmail = document.getElementById('backToEmail');
  const anotherBtn = document.getElementById('anotherBtn');
  const copyTokenBtn = document.getElementById('copyTokenBtn');

  const msgEmail = document.getElementById('msgEmail');
  const msgLink = document.getElementById('msgLink');

  const track1 = document.getElementById('track1');
  const track2 = document.getElementById('track2');
  const track3 = document.getElementById('track3');
  const targetEmailSpan = document.getElementById('targetEmailSpan');

  let currentEmail = localStorage.getItem('amprem_email') || '';
  if (emailInput && currentEmail) {
    emailInput.value = currentEmail;
  }

  const setStep = (step) => {
    if (stepEmail) stepEmail.style.display = step === 1 ? 'block' : 'none';
    if (stepLink) stepLink.style.display = step === 2 ? 'block' : 'none';
    if (stepDone) stepDone.style.display = step === 3 ? 'block' : 'none';

    if (track1 && track2 && track3) {
      track1.className = 'tracker-item ' + (step === 1 ? 'active' : 'done');
      track1.innerHTML = step > 1 ? '<i class="fa-solid fa-circle-check"></i> 01. Input Email' : '<i class="fa-solid fa-circle-dot"></i> 01. Input Email';

      track2.className = 'tracker-item ' + (step === 2 ? 'active' : (step > 2 ? 'done' : ''));
      track2.innerHTML = step > 2 ? '<i class="fa-solid fa-circle-check"></i> 02. Tempel Link' : (step === 2 ? '<i class="fa-solid fa-circle-dot"></i> 02. Tempel Link' : '<i class="fa-regular fa-circle"></i> 02. Tempel Link');

      track3.className = 'tracker-item ' + (step === 3 ? 'active done' : '');
      track3.innerHTML = step === 3 ? '<i class="fa-solid fa-circle-check"></i> 03. Selesai' : '<i class="fa-regular fa-circle"></i> 03. Selesai';
    }
  };

  const setNotice = (el, text, isOk) => {
    if (!el) return;
    el.textContent = text;
    el.className = 'msg-box ' + (isOk ? 'ok' : 'err');
    el.style.display = 'flex';
  };

  // Step 1: Send Link
  if (sendBtn && emailInput) {
    sendBtn.addEventListener('click', async () => {
      const email = emailInput.value.trim();
      if (!email || !email.includes('@')) {
        setNotice(msgEmail, 'Harap masukkan alamat email yang valid.', false);
        return;
      }

      currentEmail = email;
      localStorage.setItem('amprem_email', currentEmail);
      if (targetEmailSpan) targetEmailSpan.textContent = currentEmail;

      const origText = sendBtn.innerHTML;
      sendBtn.disabled = true;
      sendBtn.textContent = 'Mengirim tautan...';
      if (msgEmail) msgEmail.style.display = 'none';

      try {
        const resp = await fetch(`${API_BASE}/api/send-link`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email })
        });
        const data = await resp.json();

        if (data.success) {
          showToast('Tautan berhasil dikirim ke email');
          setStep(2);
          if (magicInput) {
            magicInput.value = '';
            magicInput.focus();
          }
        } else {
          setNotice(msgEmail, data.message || 'Gagal mengirim tautan.', false);
        }
      } catch (err) {
        setNotice(msgEmail, 'Koneksi ke server terputus. Silakan coba lagi.', false);
      } finally {
        sendBtn.disabled = false;
        sendBtn.innerHTML = origText;
      }
    });
  }

  // Step 2: Back Button
  if (backToEmail) {
    backToEmail.addEventListener('click', () => {
      setStep(1);
      if (msgLink) msgLink.style.display = 'none';
    });
  }

  // Step 2: Verify Link
  if (verifyBtn && magicInput) {
    verifyBtn.addEventListener('click', async () => {
      const link = magicInput.value.trim();
      if (!link) {
        setNotice(msgLink, 'Tautan verifikasi tidak boleh kosong.', false);
        return;
      }

      const origText = verifyBtn.innerHTML;
      verifyBtn.disabled = true;
      verifyBtn.textContent = 'Memverifikasi akun...';
      if (msgLink) msgLink.style.display = 'none';

      try {
        const resp = await fetch(`${API_BASE}/api/verify-link`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: currentEmail,
            magicLink: link
          })
        });
        const res = await resp.json();

        if (res.success && res.data) {
          const d = res.data;
          const rEmail = document.getElementById('resEmail');
          const rUid = document.getElementById('resUid');
          const rOrder = document.getElementById('resOrder');
          const rToken = document.getElementById('resToken');

          if (rEmail) rEmail.textContent = d.email || currentEmail;
          if (rUid) rUid.textContent = d.uid || '-';
          if (rOrder) rOrder.textContent = d.orderId || 'Aktif';
          if (rToken) rToken.textContent = d.idToken || '-';

          window.__idToken = d.idToken || '';

          showToast('Akun berhasil diaktifkan');
          setStep(3);
          fetchStats();
        } else {
          setNotice(msgLink, res.message || 'Tautan tidak valid atau sudah kedaluwarsa.', false);
        }
      } catch {
        setNotice(msgLink, 'Terjadi gangguan saat memverifikasi tautan.', false);
      } finally {
        verifyBtn.disabled = false;
        verifyBtn.innerHTML = origText;
      }
    });
  }

  // Copy ID Token
  if (copyTokenBtn) {
    copyTokenBtn.addEventListener('click', () => {
      if (window.__idToken) {
        navigator.clipboard.writeText(window.__idToken);
        copyTokenBtn.textContent = 'Tersalin!';
        setTimeout(() => {
          copyTokenBtn.textContent = 'Salin Token';
        }, 2000);
      }
    });
  }

  // Another Activation
  if (anotherBtn) {
    anotherBtn.addEventListener('click', () => {
      if (magicInput) magicInput.value = '';
      setStep(1);
    });
  }

  // Year in Footer
  const yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();
});
