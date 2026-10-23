// AmPrem Arcade - Powered by am.neonode.my.id
const API_BASE = 'https://am.neonode.my.id';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Booting Loader
  const loader = document.getElementById('loader');
  const bar = document.getElementById('loaderProgress');
  const pct = document.getElementById('loaderPct');
  if (loader && bar && pct) {
    let p = 0;
    document.body.style.overflow = 'hidden';
    const iv = setInterval(() => {
      p += Math.random() * 25 + 5;
      if (p >= 100) {
        p = 100;
        clearInterval(iv);
        setTimeout(() => {
          loader.classList.add('hidden');
          document.body.style.overflow = '';
        }, 350);
      }
      bar.style.width = p + '%';
      pct.textContent = Math.floor(p) + '%';
    }, 90);
  }

  // 2. Mobile Menu
  const hb = document.getElementById('hamburger');
  const mm = document.getElementById('mobileMenu');
  const mmc = document.getElementById('mobileMenuClose');
  const mo = document.getElementById('menuOverlay');
  const openMenu = () => {
    if (!hb || !mm || !mo) return;
    hb.classList.add('active');
    mm.classList.add('open');
    mo.classList.add('open');
    document.body.style.overflow = 'hidden';
  };
  const closeMenu = () => {
    if (!hb || !mm || !mo) return;
    hb.classList.remove('active');
    mm.classList.remove('open');
    mo.classList.remove('open');
    document.body.style.overflow = '';
  };
  if (hb) hb.addEventListener('click', () => (mm.classList.contains('open') ? closeMenu() : openMenu()));
  if (mmc) mmc.addEventListener('click', closeMenu);
  if (mo) mo.addEventListener('click', closeMenu);
  document.querySelectorAll('.mobile-link').forEach((a) => a.addEventListener('click', closeMenu));

  // 3. Tutorial Modal
  const tut = document.getElementById('tutorialOverlay');
  const tc = document.getElementById('tutorialClose');
  const ts = document.getElementById('tutorialStart');
  const chk = document.getElementById('dontShowAgain');
  const helpBtn = document.getElementById('helpBtn');
  const heroHelp = document.getElementById('heroHelpBtn');
  const mobHelp = document.getElementById('mobileHelpBtn');
  const showTut = () => tut && tut.classList.add('show');
  const hideTut = () => {
    if (chk && chk.checked) localStorage.setItem('amprem_tutorial', 'hidden');
    if (tut) tut.classList.remove('show');
  };
  if (localStorage.getItem('amprem_tutorial') !== 'hidden') {
    setTimeout(showTut, 800);
  }
  if (tc) tc.addEventListener('click', hideTut);
  if (ts) ts.addEventListener('click', hideTut);
  if (tut) {
    tut.addEventListener('click', (e) => {
      if (e.target === tut) hideTut();
    });
  }
  [helpBtn, heroHelp, mobHelp].forEach((b) => {
    if (b) {
      b.addEventListener('click', () => {
        showTut();
        closeMenu();
      });
    }
  });

  // 4. Back To Top & Live Clock
  const btt = document.getElementById('backToTop');
  if (btt) {
    window.addEventListener('scroll', () => btt.classList.toggle('show', window.scrollY > 350));
    btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }
  const clock = document.getElementById('clock');
  if (clock) {
    const updateClock = () => {
      const d = new Date();
      clock.innerHTML = `<i class="fa-solid fa-stopwatch"></i> ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
    };
    updateClock();
    setInterval(updateClock, 1000);
  }

  // 5. Live Stats Fetching from am.neonode.my.id
  const totalEl = document.getElementById('stTotal');
  const todayEl = document.getElementById('stToday');
  const loadStats = async () => {
    try {
      const r = await fetch(API_BASE + '/api/stats');
      const data = await r.json();
      if (totalEl) totalEl.textContent = Number(data.total || 0).toLocaleString('id-ID');
      if (todayEl) todayEl.textContent = Number(data.today || 0).toLocaleString('id-ID');
    } catch (e) {
      if (totalEl && totalEl.textContent === '-') totalEl.textContent = '2.9k+';
      if (todayEl && todayEl.textContent === '-') todayEl.textContent = '20+';
    }
  };
  loadStats();

  // 6. Toast Notification Helper
  let toastEl = null;
  function toast(msg, type = 'info') {
    if (toastEl) toastEl.remove();
    toastEl = document.createElement('div');
    toastEl.className = 'gmail-toast ' + type;
    toastEl.innerHTML = msg;
    document.body.appendChild(toastEl);
    setTimeout(() => toastEl.classList.add('show'), 10);
    setTimeout(() => {
      if (toastEl) {
        toastEl.classList.remove('show');
        setTimeout(() => toastEl && toastEl.remove(), 400);
      }
    }, 3500);
  }

  // 7. Interactive Activation Flow (Single Stage & Step Management)
  const emailInput = document.getElementById('emailInput');
  const sendBtn = document.getElementById('sendBtn');
  const stepEmail = document.getElementById('stepEmail');
  const stepLink = document.getElementById('stepLink');
  const stepDone = document.getElementById('stepDone');
  const magicInput = document.getElementById('magicLinkInput');
  const verifyBtn = document.getElementById('verifyBtn');
  const backToEmail = document.getElementById('backToEmail');
  const resetBtn = document.getElementById('resetBtn');
  const anotherBtn = document.getElementById('anotherBtn');
  const copyTokenBtn = document.getElementById('copyTokenBtn');

  const msgEmail = document.getElementById('msgEmail');
  const msgLink = document.getElementById('msgLink');

  const stepPill1 = document.getElementById('stepPill1');
  const stepPill2 = document.getElementById('stepPill2');
  const stepPill3 = document.getElementById('stepPill3');
  const targetEmailSpan = document.getElementById('targetEmailSpan');

  let currentEmail = localStorage.getItem('amprem_email') || '';
  if (emailInput && currentEmail) {
    emailInput.value = currentEmail;
  }

  const setStep = (stepNumber) => {
    if (stepEmail) stepEmail.style.display = stepNumber === 1 ? 'block' : 'none';
    if (stepLink) stepLink.style.display = stepNumber === 2 ? 'block' : 'none';
    if (stepDone) stepDone.style.display = stepNumber === 3 ? 'block' : 'none';

    if (stepPill1) {
      stepPill1.className = 'step-pill ' + (stepNumber === 1 ? 'active' : 'done');
    }
    if (stepPill2) {
      stepPill2.className = 'step-pill ' + (stepNumber === 2 ? 'active' : (stepNumber > 2 ? 'done' : ''));
    }
    if (stepPill3) {
      stepPill3.className = 'step-pill ' + (stepNumber === 3 ? 'active done' : '');
    }
  };

  const showMsg = (el, text, type) => {
    if (!el) return;
    el.textContent = text;
    el.className = `msg ${type}`;
    el.style.display = 'flex';
  };

  const setBusy = (btn, isBusy, loadingText, originalText) => {
    if (!btn) return;
    if (isBusy) {
      btn.disabled = true;
      btn.innerHTML = `<span class="spinner"></span> ${loadingText}`;
    } else {
      btn.disabled = false;
      btn.innerHTML = originalText;
    }
  };

  // Step 1: Send Link
  if (sendBtn && emailInput) {
    sendBtn.addEventListener('click', async () => {
      const email = emailInput.value.trim();
      if (!email || !email.includes('@')) {
        showMsg(msgEmail, 'Email tidak valid! Masukkan email akun Alight Motion.', 'error');
        return;
      }

      currentEmail = email;
      localStorage.setItem('amprem_email', currentEmail);
      if (targetEmailSpan) targetEmailSpan.textContent = currentEmail;

      const origText = sendBtn.innerHTML;
      setBusy(sendBtn, true, 'Mengirim...', origText);
      showMsg(msgEmail, `Mengirim magic link ke ${email}...`, 'info');

      try {
        const resp = await fetch(API_BASE + '/api/send-link', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email })
        });
        const data = await resp.json();

        if (data.success) {
          toast(`✉️ Link berhasil dikirim ke ${email}!`, 'success');
          setStep(2);
          if (magicInput) {
            magicInput.value = '';
            magicInput.focus();
          }
          if (msgEmail) msgEmail.style.display = 'none';
        } else {
          showMsg(msgEmail, `❌ ${data.message || 'Gagal mengirim link'}`, 'error');
        }
      } catch (err) {
        showMsg(msgEmail, `❌ Gagal menghubungi server: ${err.message}`, 'error');
      } finally {
        setBusy(sendBtn, false, '', origText);
      }
    });
  }

  // Step 2: Back to Email
  if (backToEmail) {
    backToEmail.addEventListener('click', () => {
      setStep(1);
      if (msgLink) msgLink.style.display = 'none';
    });
  }

  // Step 2: Verify Magic Link
  if (verifyBtn && magicInput) {
    verifyBtn.addEventListener('click', async () => {
      const link = magicInput.value.trim();
      if (!link) {
        showMsg(msgLink, 'Link tidak boleh kosong! Tempel link dari email atau oobCode.', 'error');
        return;
      }

      const origText = verifyBtn.innerHTML;
      setBusy(verifyBtn, true, 'Memverifikasi...', origText);
      showMsg(msgLink, 'Memproses verifikasi dengan neonode backend...', 'info');

      try {
        const resp = await fetch(API_BASE + '/api/verify-link', {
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
          if (rOrder) rOrder.textContent = d.orderId || 'Active';
          if (rToken) rToken.textContent = d.idToken || '-';

          window.__idToken = d.idToken || '';

          toast('🎉 Akun Premium Berhasil Diaktifkan!', 'success');
          setStep(3);
          loadStats(); // Update live counter
        } else {
          showMsg(msgLink, `❌ ${res.message || 'Magic link tidak valid atau sudah kedaluwarsa.'}`, 'error');
        }
      } catch (err) {
        showMsg(msgLink, `❌ Error: ${err.message}`, 'error');
      } finally {
        setBusy(verifyBtn, false, '', origText);
      }
    });
  }

  // Step 3: Copy Token & Another Activation
  if (copyTokenBtn) {
    copyTokenBtn.addEventListener('click', () => {
      if (window.__idToken) {
        navigator.clipboard.writeText(window.__idToken);
        copyTokenBtn.innerHTML = '<i class="fa-solid fa-check"></i> Copied!';
        setTimeout(() => {
          copyTokenBtn.innerHTML = '<i class="fa-solid fa-copy"></i> Copy Token';
        }, 2000);
      }
    });
  }

  if (anotherBtn) {
    anotherBtn.addEventListener('click', () => {
      if (magicInput) magicInput.value = '';
      setStep(1);
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (emailInput) emailInput.value = '';
      if (magicInput) magicInput.value = '';
      currentEmail = '';
      localStorage.removeItem('amprem_email');
      setStep(1);
    });
  }

  // Year in Footer
  const yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();
});
