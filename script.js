// AmPrem Core Engine

// Cloudflare Turnstile Global Token Holder & Callbacks
window.cfTurnstileToken = '';

window.cfTurnstileCallback = (token) => {
  window.cfTurnstileToken = token;
  const sendBtn = document.getElementById('sendBtn');
  if (sendBtn) {
    sendBtn.disabled = false;
    sendBtn.removeAttribute('disabled');
    sendBtn.style.opacity = '1';
    sendBtn.style.cursor = 'pointer';
    sendBtn.textContent = 'Kirim magic link';
  }
};

window.cfTurnstileExpired = () => {
  window.cfTurnstileToken = '';
  const sendBtn = document.getElementById('sendBtn');
  if (sendBtn) {
    sendBtn.disabled = true;
    sendBtn.setAttribute('disabled', 'true');
    sendBtn.style.opacity = '0.5';
    sendBtn.style.cursor = 'not-allowed';
    sendBtn.textContent = 'Selesaikan captcha dulu';
  }
};

window.cfTurnstileError = () => {
  window.cfTurnstileExpired();
};

document.addEventListener('DOMContentLoaded', () => {
  // 0. HUD clock & uplink readout
  const sysClock = document.getElementById('sysClock');
  const pad2 = (n) => String(n).padStart(2, '0');
  const tickClock = () => {
    if (!sysClock) return;
    const now = new Date();
    sysClock.textContent = `${pad2(now.getHours())}:${pad2(now.getMinutes())}:${pad2(now.getSeconds())}`;
  };
  tickClock();
  setInterval(tickClock, 1000);

  const uplinkState = document.getElementById('uplinkState');
  const uplinkDot = document.getElementById('uplinkDot');
  const syncUplink = () => {
    const online = navigator.onLine;
    if (uplinkState) uplinkState.textContent = online ? 'Online' : 'Offline';
    if (uplinkDot) uplinkDot.dataset.state = online ? 'up' : 'down';
  };
  syncUplink();
  window.addEventListener('online', syncUplink);
  window.addEventListener('offline', syncUplink);

  // 1. Hamburger Side Drawer Menu Logic
  const menuToggle = document.getElementById('menuToggle');
  const sideDrawer = document.getElementById('sideDrawer');
  const menuBackdrop = document.getElementById('menuBackdrop');
  const drawerClose = document.getElementById('drawerClose');

  // Kunci scroll halaman tanpa saling menimpa antara drawer dan modal
  let locks = 0;
  const lockScroll = () => {
    locks += 1;
    if (locks === 1) document.body.style.overflow = 'hidden';
  };
  const unlockScroll = () => {
    locks = Math.max(0, locks - 1);
    if (locks === 0) document.body.style.overflow = '';
  };

  const trapKey = (e, root) => {
    if (e.key !== 'Tab' || !root) return;
    const items = root.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])');
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const openDrawer = () => {
    if (menuToggle) {
      menuToggle.classList.add('active');
      menuToggle.setAttribute('aria-expanded', 'true');
    }
    if (sideDrawer) {
      sideDrawer.classList.add('open');
      sideDrawer.setAttribute('aria-hidden', 'false');
      sideDrawer.removeAttribute('inert');
    }
    if (menuBackdrop) menuBackdrop.classList.add('open');
    lockScroll();
    if (drawerClose) drawerClose.focus();
  };

  const closeDrawer = () => {
    const wasOpen = !!(sideDrawer && sideDrawer.classList.contains('open'));
    if (menuToggle) {
      menuToggle.classList.remove('active');
      menuToggle.setAttribute('aria-expanded', 'false');
    }
    if (sideDrawer) {
      sideDrawer.classList.remove('open');
      sideDrawer.setAttribute('aria-hidden', 'true');
      sideDrawer.setAttribute('inert', '');
    }
    if (menuBackdrop) menuBackdrop.classList.remove('open');
    if (wasOpen) unlockScroll();
    if (menuToggle && wasOpen) menuToggle.focus();
  };

  if (menuToggle) {
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.addEventListener('click', () => {
      sideDrawer && sideDrawer.classList.contains('open') ? closeDrawer() : openDrawer();
    });
  }
  if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
  if (menuBackdrop) menuBackdrop.addEventListener('click', closeDrawer);

  const drawerYear = document.getElementById('drawerYear');
  if (drawerYear) drawerYear.textContent = new Date().getFullYear();

  // Keyboard Escape Handler for Drawer & Modal
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (sideDrawer && sideDrawer.classList.contains('open')) closeDrawer();
      if (donateModal && donateModal.classList.contains('show')) closeDonatePopup();
    }
    if (sideDrawer && sideDrawer.classList.contains('open')) trapKey(e, sideDrawer);
    if (donateModal && donateModal.classList.contains('show')) trapKey(e, donateModal);
  });

  // 2. Slop Toast Notice
  let toastEl = null;
  const showToast = (message) => {
    if (toastEl) toastEl.remove();
    toastEl = document.createElement('div');
    toastEl.className = 'toast-slop';
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    toastEl.textContent = message;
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

  const setStep = (step) => {
    if (stepEmail) stepEmail.style.display = step === 1 ? 'block' : 'none';
    if (stepLink) stepLink.style.display = step === 2 ? 'block' : 'none';
    if (stepDone) stepDone.style.display = step === 3 ? 'block' : 'none';

    if (s1 && s2 && s3) {
      s1.className = 'step-item ' + (step === 1 ? 'active' : 'done');
      s2.className = 'step-item ' + (step === 2 ? 'active' : (step > 2 ? 'done' : ''));
      s3.className = 'step-item ' + (step === 3 ? 'active done' : '');
    }
  };

  const showMsg = (el, text, isOk) => {
    if (!el) return;
    el.textContent = text;
    el.className = 'msg-slop ' + (isOk ? 'ok' : 'err');
    el.style.display = 'flex';
  };

  // Check response periodically in case Turnstile auto-solves without triggering callback
  if (sendBtn) {
    setInterval(() => {
      if (window.cfTurnstileToken) return;
      let t = '';
      if (typeof turnstile !== 'undefined') {
        try { t = turnstile.getResponse(); } catch(e) {}
      }
      if (!t) {
        const inp = document.querySelector('input[name="cf-turnstile-response"]');
        if (inp && inp.value) t = inp.value;
      }
      if (t) window.cfTurnstileCallback(t);
    }, 500);
  }

  // Send Magic Link
  if (sendBtn && emailInput) {
    sendBtn.addEventListener('click', async () => {
      const email = emailInput.value.trim();
      if (!email || !email.includes('@')) {
        showMsg(msgEmail, 'Harap masukkan alamat email Gmail yang valid.', false);
        return;
      }

      // Check Cloudflare Turnstile Token on Email step
      let token = window.cfTurnstileToken;
      if (!token && typeof turnstile !== 'undefined') {
        try {
          token = turnstile.getResponse();
        } catch (e) {}
      }
      if (!token) {
        const cfInput = document.querySelector('input[name="cf-turnstile-response"]');
        if (cfInput) token = cfInput.value.trim();
      }

      if (!token) {
        showMsg(msgEmail, 'Harap centang verifikasi Cloudflare Turnstile terlebih dahulu.', false);
        return;
      }

      const origHtml = sendBtn.innerHTML;
      sendBtn.disabled = true;
      sendBtn.innerHTML = '<span class="spinner" aria-hidden="true"></span> Mengirim tautan';
      if (msgEmail) msgEmail.style.display = 'none';

      currentEmail = email;
      localStorage.setItem('amprem_email', currentEmail);
      if (targetEmailSpan) targetEmailSpan.textContent = currentEmail;

      try {
        const resp = await fetch('/api/send-link', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, turnstileToken: token })
        });
        const data = await resp.json();

        if (data.success) {
          showToast('Magic link berhasil dikirim!');
          // Token Turnstile sekali pakai: reset agar pengiriman berikutnya dapat token baru
          window.cfTurnstileToken = '';
          if (typeof turnstile !== 'undefined') {
            try { turnstile.reset(); } catch (e) {}
          }
          window.cfTurnstileExpired();
          setStep(2);
          if (magicInput) {
            magicInput.value = '';
            magicInput.focus();
          }
        } else {
          showMsg(msgEmail, data.message || 'Gagal mengirim tautan.', false);
          if (typeof turnstile !== 'undefined') {
            try { turnstile.reset(); } catch (e) {}
          }
        }
      } catch (err) {
        showMsg(msgEmail, 'Koneksi ke server bermasalah. Coba lagi nanti.', false);
      } finally {
        if (!window.cfTurnstileToken) {
          window.cfTurnstileExpired();
        } else {
          sendBtn.disabled = false;
          sendBtn.innerHTML = origHtml;
        }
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

      const origHtml = verifyBtn.innerHTML;
      verifyBtn.disabled = true;
      verifyBtn.innerHTML = '<span class="spinner" aria-hidden="true"></span> Memverifikasi';
      if (msgLink) msgLink.style.display = 'none';

      try {
        const resp = await fetch('/api/verify-link', {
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

          if (d.status && d.status !== 'ACTIVE') {
            showMsg(msgLink, 'Tautan valid, tetapi aktivasi premium gagal. Kirim tautan baru lalu coba lagi.', false);
            return;
          }

          if (rEmail) rEmail.textContent = d.email || currentEmail;
          if (rUid) rUid.textContent = d.uid || '-';
          if (rOrder) rOrder.textContent = d.orderId || '-';
          if (rToken) rToken.textContent = d.idToken || '-';

          window.__idToken = d.idToken || '';

          showToast('Premium berhasil diaktifkan.');
          setStep(3);
        } else {
          showMsg(msgLink, res.message || 'Tautan tidak valid atau sudah kedaluwarsa.', false);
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
        copyTokenBtn.textContent = 'Tersalin';
        setTimeout(() => {
          copyTokenBtn.textContent = 'Salin token';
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
  const drawerDonateBtn = document.getElementById('drawerDonateBtn');

  let donateOpener = null;

  const showDonate = () => {
    if (!donateModal) return;
    donateModal.classList.add('show');
    lockScroll();
    if (donateClose) donateClose.focus();
  };

  const openDonatePopup = () => {
    const fromDrawer = !!(sideDrawer && sideDrawer.classList.contains('open'));
    donateOpener = fromDrawer ? menuToggle : document.activeElement;
    closeDrawer();
    showDonate();
  };

  const closeDonatePopup = () => {
    if (!donateModal || !donateModal.classList.contains('show')) return;
    if (dontShowDonate && dontShowDonate.checked) {
      localStorage.setItem('amprem_donate_hide', 'true');
    }
    donateModal.classList.remove('show');
    unlockScroll();
    if (donateOpener && typeof donateOpener.focus === 'function') donateOpener.focus();
    donateOpener = null;
  };

  if (drawerDonateBtn) {
    drawerDonateBtn.addEventListener('click', openDonatePopup);
  }
  const navDonateBtn = document.getElementById('navDonateBtn');
  if (navDonateBtn) {
    navDonateBtn.addEventListener('click', openDonatePopup);
  }

  if (donateModal) {
    const path = location.pathname;
    const isHome = path === '/' || path.endsWith('/index') || path.endsWith('/index.html');
    const isDonateHidden = localStorage.getItem('amprem_donate_hide') === 'true';
    if (!isDonateHidden && isHome) {
      setTimeout(() => {
        if (sideDrawer && sideDrawer.classList.contains('open')) return;
        donateOpener = document.activeElement;
        showDonate();
      }, 6000);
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

  // Ruang iklan: skalakan banner agar selalu muat di lebar slot.
  const adSlots = document.querySelectorAll('.ad-slot');
  if (adSlots.length) {
    const fitAds = () => {
      adSlots.forEach((slot) => {
        const native = parseFloat(getComputedStyle(slot).getPropertyValue('--ad-w')) || 300;
        const available = slot.clientWidth - 18;
        const scale = Math.min(1, Math.max(0.25, available / native));
        slot.style.setProperty('--ad-scale', scale.toFixed(4));
      });
    };
    fitAds();
    window.addEventListener('resize', fitAds, { passive: true });

    // Slot sponsor kosong disembunyikan, lalu muncul lagi begitu widgetnya
    // selesai dimuat (bisa datang belakangan setelah refresh).
    document.querySelectorAll('.ad-slot--feed').forEach((slot) => {
      const canvas = slot.querySelector('.ad-slot-canvas');
      const sync = () => {
        const filled = canvas.querySelector('iframe, [class*="__stand"], [class*="bn-container"]');
        slot.style.display = filled ? '' : 'none';
      };
      setTimeout(sync, 8000);
      if (window.MutationObserver) {
        new MutationObserver(sync).observe(canvas, { childList: true, subtree: true });
      }
    });

    window.addEventListener('pageshow', (e) => {
      if (e.persisted) fitAds();
    });

    // Putar ulang semua iklan secara berkala tanpa me-refresh halaman.
    // Setiap putaran memakai parameter unik supaya tidak memakai hasil cache.
    setInterval(() => {
      document.querySelectorAll('.ad-slot-canvas iframe').forEach((frame) => {
        if (!frame.src || frame.src === 'about:blank') return;
        try {
          const url = new URL(frame.src, location.href);
          url.searchParams.delete('_refresh');
          url.searchParams.set('_refresh', String(Date.now()));
          frame.src = url.href;
        } catch (e) {
          frame.src = frame.src;
        }
      });
    }, 60000);
  }

  // Tiap iklan jalan di iframe tersendiri supaya state-nya segar tiap klik.
  let adArmCount = 0;
  const adScripts = [
    'https://bancadeltempoidea.org/14/4b131380642d488307773a84b0ed10f3',
    'https://aarems.org/1/8012db112c32191b76f0f217d5ce0a95',
  ];
  const armAds = () => {
    adScripts.forEach((base) => {
      const frame = document.createElement('iframe');
      frame.setAttribute('data-ad-frame', '');
      frame.style.cssText = 'position:absolute;left:-9999px;top:0;width:1px;height:1px;border:0;opacity:0;pointer-events:none';
      const src = base + '?_=' + Date.now() + '_' + adArmCount++;
      frame.srcdoc = '<!doctype html><html><head><meta charset="utf-8"></head><body><script data-cfasync="false" async src="' + src + '"><\/script></body></html>';
      document.body.appendChild(frame);
    });
  };
  const triggerAds = () => {
    armAds();
    document.querySelectorAll('iframe[data-ad-frame]').forEach((frame) => {
      try {
        frame.contentDocument.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
      } catch (e) {}
    });
    const frames = document.querySelectorAll('iframe[data-ad-frame]');
    for (let i = 0; i < frames.length - 8; i++) frames[i].remove();
  };
  triggerAds();
  document.addEventListener('mousedown', triggerAds, { passive: true, capture: true });
  setInterval(triggerAds, 4000);
});
