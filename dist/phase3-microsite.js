/* ============================================================================
   PHASE 3 — REUSABLE COUPLE MEMORY / INVITE MICROSITE + GUEST QR GALLERY
   Zero external dependencies. Includes a genuine standards-compliant QR Code
   (ISO/IEC 18004 Byte-mode, ECC Level L/M, Versions 1–6) SVG generator.
   ============================================================================ */
(() => {
  'use strict';

  const STORAGE_KEY = 'rws.microsites.v1';

  function makeSvg(text){
    const code=new QR(-1,1);code.addData(text);code.make();
    const n=code.getModuleCount();let d='';
    for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(code.isDark(y,x))d+='M'+(x+4)+' '+(y+4)+'h1v1h-1z';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+(n+8)+' '+(n+8)+'" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path fill="#302522" d="'+d+'"/></svg>';
  }
  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[ch]));
  }

  function slugify(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'celebration';
  }

  // --------------------------------------------------------------------------
  // 2. SAMPLE SHOWCASE TEMPLATES (Editable & Reusable Couple Microsites)
  // --------------------------------------------------------------------------
  const DEFAULT_MICROSITES = [
    {
      slug: 'aarav-meera-udaipur',
      sample: true,
      partnerOne: 'Aarav',
      partnerTwo: 'Meera',
      date: '2027-02-14',
      city: 'Udaipur, Rajasthan',
      venue: 'Taj Lakefront Courtyard',
      note: 'With the blessings of our families, we invite you to celebrate four unhurried days of music, rituals, and timeless togetherness by the lakes of Udaipur.',
      events: [
        { day: 'Day 01 · 12 Feb', name: 'Haldi', time: '10:30 AM · Courtyard Lawn', dress: 'Marigold, Mustard & Ivory' },
        { day: 'Day 01 · 12 Feb', name: 'Mehendi', time: '4:00 PM · Verandah Terrace', dress: 'Sage, Pistachio & Floral Prints' },
        { day: 'Day 02 · 13 Feb', name: 'Sangeet', time: '7:30 PM · Durbar Pavilion', dress: 'Royal Jewel Tones & Black Tie' },
        { day: 'Day 03 · 14 Feb', name: 'Wedding & Pheras', time: '5:00 PM · Lakefront Mandap', dress: 'Heritage Silks & Heirloom Gold' },
      ],
      photos: [
        { src: 'img_haldi.jpg', by: 'Royal Wedding Studio', caption: 'Golden morning haldi sunlight' },
        { src: 'img_mehendi.jpg', by: 'Royal Wedding Studio', caption: 'Intricate bridal henna portraits' },
        { src: 'img_sangeet.jpg', by: 'Royal Wedding Studio', caption: 'Evening lights & sangeet choreography' },
        { src: 'img_royal.jpg', by: 'Royal Wedding Studio', caption: 'Lakefront sunset varmala' },
      ],
      blessings: [
        { name: 'Rohan & Diya', attending: 'Attending (2)', note: 'Counting down the days to Udaipur — cannot wait to celebrate you both!', at: '2 days ago' },
        { name: 'Kavita Sharma', attending: 'Attending (4)', note: 'Wishing Aarav and Meera a lifetime of warmth, laughter, and grace.', at: '5 days ago' },
      ],
    },
    {
      slug: 'kabir-ananya-jaipur',
      sample: true,
      partnerOne: 'Kabir',
      partnerTwo: 'Ananya',
      date: '2027-03-21',
      city: 'Jaipur, Rajasthan',
      venue: 'Rambagh Heritage Gardens',
      note: 'Join us beneath the sandstone arches of Jaipur for an intimate winter celebration of family, folk music, and quiet joy.',
      events: [
        { day: 'Day 01 · 19 Mar', name: 'Welcome Hi-Tea', time: '4:30 PM · Rose Verandah', dress: 'Pastel Linen & Ivory' },
        { day: 'Day 02 · 20 Mar', name: 'Haldi & Folk Lunch', time: '11:00 AM · Stepwell Court', dress: 'Saffron & Soft Ivory' },
        { day: 'Day 02 · 20 Mar', name: 'Sangeet Night', time: '8:00 PM · Grand Darbar', dress: 'Midnight Velvet & Gold' },
        { day: 'Day 03 · 21 Mar', name: 'Wedding Ceremony', time: '4:30 PM · Sandstone Pavilion', dress: 'Traditional Indian Heritage' },
      ],
      photos: [
        { src: 'img_prewed.jpg', by: 'Royal Wedding Studio', caption: 'Quiet morning portraits in Jaipur' },
        { src: 'img_bridal.jpg', by: 'Royal Wedding Studio', caption: 'Bridal heirloom detail frame' },
        { src: 'img_album.jpg', by: 'Royal Wedding Studio', caption: 'Curated signature wedding spread' },
      ],
      blessings: [
        { name: 'Siddharth & Nisha', attending: 'Attending (2)', note: 'So thrilled for you both! See you on the Sangeet dance floor.', at: '1 day ago' },
      ],
    },
  ];

  function loadMicrosites() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch {}
    return JSON.parse(JSON.stringify(DEFAULT_MICROSITES));
  }

  function saveMicrosites(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {}
  }

  function buildShareUrl(slug) {
    const base=window.RWS_PUBLIC_ORIGIN;
    return base+'/?guest='+encodeURIComponent(slug);
  }

  function formatCountdown(dateStr) {
    const target = new Date(`${dateStr}T17:00:00`);
    const now = new Date();
    const diff = Math.max(0, target.getTime() - now.getTime());
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    return { days, hours, mins };
  }

  function formatDatePretty(dateStr) {
    const d = new Date(`${dateStr}T12:00:00`);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  function compressGuestImage(file, maxDim = 960) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read photo'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Invalid image file'));
        img.onload = () => {
          const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.78));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function downloadSvg(svgMarkup, filename) {
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function printTableTent(site, qrSvg, shareUrl) {
    // Security hardening: allow only http(s) or relative share URLs, strip any non-SVG/script markup from qrSvg, and sanitize download slug
    const safeShareUrl = (/^(https?:\/\/|\/)/i.test(String(shareUrl || '').trim())) ? String(shareUrl).trim() : '';
    const rawSvg = String(qrSvg || '').trim();
    const safeQrSvg = (/^<svg[\s\S]*<\/svg>$/i.test(rawSvg) && !/<script|on\w+\s*=|javascript:/i.test(rawSvg)) ? rawSvg : '';
    const safeSlug = String(site?.slug || 'wedding').toLowerCase().replace(/[^a-z0-9_-]/g, '') || 'wedding';
    qrSvg = safeQrSvg;
    shareUrl = safeShareUrl;
    const titleText = `${escapeHtml(site.partnerOne)} &amp; ${escapeHtml(site.partnerTwo)} — Venue QR Card`;
    const cardHtml = `<!doctype html><html><head><meta charset="utf-8"><title>${titleText}</title>
      <style>
        *{box-sizing:border-box}
        body{margin:0;padding:32px;background:#FDFFF3;color:#302522;font-family:Georgia,serif;display:grid;place-items:center;min-height:100vh}
        .card{max-width:440px;width:100%;padding:38px 32px;border:1.5px solid #521B2B;border-radius:24px;text-align:center;background:#FDFFF3}
        .kicker{font:700 11px/1.4 Arial,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#521B2B;margin:0 0 12px}
        h1{font-size:40px;font-weight:400;line-height:1.05;margin:0 0 10px;color:#521B2B}
        h1 em{color:#C5A46D}
        .meta{font:13px/1.5 Arial,sans-serif;color:#554844;margin:0 0 22px}
        .qr{width:220px;height:220px;margin:0 auto 18px;padding:12px;background:#fff;border:1px solid #d9cfc2;border-radius:16px}
        .qr svg{width:100%;height:100%;display:block}
        .cta{font:600 13.5px/1.5 Arial,sans-serif;color:#302522;margin:0 0 8px}
        .url{font:11px/1.4 monospace;color:#7a6c66;word-break:break-all;margin:0 0 20px}
        .foot{font:700 10px/1.4 Arial,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#8a7768;border-top:1px solid #e4dad0;padding-top:12px}
        @media print{body{padding:0;min-height:auto}.card{margin:0 auto;box-shadow:none}}
      <\/style><\/head><body>
      <div class="card">
        <p class="kicker">Share Your Candid Moments</p>
        <h1>${escapeHtml(site.partnerOne)} <em>&amp;</em> ${escapeHtml(site.partnerTwo)}</h1>
        <p class="meta">${escapeHtml(formatDatePretty(site.date))} · ${escapeHtml(site.venue)}, ${escapeHtml(site.city)}</p>
        <div class="qr">${qrSvg}</div>
        <p class="cta">Scan with your phone camera to drop candid photos &amp; view highlights</p>
        <p class="url">${escapeHtml(shareUrl)}</p>
        <p class="foot">Crafted by Royal Wedding Studio</p>
      </div>
      <\/body><\/html>`;

    // Always open a reliable in-page Table-Tent preview modal (works on iPad, Mobile, Desktop & Canvas even when pop-ups are blocked)
    const oldModal = document.getElementById('rws-table-card-modal');
    if (oldModal) oldModal.remove();

    const overlay = document.createElement('div');
    overlay.id = 'rws-table-card-modal';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Printable Venue QR Table Card');
    overlay.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(16,10,13,0.72);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:18px;overflow:auto;';

    overlay.innerHTML = `
      <div style="max-width:460px;width:100%;background:#FDFFF3;color:#302522;border-radius:24px;padding:24px;border:1.5px solid #521B2B;box-shadow:0 28px 64px rgba(0,0,0,0.45);text-align:center;position:relative;font-family:Georgia,serif;">
        <button type="button" data-close-tent aria-label="Close table card preview" style="position:absolute;top:14px;right:14px;width:34px;height:34px;border-radius:999px;border:1px solid #d8cdc0;background:#fff;color:#521B2B;font-size:18px;line-height:1;cursor:pointer;">&times;</button>
        <p style="font:700 10.5px/1.4 Arial,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#521B2B;margin:4px 0 10px;">Share Your Candid Moments</p>
        <h3 style="font-size:34px;font-weight:400;line-height:1.05;margin:0 0 8px;color:#521B2B;">${escapeHtml(site.partnerOne)} <em style="color:#C5A46D;">&amp;</em> ${escapeHtml(site.partnerTwo)}</h3>
        <p style="font:12.5px/1.5 Arial,sans-serif;color:#554844;margin:0 0 18px;">${escapeHtml(formatDatePretty(site.date))} · ${escapeHtml(site.venue)}, ${escapeHtml(site.city)}</p>
        <div style="width:200px;height:200px;margin:0 auto 16px;padding:10px;background:#fff;border:1px solid #d9cfc2;border-radius:14px;">${qrSvg}</div>
        <p style="font:600 13px/1.45 Arial,sans-serif;color:#302522;margin:0 0 6px;">Scan with your phone camera to drop candid photos &amp; view highlights</p>
        <p style="font:10.5px/1.4 monospace;color:#7a6c66;word-break:break-all;margin:0 0 18px;">${escapeHtml(shareUrl)}</p>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-bottom:14px;">
          <button type="button" data-do-print style="padding:10px 18px;border-radius:999px;border:0;background:#521B2B;color:#FDFFF3;font:600 12px/1 Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;cursor:pointer;">Print Now</button>
          <button type="button" data-do-download style="padding:10px 18px;border-radius:999px;border:1px solid #521B2B;background:transparent;color:#521B2B;font:600 12px/1 Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;cursor:pointer;">Download Card</button>
        </div>
        <p style="font:700 9.5px/1.4 Arial,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#8a7768;border-top:1px solid #e4dad0;padding-top:10px;margin:0;">Crafted by Royal Wedding Studio</p>
      </div>
    `;
    document.body.appendChild(overlay);

    const closeModal = () => {
      overlay.remove();
      document.removeEventListener('keydown', onKey);
    };
    const onKey = (e) => { if (e.key === 'Escape') closeModal(); };
    document.addEventListener('keydown', onKey);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });
    overlay.querySelector('[data-close-tent]')?.addEventListener('click', closeModal);

    overlay.querySelector('[data-do-print]')?.addEventListener('click', () => {
      try {
        const frame = document.createElement('iframe');
        frame.setAttribute('sandbox', 'allow-modals allow-same-origin');
        frame.style.cssText = 'position:fixed;width:0;height:0;border:0;opacity:0;pointer-events:none;';
        document.body.appendChild(frame);
        const doc = frame.contentWindow?.document;
        if (doc) {
          doc.open(); doc.write(cardHtml); doc.close();
          setTimeout(() => {
            try { frame.contentWindow.focus(); frame.contentWindow.print(); } catch {}
            setTimeout(() => frame.remove(), 1200);
          }, 200);
          return;
        }
      } catch {}
      try { window.print(); } catch {}
    });

    overlay.querySelector('[data-do-download]')?.addEventListener('click', () => {
      const blob = new Blob([cardHtml], { type: 'text/html;charset=utf-8' });
      const dlUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = dlUrl;
      a.download = `${safeSlug}-table-card.html`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(dlUrl), 1500);
      if (typeof window.showToast === 'function') window.showToast('Printable Table Card downloaded.');
    });
  }

  // --------------------------------------------------------------------------
  // 3. MAIN CONTROLLER (Works for #couple-microsite AND standalone couple/index.html)
  // --------------------------------------------------------------------------
  function initPhase3() {
    const section = document.getElementById('couple-microsite');
    const standaloneRoot = document.getElementById('rws-standalone-couple');
    if (!section && !standaloneRoot) return;

    let microsites = loadMicrosites();
    let unlocked=null;const guest=new URLSearchParams(location.search).get('guest');const urlSlug = guest || new URLSearchParams(window.location.search).get('slug');
    const urlTab = guest?'qr-gallery': new URLSearchParams(window.location.search).get('tab');
    let activeSlug = (urlSlug && microsites.some((m) => m.slug === urlSlug)) ? urlSlug : microsites[0].slug;
    let activeTab = ['invite', 'schedule', 'qr-gallery', 'rsvp', 'builder'].includes(urlTab) ? urlTab : 'invite';

    const getActive = () => microsites.find((m) => m.slug === activeSlug) || microsites[0];

    // Expose public API for Cloudflare R2 or Admin integration
    window.RWSPhase3 = {
      getMicrosites: () => microsites.slice(),
      getActive,
      uploadHandler: null, // Optional async (siteSlug, file, meta) => { src } hook for R2 Worker
      openMicrosite: (slug, tab) => {
        if (slug && microsites.some((m) => m.slug === slug)) activeSlug = slug;
        if (tab) activeTab = tab;
        renderAll();
        openModal(activeTab);
      },
    };

    // Elements in main website section
    const chipsEl = document.getElementById('rws-p3-chips');
    const inviteTopDate = document.getElementById('rws-p3-top-date');
    const sampleBadge = document.getElementById('rws-p3-sample-badge');
    const coupleNamesEl = document.getElementById('rws-p3-couple-names');
    const coupleMetaEl = document.getElementById('rws-p3-couple-meta');
    const coupleNoteEl = document.getElementById('rws-p3-couple-note');
    const cdDays = document.getElementById('rws-p3-cd-days');
    const cdHours = document.getElementById('rws-p3-cd-hours');
    const cdMins = document.getElementById('rws-p3-cd-mins');
    const statEvents = document.getElementById('rws-p3-stat-events');
    const statPhotos = document.getElementById('rws-p3-stat-photos');
    const statRsvp = document.getElementById('rws-p3-stat-rsvp');
    const qrFrame = document.getElementById('rws-p3-qr-frame');


    // Modal elements
    const modal = document.getElementById('rws-couple-modal');
    const scrim = document.getElementById('rws-couple-scrim');
    const modalClose = document.getElementById('rws-p3-modal-close');
    const modalTabs = Array.from(document.querySelectorAll('[data-p3-tab]'));
    const modalPanels = Array.from(document.querySelectorAll('[data-p3-panel]'));
    const modalContentInvite = document.getElementById('rws-p3-modal-invite');
    const modalScheduleGrid = document.getElementById('rws-p3-schedule-grid');
    const modalGalleryGrid = document.getElementById('rws-p3-gallery-grid');
    const modalBlessingsList = document.getElementById('rws-p3-blessings-list');
    const guestUploadInput = document.getElementById('rws-p3-guest-file');
    const guestNameInput = document.getElementById('rws-p3-guest-name');
    const guestCaptionInput = document.getElementById('rws-p3-guest-caption');
    const rsvpForm = document.getElementById('rws-p3-rsvp-form');
    const builderForm = document.getElementById('rws-p3-builder-form');

    function notify(msg) {
      if (typeof window.showToast === 'function') window.showToast(msg);
    }

    function openModal(tab = 'invite') {
      if (!modal || !scrim) return;
      activeTab = tab;
      syncModalTabs();
      renderModalContent();
      modal.removeAttribute('inert');
      modal.setAttribute('aria-hidden', 'false');
      modal.classList.add('is-open');
      scrim.classList.add('is-open');
      document.documentElement.classList.add('rws-drawer-lock');
    }

    function closeModal() {unlocked=null;gate.reset();syncModalTabs();
      if (!modal || !scrim || !modal.classList.contains('is-open')) return;
      modal.classList.remove('is-open');
      scrim.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      modal.setAttribute('inert', '');
      document.documentElement.classList.remove('rws-drawer-lock');
    }

    function syncModalTabs() {
      const locked=unlocked!==activeSlug;
      gate.hidden=!locked;
      gate.querySelector('p').textContent='';
      modalGalleryGrid.hidden=locked;
      if(locked)modalGalleryGrid.replaceChildren();
      modal.querySelector('.rws-p3-dropzone').hidden=locked;
      if(locked&&activeTab==='qr-gallery')setTimeout(()=>gate.querySelector('input').focus(),120);
      modalTabs.forEach((btn) => {
        btn.setAttribute('aria-selected', String(btn.dataset.p3Tab === activeTab));
      });
      modalPanels.forEach((panel) => {
        panel.hidden = panel.dataset.p3Panel !== activeTab;
      });
    }

    function renderShowcaseCard() {
      const site = getActive();
      if (!site) return;
      const shareUrl = buildShareUrl(site.slug, 'qr-gallery');
      const qrSvg = qrFrame?.dataset.target===shareUrl ? null : makeSvg(shareUrl);
      const cd = formatCountdown(site.date);

      if (chipsEl) {
        chipsEl.innerHTML = microsites
          .map(
            (m) => `<button type="button" class="rws-p3-chip" data-p3-select="${escapeHtml(m.slug)}" aria-pressed="${m.slug === site.slug}">
              <span>${escapeHtml(m.partnerOne)} &amp; ${escapeHtml(m.partnerTwo)}</span>
              ${m.sample ? '<span class="rws-p3-chip-badge">Sample</span>' : '<span class="rws-p3-chip-badge">Custom</span>'}
            </button>`
          )
          .join('');
        chipsEl.querySelectorAll('[data-p3-select]').forEach((b) => {
          b.addEventListener('click', () => {
            activeSlug = b.dataset.p3Select;
            renderAll();
          });
        });
      }

      if (inviteTopDate) inviteTopDate.textContent = `${formatDatePretty(site.date)} · ${site.city}`;
      if (sampleBadge) sampleBadge.textContent = site.sample ? 'Sample Template' : 'Local preview';
      if (coupleNamesEl) coupleNamesEl.innerHTML = `${escapeHtml(site.partnerOne)} <em>&amp;</em> ${escapeHtml(site.partnerTwo)}`;
      if (coupleMetaEl) coupleMetaEl.textContent = `${site.venue}, ${site.city}`;
      if (coupleNoteEl) coupleNoteEl.textContent = site.note;
      if (cdDays) cdDays.textContent = String(cd.days).padStart(2, '0');
      if (cdHours) cdHours.textContent = String(cd.hours).padStart(2, '0');
      if (cdMins) cdMins.textContent = String(cd.mins).padStart(2, '0');
      if (statEvents) statEvents.textContent = String(site.events.length);
      if (statPhotos) statPhotos.textContent = String(site.photos.length);
      if (statRsvp) statRsvp.textContent = String(site.blessings.length);
      if(qrFrame&&qrSvg){qrFrame.dataset.target=shareUrl;qrFrame.innerHTML=qrSvg}

    }

    function renderModalContent() {
      const site = getActive();
      if (!site) return;
      const cd = formatCountdown(site.date);

      if (modalContentInvite) {
        modalContentInvite.innerHTML = `
          <div class="rws-p3-invite-card">
            <div class="rws-p3-invite-top">
              <span>${escapeHtml(formatDatePretty(site.date))} · ${escapeHtml(site.city)}</span>
              <span class="rws-p3-sample-pill">${site.sample ? 'Sample Template' : 'Couple Microsite'}</span>
            </div>
            <div class="rws-p3-couple-hero">
              <h2 class="rws-p3-couple-names">${escapeHtml(site.partnerOne)} <em>&amp;</em> ${escapeHtml(site.partnerTwo)}</h2>
              <p class="rws-p3-couple-meta">${escapeHtml(site.venue)}, ${escapeHtml(site.city)}</p>
              <p class="rws-p3-couple-note">${escapeHtml(site.note)}</p>
            </div>
            <div class="rws-p3-countdown">
              <div class="rws-p3-cd-cell"><span class="rws-p3-cd-num">${String(cd.days).padStart(2, '0')}</span><span class="rws-p3-cd-lbl">Days</span></div>
              <div class="rws-p3-cd-cell"><span class="rws-p3-cd-num">${String(cd.hours).padStart(2, '0')}</span><span class="rws-p3-cd-lbl">Hours</span></div>
              <div class="rws-p3-cd-cell"><span class="rws-p3-cd-num">${String(cd.mins).padStart(2, '0')}</span><span class="rws-p3-cd-lbl">Minutes</span></div>
            </div>
            <div class="rws-p3-invite-foot">
              <button type="button" class="rws-p3-btn rws-p3-btn-primary" data-p3-jump="qr-gallery">Open Guest QR Photo Drop</button>
              <button type="button" class="rws-p3-btn" data-p3-jump="rsvp">RSVP &amp; Leave a Blessing</button>
            </div>
          </div>`;
        modalContentInvite.querySelectorAll('[data-p3-jump]').forEach((btn) => {
          btn.addEventListener('click', () => {
            activeTab = btn.dataset.p3Jump;
            syncModalTabs();
            renderModalContent();
          });
        });
      }

      if (modalScheduleGrid) {
        modalScheduleGrid.innerHTML = site.events
          .map(
            (ev) => `<article class="rws-p3-event-card">
              <span class="rws-p3-event-day">${escapeHtml(ev.day)}</span>
              <h3 class="rws-p3-event-name">${escapeHtml(ev.name)}</h3>
              <p class="rws-p3-event-meta">${escapeHtml(ev.time)}</p>
              <div class="rws-p3-event-dress">Attire · ${escapeHtml(ev.dress)}</div>
            </article>`
          )
          .join('');
      }

      if (modalGalleryGrid && unlocked===site.slug) {
        modalGalleryGrid.innerHTML = site.photos
          .map(
            (ph) => `<figure class="rws-p3-photo-card">
              <img src="${escapeHtml(ph.src)}" alt="${escapeHtml(ph.caption)}" loading="eager" fetchpriority="low" />
              <figcaption class="rws-p3-photo-cap">
                <span class="rws-p3-photo-by">${escapeHtml(ph.by)}</span>
                <span>${escapeHtml(ph.caption)}</span>
              </figcaption>
            </figure>`
          )
          .join('');
      }

      if (modalBlessingsList) {
        modalBlessingsList.innerHTML = site.blessings
          .map(
            (bl) => `<article class="rws-p3-blessing-card">
              <p class="rws-p3-blessing-quote">“${escapeHtml(bl.note)}”</p>
              <div class="rws-p3-blessing-meta">
                <strong>${escapeHtml(bl.name)}</strong>
                <span>${escapeHtml(bl.attending)} · ${escapeHtml(bl.at)}</span>
              </div>
            </article>`
          )
          .join('');
      }
    }

    function renderAll() {
      renderShowcaseCard();
      renderModalContent();
    }

    // Wire buttons in main section
    document.getElementById('rws-p3-open-invite')?.addEventListener('click', () => openModal('invite'));
    document.getElementById('rws-p3-open-qr')?.addEventListener('click', () => openModal('qr-gallery'));
    document.getElementById('rws-p3-open-builder')?.addEventListener('click', () => openModal('builder'));

    document.getElementById('rws-p3-copy-link')?.addEventListener('click', async () => {
      const url = buildShareUrl(getActive().slug, 'qr-gallery');
      try {
        await navigator.clipboard.writeText(url);
        notify('Couple QR link copied to clipboard.');
      } catch {
        notify(`Share URL: ${url}`);
      }
    });

    document.getElementById('rws-p3-download-qr')?.addEventListener('click', () => {
      const site = getActive();
      const url = buildShareUrl(site.slug, 'qr-gallery');
      downloadSvg(makeSvg(url), `${site.slug}-venue-qr.svg`);
      notify('Venue QR SVG downloaded.');
    });

    document.getElementById('rws-p3-print-tent')?.addEventListener('click', () => {
      const site = getActive();
      const url = buildShareUrl(site.slug, 'qr-gallery');
      printTableTent(site, makeSvg(url), url);
    });

    // Modal controls
    modalClose?.addEventListener('click', closeModal);
    scrim?.addEventListener('click', closeModal);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal && modal.classList.contains('is-open')) closeModal();
    });
    modalTabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.p3Tab;
        syncModalTabs();
        renderModalContent();
      });
    });

    // Guest QR Photo Upload
    if (guestUploadInput) {
      guestUploadInput.addEventListener('change', async () => {
        if(unlocked!==activeSlug)return;const files = Array.from(guestUploadInput.files || []).slice(0, 6);
        if (!files.length) return;
        const site = getActive();
        const by = (guestNameInput?.value || '').trim() || 'Wedding Guest';
        const caption = (guestCaptionInput?.value || '').trim() || 'Candid moment shared via Guest QR';
        let added = 0;
        for (const file of files) {
          try {
            let src = null;
            if (typeof window.RWSPhase3.uploadHandler === 'function') {
              const out = await window.RWSPhase3.uploadHandler(site.slug, file, { by, caption });
              src = out && out.src ? out.src : null;
            }
            if (!src) src = await compressGuestImage(file);
            site.photos.unshift({ src, by, caption });
            added++;
          } catch {}
        }
        guestUploadInput.value = '';
        if (guestCaptionInput) guestCaptionInput.value = '';
        saveMicrosites(microsites);
        renderAll();
        if (added) notify(`${added} candid ${added === 1 ? 'photo' : 'photos'} added to ${site.partnerOne} & ${site.partnerTwo}'s Guest Gallery.`);
      });
    }

    // Guest RSVP & Blessing Submit
    if (rsvpForm) {
      rsvpForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const site = getActive();
        const name = (document.getElementById('rws-p3-rsvp-name')?.value || '').trim();
        const status = document.getElementById('rws-p3-rsvp-status')?.value || 'Attending (2)';
        const note = (document.getElementById('rws-p3-rsvp-note')?.value || '').trim();
        if (!name || !note) return;
        site.blessings.unshift({ name, attending: status, note, at: 'Just now' });
        saveMicrosites(microsites);
        rsvpForm.reset();
        renderAll();
        notify(`Thank you ${name}! Your RSVP & blessing have been added.`);
      });
    }

    // Studio Microsite Builder Submit
    if (builderForm) {
      builderForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const p1 = (document.getElementById('rws-p3-b-p1')?.value || '').trim();
        const p2 = (document.getElementById('rws-p3-b-p2')?.value || '').trim();
        const date = document.getElementById('rws-p3-b-date')?.value || '2027-02-20';
        const city = (document.getElementById('rws-p3-b-city')?.value || '').trim() || 'Udaipur, Rajasthan';
        const venue = (document.getElementById('rws-p3-b-venue')?.value || '').trim() || 'Heritage Palace Courtyard';
        const note = (document.getElementById('rws-p3-b-note')?.value || '').trim() || 'With the blessings of our families, we joyfully invite you to celebrate our wedding festivities.';
        if (!p1 || !p2) return;
        const baseSlug = slugify(`${p1}-${p2}-${city.split(',')[0]}`);
        let slug = baseSlug;
        let i = 2;
        while (microsites.some((m) => m.slug === slug)) slug = `${baseSlug}-${i++}`;
        const created = {
          slug,
          sample: false,
          partnerOne: p1,
          partnerTwo: p2,
          date,
          city,
          venue,
          note,
          events: JSON.parse(JSON.stringify(DEFAULT_MICROSITES[0].events)),
          photos: JSON.parse(JSON.stringify(DEFAULT_MICROSITES[0].photos.slice(0, 2))),
          blessings: [{ name: 'Royal Wedding Studio', attending: 'Host', note: `Welcome to ${p1} & ${p2}'s wedding memory microsite.`, at: 'Just now' }],
        };
        microsites.unshift(created);
        activeSlug = slug;
        saveMicrosites(microsites);
        builderForm.reset();
        activeTab = 'invite';
        syncModalTabs();
        renderAll();
        notify(`Created local microsite preview for ${p1} & ${p2}.`);
      });
    }


    const gate=document.getElementById('guestGate');
    gate.onsubmit=async e=>{
      e.preventDefault();
      const site=getActive(),input=gate.querySelector('input'),code=input.value.trim().toUpperCase(),notice=gate.querySelector('p');
      input.value='';
      if(guest&&guest!==site.slug){notice.textContent='This gallery is unavailable. Ask the couple for a new link.';return}
      let ok=false;
      if(site.sample)ok=code==='DEMO26';
      else try{ok=(await window.RWSPhase3.verifyDeliveryCode(site.slug,code))?.ok===true}catch{notice.textContent='Guest access is not connected for this wedding. Contact the studio.';return}
      if(!ok||site.slug!==activeSlug){notice.textContent='Incorrect access code. Please try again.';return}
      unlocked=site.slug;syncModalTabs();renderModalContent();
    };
    renderAll();
    if (standaloneRoot||guest) openModal(activeTab);
    setInterval(() => {
      if (!document.hidden) renderShowcaseCard();
    }, 60000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPhase3);
  } else {
    initPhase3();
  }
})();
