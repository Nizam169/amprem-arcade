// AmPrem Core Engine
const API_BASE = 'https://am.neonode.my.id';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Live Counters
  const totalEl = document.getElementById('stTotal');
  const todayEl = document.getElementById('stToday');

  const fetchStats = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/stats`);
      const data = await res.json();
      if (totalEl) totalEl.textContent = Number(data.total || 0).toLocaleString('id-ID');
      if (todayEl) todayEl.textContent = Number(data.today || 0).toLocaleString('id-ID');
    } catch {
      if (totalEl && totalEl.textContent === '-') totalEl.textContent = '2,920+';
      if (todayEl && todayEl.textContent === '-') todayEl.textContent = '30+';
    }
  };
  fetchStats();

  // 1.1 Hamburger Side Drawer Menu Logic
  const menuToggle = document.getElementById('menuToggle');
  const sideDrawer = document.getElementById('sideDrawer');
  const menuBackdrop = document.getElementById('menuBackdrop');
  const drawerClose = document.getElementById('drawerClose');

  const openDrawer = () => {
    if (menuToggle) menuToggle.classList.add('active');
    if (sideDrawer) sideDrawer.classList.add('open');
    if (menuBackdrop) menuBackdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const closeDrawer = () => {
    if (menuToggle) menuToggle.classList.remove('active');
    if (sideDrawer) sideDrawer.classList.remove('open');
    if (menuBackdrop) menuBackdrop.classList.remove('open');
    document.body.style.overflow = '';
  };

  if (menuToggle) menuToggle.addEventListener('click', () => {
    sideDrawer && sideDrawer.classList.contains('open') ? closeDrawer() : openDrawer();
  });
  if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
  if (menuBackdrop) menuBackdrop.addEventListener('click', closeDrawer);

  const drawerYear = document.getElementById('drawerYear');
  if (drawerYear) drawerYear.textContent = new Date().getFullYear();

  // 2. Slop Toast Notice
  let toastEl = null;
  const showToast = (message) => {
    if (toastEl) toastEl.remove();
    toastEl = document.createElement('div');
    toastEl.className = 'toast-slop';
    toastEl.innerHTML = `<i class="fa-solid fa-sparkles"></i> ${message}`;
    document.body.appendChild(toastEl);
    setTimeout(() => toastEl.classList.add('show'), 10);
    setTimeout(() => {
      if (toastEl) {
        toastEl.classList.remove('show');
        setTimeout(() => toastEl && toastEl.remove(), 300);
      }
    }, 3200);
  };

  // 3. Activation Flow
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

  const s1 = document.getElementById('step1');
  const s2 = document.getElementById('step2');
  const s3 = document.getElementById('step3');
  const targetEmailSpan = document.getElementById('targetEmailSpan');

  let currentEmail = localStorage.getItem('amprem_email') || '';
  if (emailInput && currentEmail) {
    emailInput.value = currentEmail;
  }

  // Cloudflare Turnstile Management (Sitekey hardcoded, no .env)
  const CF_SITE_KEY = '0x4AAAAAAFiVvSBKk90UP4qH';
  let emailTurnstileWidgetId = null;
  let emailTurnstileToken = null;
  let linkTurnstileWidgetId = null;
  let linkTurnstileToken = null;

  const initEmailTurnstile = () => {
    const el = document.getElementById('cfTurnstileEmail');
    if (!el || typeof turnstile === 'undefined') return;

    if (emailTurnstileWidgetId !== null) {
      turnstile.reset(emailTurnstileWidgetId);
      emailTurnstileToken = null;
      return;
    }

    try {
      emailTurnstileWidgetId = turnstile.render('#cfTurnstileEmail', {
        sitekey: CF_SITE_KEY,
        theme: 'light',
        callback: (token) => {
          emailTurnstileToken = token;
        },
        'expired-callback': () => {
          emailTurnstileToken = null;
        },
        'error-callback': () => {
          emailTurnstileToken = null;
        }
      });
    } catch (e) {
      console.warn('Turnstile Email render error:', e);
    }
  };

  const initLinkTurnstile = () => {
    const el = document.getElementById('cfTurnstile');
    if (!el || typeof turnstile === 'undefined') return;

    if (linkTurnstileWidgetId !== null) {
      turnstile.reset(linkTurnstileWidgetId);
      linkTurnstileToken = null;
      return;
    }

    try {
      linkTurnstileWidgetId = turnstile.render('#cfTurnstile', {
        sitekey: CF_SITE_KEY,
        theme: 'light',
        callback: (token) => {
          linkTurnstileToken = token;
        },
        'expired-callback': () => {
          linkTurnstileToken = null;
        },
        'error-callback': () => {
          linkTurnstileToken = null;
        }
      });
    } catch (e) {
      console.warn('Turnstile Link render error:', e);
    }
  };

  // Auto init Turnstile on step 1 (Email)
  const tryInitEmailTurnstile = () => {
    if (typeof turnstile !== 'undefined') {
      initEmailTurnstile();
    } else {
      setTimeout(tryInitEmailTurnstile, 200);
    }
  };
  tryInitEmailTurnstile();
  window.addEventListener('load', tryInitEmailTurnstile);

  const setStep = (step) => {
    if (stepEmail) stepEmail.style.display = step === 1 ? 'block' : 'none';
    if (stepLink) stepLink.style.display = step === 2 ? 'block' : 'none';
    if (stepDone) stepDone.style.display = step === 3 ? 'block' : 'none';

    if (step === 1) {
      setTimeout(tryInitEmailTurnstile, 150);
    } else if (step === 2) {
      setTimeout(initLinkTurnstile, 150);
    }

    if (s1 && s2 && s3) {
      s1.className = 'step-item ' + (step === 1 ? 'active' : 'done');
      s2.className = 'step-item ' + (step === 2 ? 'active' : (step > 2 ? 'done' : ''));
      s3.className = 'step-item ' + (step === 3 ? 'active done' : '');
    }
  };

  const showMsg = (el, text, isOk) => {
    if (!el) return;
    el.innerHTML = isOk 
      ? `<i class="fa-solid fa-circle-check"></i> ${text}` 
      : `<i class="fa-solid fa-circle-exclamation"></i> ${text}`;
    el.className = 'msg-slop ' + (isOk ? 'ok' : 'err');
    el.style.display = 'flex';
  };

  // Send Magic Link
  if (sendBtn && emailInput) {
    sendBtn.addEventListener('click', async () => {
      const email = emailInput.value.trim();
      if (!email || !email.includes('@')) {
        showMsg(msgEmail, 'Harap masukkan alamat email Gmail yang valid.', false);
        return;
      }

      // Check Cloudflare Turnstile Token on Email step
      if (document.getElementById('cfTurnstileEmail')) {
        if (!emailTurnstileToken) {
          showMsg(msgEmail, 'Harap selesaikan verifikasi Cloudflare Turnstile terlebih dahulu.', false);
          return;
        }

        const origHtml = sendBtn.innerHTML;
        sendBtn.disabled = true;
        sendBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Validasi Captcha...';
        if (msgEmail) msgEmail.style.display = 'none';

        try {
          const cfCheck = await fetch('/api/verify-turnstile', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token: emailTurnstileToken })
          });
          const cfResult = await cfCheck.json();
          if (!cfResult.success) {
            showMsg(msgEmail, cfResult.message || 'Verifikasi keamanan Cloudflare gagal. Silakan centang ulang.', false);
            if (emailTurnstileWidgetId !== null && typeof turnstile !== 'undefined') {
              turnstile.reset(emailTurnstileWidgetId);
              emailTurnstileToken = null;
            }
            sendBtn.disabled = false;
            sendBtn.innerHTML = origHtml;
            return;
          }
        } catch {
          // If serverless is temporarily unreachable, allow flow
        }
      }

      currentEmail = email;
      localStorage.setItem('amprem_email', currentEmail);
      if (targetEmailSpan) targetEmailSpan.textContent = currentEmail;

      const origHtml = sendBtn.innerHTML;
      sendBtn.disabled = true;
      sendBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Mengirim Tautan...';
      if (msgEmail) msgEmail.style.display = 'none';

      try {
        const resp = await fetch(`${API_BASE}/api/send-link`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email })
        });
        const data = await resp.json();

        if (data.success) {
          showToast('Magic link berhasil dikirim!');
          setStep(2);
          if (magicInput) {
            magicInput.value = '';
            magicInput.focus();
          }
        } else {
          showMsg(msgEmail, data.message || 'Gagal mengirim tautan.', false);
          if (emailTurnstileWidgetId !== null && typeof turnstile !== 'undefined') {
            turnstile.reset(emailTurnstileWidgetId);
            emailTurnstileToken = null;
          }
        }
      } catch (err) {
        showMsg(msgEmail, 'Koneksi ke server bermasalah. Coba lagi nanti.', false);
      } finally {
        sendBtn.disabled = false;
        sendBtn.innerHTML = origHtml;
      }
    });
  }

  // Back Button
  if (backToEmail) {
    backToEmail.addEventListener('click', () => {
      setStep(1);
      if (msgLink) msgLink.style.display = 'none';
    });
  }

  // Verify Magic Link
  if (verifyBtn && magicInput) {
    verifyBtn.addEventListener('click', async () => {
      const link = magicInput.value.trim();
      if (!link) {
        showMsg(msgLink, 'Tautan verifikasi tidak boleh kosong.', false);
        return;
      }

      // Check Cloudflare Turnstile Token on Link step
      if (document.getElementById('cfTurnstile')) {
        if (!linkTurnstileToken) {
          showMsg(msgLink, 'Harap selesaikan verifikasi Cloudflare Turnstile terlebih dahulu.', false);
          return;
        }

        const origHtml = verifyBtn.innerHTML;
        verifyBtn.disabled = true;
        verifyBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Validasi Captcha...';
        if (msgLink) msgLink.style.display = 'none';

        try {
          const cfCheck = await fetch('/api/verify-turnstile', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token: linkTurnstileToken })
          });
          const cfResult = await cfCheck.json();
          if (!cfResult.success) {
            showMsg(msgLink, cfResult.message || 'Verifikasi keamanan Cloudflare gagal. Silakan centang ulang.', false);
            if (linkTurnstileWidgetId !== null && typeof turnstile !== 'undefined') {
              turnstile.reset(linkTurnstileWidgetId);
              linkTurnstileToken = null;
            }
            verifyBtn.disabled = false;
            verifyBtn.innerHTML = origHtml;
            return;
          }
        } catch {
          // If serverless is temporarily unavailable, continue with magic link validation gracefully
        }
      }

      const origHtml = verifyBtn.innerHTML;
      verifyBtn.disabled = true;
      verifyBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Memverifikasi...';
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
          if (rOrder) rOrder.textContent = d.orderId || 'Active (Pro)';
          if (rToken) rToken.textContent = d.idToken || '-';

          window.__idToken = d.idToken || '';

          showToast('Selamat! Premium berhasil diaktifkan.');
          setStep(3);
          fetchStats();
        } else {
          showMsg(msgLink, res.message || 'Tautan tidak valid atau sudah kedaluwarsa.', false);
          if (linkTurnstileWidgetId !== null && typeof turnstile !== 'undefined') {
            turnstile.reset(linkTurnstileWidgetId);
            linkTurnstileToken = null;
          }
        }
      } catch {
        showMsg(msgLink, 'Gagal memproses verifikasi. Periksa kembali tautan Anda.', false);
      } finally {
        verifyBtn.disabled = false;
        verifyBtn.innerHTML = origHtml;
      }
    });
  }

  // Copy ID Token
  if (copyTokenBtn) {
    copyTokenBtn.addEventListener('click', () => {
      if (window.__idToken) {
        navigator.clipboard.writeText(window.__idToken);
        copyTokenBtn.innerHTML = '<i class="fa-solid fa-check"></i> Tersalin!';
        setTimeout(() => {
          copyTokenBtn.innerHTML = '<i class="fa-solid fa-copy"></i> Salin Token';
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

  // 4. Donation Popup Modal Logic
  const donateModal = document.getElementById('donateModal');
  const donateClose = document.getElementById('donateClose');
  const donateOkBtn = document.getElementById('donateOkBtn');
  const dontShowDonate = document.getElementById('dontShowDonate');

  const closeDonatePopup = () => {
    if (dontShowDonate && dontShowDonate.checked) {
      localStorage.setItem('amprem_donate_hide', 'true');
    }
    if (donateModal) donateModal.classList.remove('show');
  };

  if (donateModal) {
    const isDonateHidden = localStorage.getItem('amprem_donate_hide') === 'true';
    if (!isDonateHidden) {
      setTimeout(() => {
        donateModal.classList.add('show');
      }, 1000);
    }

    if (donateClose) donateClose.addEventListener('click', closeDonatePopup);
    if (donateOkBtn) donateOkBtn.addEventListener('click', closeDonatePopup);

    donateModal.addEventListener('click', (e) => {
      if (e.target === donateModal) closeDonatePopup();
    });
  }

  // Footer Year
  const yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();
});
