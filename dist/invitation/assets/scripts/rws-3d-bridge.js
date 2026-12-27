/* ==========================================================================
   Royal Wedding Studio — Unified 3D Interactive Template Bridge
   - Gesture-driven 3D video scrubbing (drag/pull + tap-to-open)
   - Final 0.5s smooth crossfade to Hero + slow-network CSS 3D fallback
   - 100% Live Editable Studio sync (window.INVITATION_CONFIG / URL / postMessage)
   - Dynamic Royal Wedding Studio Packages, Portfolio & WhatsApp Promo Footer
   ========================================================================== */
(() => {
  'use strict';

  const STUDIO_CFG = window.RWS_INVITATION_CONFIG || {
    mainSiteUrl: '../../',
    studioName: 'Royal Wedding Studio',
    brandTag: 'Luxury Wedding Films, Candid Photography & Royal Albums',
    whatsappNumber: '916350446830',
    packages: [
      ['Classic', '₹15,000', '1 Candid + 1 Traditional · 300+ Edited Photos'],
      ['Signature', '₹18,500', 'Photo Team + Highlight Reel · Same-Day Teaser'],
      ['Premium', '₹21,000', 'Drone Aerials + Cinematic Film · 2 Reels'],
      ['Royal', '₹23,000', 'Full Coverage · 40-Sheet Luxury Album']
    ]
  };

  const cfgRef =
    window.INVITATION_CONFIG ||
    window.BOTANICAL_SAGE_CONFIG ||
    window.BURGUNDY_SWAN_CONFIG ||
    window.LAVENDER_JODHPUR_CONFIG ||
    window.RAJASTHANI_HAVELI_CONFIG ||
    window.RUBY_RIBBON_CONFIG ||
    {};
  window.INVITATION_CONFIG = cfgRef;

  function cleanPhone(v) {
    const n = String(v || '').replace(/\D/g, '');
    if (n.length === 10) return '91' + n;
    return /^\d{11,15}$/.test(n) ? n : '';
  }

  function formatDateDisplay(isoDate) {
    if (!isoDate) return '';
    try {
      const d = new Date(isoDate + (isoDate.length === 10 ? 'T12:00:00' : ''));
      if (isNaN(d.getTime())) return isoDate;
      return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch {
      return isoDate;
    }
  }

  function applyLiveState(st) {
    if (!st || typeof st !== 'object') return;
    const bride = (st.bride || '').trim();
    const groom = (st.groom || '').trim();
    const couple = bride && groom ? `${bride} & ${groom}` : (bride || groom);
    const mono = (st.mono || ((bride[0] || '') + ' & ' + (groom[0] || ''))).trim();
    const dateStr = formatDateDisplay(st.date);
    const venue = (st.venue || '').trim();
    const city = (st.city || '').trim();
    const fullVenue = [venue, city].filter(Boolean).join(', ');
    const mapUrl = (st.map || '').trim() || (fullVenue ? 'https://maps.google.com/?q=' + encodeURIComponent(fullVenue) : '');
    const hostWa = cleanPhone(st.phone);
    const parents = (st.parents || '').trim();
    const note = (st.note || '').trim();
    const mantra = (st.mantra || '').trim();

    if (cfgRef.couple) {
      if (bride) cfgRef.couple.brideFirst = bride;
      if (groom) cfgRef.couple.groomFirst = groom;
    }
    if (bride && 'brideFirst' in cfgRef) cfgRef.brideFirst = bride;
    if (groom && 'groomFirst' in cfgRef) cfgRef.groomFirst = groom;
    if (bride && 'bride' in cfgRef && typeof cfgRef.bride === 'string') cfgRef.bride = bride;
    if (groom && 'groom' in cfgRef && typeof cfgRef.groom === 'string') cfgRef.groom = groom;
    if (hostWa) {
      cfgRef.whatsappNumber = hostWa;
      if (cfgRef.rsvp) cfgRef.rsvp.whatsappNumber = hostWa;
    }

    if (couple) {
      document.querySelectorAll(
        '.hero-names, .bs-hero-names, .bvs-hero-names, .lj-hero-names, .rph-hero-names, .t5-hero-names, .rr-hero-names, .mfs-hero-names, [data-bind="couple"], [data-rws="couple"], h1.couple-names, .couple-title'
      ).forEach(el => {
        if (el.children.length === 0) el.textContent = couple;
      });
      document.querySelectorAll('[data-bind="bride"], [data-rws="bride"], .bride-name, .bride-first').forEach(el => {
        if (bride) el.textContent = bride;
      });
      document.querySelectorAll('[data-bind="groom"], [data-rws="groom"], .groom-name, .groom-first').forEach(el => {
        if (groom) el.textContent = groom;
      });
      const heroH1 = document.querySelector('main h1, .hero h1, section:first-of-type h1');
      if (heroH1 && bride && groom) {
        const spans = heroH1.querySelectorAll('span');
        if (spans.length >= 2 && spans.length <= 3) {
          spans[0].textContent = bride;
          spans[spans.length - 1].textContent = groom;
        } else if (heroH1.children.length === 0) {
          heroH1.textContent = couple;
        }
      }
    }

    if (mono) {
      document.querySelectorAll('.monogram, .wax-monogram, .seal-monogram, [data-bind="monogram"]').forEach(el => {
        el.textContent = mono;
      });
    }

    if (dateStr) {
      const dateLine = city ? `${dateStr.toUpperCase()} • ${city.split(',')[0].toUpperCase()}` : dateStr;
      document.querySelectorAll('.hero-date, .date-line, [data-bind="date"], .wedding-date').forEach(el => {
        el.textContent = dateLine;
      });
    }

    if (venue) {
      document.querySelectorAll('.venue-name, [data-bind="venue"], .venue-title').forEach(el => {
        el.textContent = venue;
      });
    }
    if (fullVenue) {
      document.querySelectorAll('.venue-address, [data-bind="address"]').forEach(el => {
        el.textContent = fullVenue;
      });
    }
    if (mapUrl) {
      document.querySelectorAll('a[href*="maps.google"], a[href*="goo.gl/maps"], a.map-btn, a.directions-btn').forEach(a => {
        a.href = mapUrl;
      });
    }

    if (mantra) {
      document.querySelectorAll('.mantra, .ganesh-mantra, .blessing-hindi').forEach(el => {
        el.textContent = mantra;
      });
    }
    if (parents) {
      document.querySelectorAll('.parents-line, .family-header, .hero-subtitle').forEach(el => {
        el.textContent = parents;
      });
    }
    if (note) {
      document.querySelectorAll('.invitation-note, .letter-body, .family-letter-body').forEach(el => {
        el.textContent = note;
      });
    }

    const customPhotos = [st.photo, st.left, st.right, st.story1, st.story2].filter(p => p && p !== 'sample' && (p.startsWith('data:') || p.startsWith('http') || p.startsWith('blob:')));
    if (customPhotos.length > 0) {
      const galleryImgs = document.querySelectorAll('.gallery img, .keepsake img, .moment img, .polaroid img, .carousel img');
      galleryImgs.forEach((img, idx) => {
        if (customPhotos[idx]) img.src = customPhotos[idx];
      });
    }

    if (Array.isArray(st.events) && st.events.length > 0) {
      const cards = document.querySelectorAll('.event-card, .celebration-card, .scroll-card, .curtain-card, .timeline-item');
      cards.forEach((card, idx) => {
        const ev = st.events[idx];
        if (!ev) return;
        const [evName, evTime, evLoc] = ev;
        const titleEl = card.querySelector('h3, h4, .event-title, .event-name');
        const timeEl = card.querySelector('.event-time, .event-date, time');
        const locEl = card.querySelector('.event-venue, .event-location');
        if (titleEl && evName) titleEl.textContent = evName;
        if (timeEl && evTime) timeEl.textContent = evTime;
        if (locEl && evLoc) locEl.textContent = evLoc;
      });
    }

    if (hostWa) {
      document.querySelectorAll('a[href*="wa.me/"]').forEach(a => {
        if (!a.closest('.rws-studio-promo-footer')) {
          a.href = a.href.replace(/wa\.me\/\d+/, 'wa.me/' + hostWa);
        }
      });
    }

    if (st._studioCfg) {
      Object.assign(STUDIO_CFG, st._studioCfg);
      bindPromoFooter();
    }
  }

  function enhanceVideoOpening() {
    const videos = Array.from(document.querySelectorAll('video'));
    videos.forEach(video => {
      if (video.dataset.rwsEnhanced) return;
      video.dataset.rwsEnhanced = '1';
      video.setAttribute('playsinline', '');
      video.setAttribute('webkit-playsinline', '');
      video.muted = true;
      video.preload = 'metadata';
      video.style.objectFit = 'cover';

      const stage = video.closest('[class*="cover"], [class*="opening"], [class*="gate"], [class*="envelope"], [class*="potli"], [class*="intro"], section, div') || video.parentElement;
      if (!stage) return;

      let dragging = false;
      let startX = 0, startY = 0;
      let triggered = false;

      video.addEventListener('timeupdate', () => {
        if (video.duration && isFinite(video.duration) && video.duration > 0.6) {
          const remaining = video.duration - video.currentTime;
          if (remaining <= 0.5 && !video.dataset.rwsFading) {
            video.dataset.rwsFading = '1';
            stage.style.transition = 'opacity 0.5s ease';
            stage.style.opacity = '0';
          }
        }
      });

      video.addEventListener('error', () => {
        stage.classList.add('rws-video-fallback');
        video.style.display = 'none';
      });

      stage.addEventListener('pointerdown', e => {
        if (triggered) return;
        dragging = true;
        startX = e.clientX;
        startY = e.clientY;
        if (video.readyState === 0) {
          try { video.load(); } catch (_) {}
        }
      }, { passive: true });

      stage.addEventListener('pointermove', e => {
        if (!dragging || triggered) return;
        const dist = Math.hypot(e.clientX - startX, e.clientY - startY);
        if (dist < 10) return;
        const ratio = Math.min(1, dist / 170);
        if (video.duration && isFinite(video.duration) && video.readyState >= 1) {
          video.style.opacity = '1';
          video.style.visibility = 'visible';
          try { video.currentTime = Math.min(video.duration * 0.38, ratio * video.duration * 0.38); } catch (_) {}
        }
        if (ratio >= 0.32) {
          dragging = false;
          triggered = true;
          video.play().catch(() => {});
          stage.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        }
      }, { passive: true });

      stage.addEventListener('pointerup', () => {
        dragging = false;
      }, { passive: true });
    });
  }

  function bindPromoFooter() {
    const existingFooters = document.querySelectorAll(
      'footer.bs-footer, footer.rws-promo-strip, footer.lj-footer, footer.t5-rws-footer, footer.rr-promo-footer, footer.mfs-rws-footer, footer'
    );
    const targetFooter = existingFooters[existingFooters.length - 1];
    if (!targetFooter) return;

    const wa = cleanPhone(STUDIO_CFG.whatsappNumber || STUDIO_CFG.phone || '916350446830');
    const mainSite = STUDIO_CFG.mainSiteUrl || '../../';
    const pkgUrl = mainSite.replace(/\/?$/, '/') + '#packages';
    const portUrl = mainSite.replace(/\/?$/, '/') + '#portfolio';
    const studioName = STUDIO_CFG.studioName || STUDIO_CFG.brand || 'Royal Wedding Studio';
    const pkgs = Array.isArray(STUDIO_CFG.packages) && STUDIO_CFG.packages.length ? STUDIO_CFG.packages : [
      ['Classic', '₹15,000', 'Candid & Traditional Photography'],
      ['Signature', '₹18,500', 'Photo Team & Highlight Reel'],
      ['Premium', '₹21,000', 'Drone Aerials & Cinematic Film'],
      ['Royal', '₹23,000', 'Full Coverage & Luxury Album']
    ];
    const waLink = `https://wa.me/${wa}?text=${encodeURIComponent('Hello ' + studioName + ', I saw your 3D Wedding Invitation and would love to know about your Wedding Packages & availability.')}`;

    targetFooter.classList.add('rws-studio-promo-footer');
    targetFooter.style.marginBottom = '0';
    targetFooter.style.paddingBottom = 'max(28px, env(safe-area-inset-bottom))';

    const oldBar = targetFooter.querySelector('.rws-live-packages-bar');
    if (oldBar) oldBar.remove();

    const bar = document.createElement('div');
    bar.className = 'rws-live-packages-bar';
    bar.style.cssText = 'margin:14px auto 0;max-width:460px;padding:14px 14px 10px;border-radius:14px;background:rgba(255,255,255,0.07);border:1px solid rgba(212,175,55,0.28);backdrop-filter:blur(6px);text-align:center;';
    bar.innerHTML = `
      <div style="font-size:10px;letter-spacing:.18em;text-transform:uppercase;opacity:.82;margin-bottom:8px;">${studioName} · Wedding Packages</div>
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-bottom:12px;">
        ${pkgs.map(([n, p, d]) => `
          <a href="${waLink}" target="_blank" rel="noopener" style="display:block;padding:8px 9px;border-radius:10px;background:rgba(0,0,0,0.16);border:1px solid rgba(212,175,55,0.22);text-decoration:none;color:inherit;text-align:left;">
            <div style="display:flex;justify-content:space-between;align-items:baseline;gap:6px;font-weight:600;font-size:12px;"><span>${n}</span><span style="opacity:.92;">${p}</span></div>
            <div style="font-size:10px;opacity:.75;margin-top:2px;line-height:1.3;">${d}</div>
          </a>
        `).join('')}
      </div>
      <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px;">
        <a href="${pkgUrl}" target="_top" rel="noopener" style="padding:7px 12px;border-radius:999px;border:1px solid rgba(212,175,55,0.45);font-size:11px;font-weight:600;text-decoration:none;color:inherit;">Wedding Packages</a>
        <a href="${portUrl}" target="_top" rel="noopener" style="padding:7px 12px;border-radius:999px;border:1px solid rgba(212,175,55,0.45);font-size:11px;font-weight:600;text-decoration:none;color:inherit;">View Portfolio</a>
        <a href="${waLink}" target="_blank" rel="noopener" style="padding:7px 13px;border-radius:999px;background:linear-gradient(135deg,#c99a3b,#9e6f1e);color:#fff;font-size:11px;font-weight:600;text-decoration:none;">WhatsApp Booking</a>
      </div>
    `;
    targetFooter.appendChild(bar);

    targetFooter.querySelectorAll('a[href*="wa.me/910000012345"], a[href*="wa.me/919876543210"]').forEach(a => {
      a.href = waLink;
    });
  }

  function readUrlState() {
    try {
      const params = new URLSearchParams(location.search);
      const hashParams = new URLSearchParams(location.hash.slice(1));
      const tok = hashParams.get('invite') || params.get('invite');
      if (tok) {
        const bytes = Uint8Array.from(atob(tok.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
        return JSON.parse(new TextDecoder().decode(bytes));
      }
      const obj = {};
      ['bride', 'groom', 'date', 'time', 'venue', 'city', 'phone', 'map', 'parents', 'note', 'mantra', 'mono'].forEach(k => {
        if (params.has(k)) obj[k] = params.get(k);
      });
      return Object.keys(obj).length ? obj : null;
    } catch {
      return null;
    }
  }

  window.addEventListener('message', ev => {
    const data = ev.data;
    if (!data || typeof data !== 'object') return;
    if (data.type === 'rws:update-invite') {
      applyLiveState(data.state);
    } else if (data.type === 'rws:replay-opening') {
      location.reload();
    } else if (data.type === 'rws:jump-studio') {
      const f = document.querySelector('.rws-studio-promo-footer');
      if (f) f.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  function boot() {
    ensureCleanOpeningCover();
    enhanceVideoOpening();
    bindPromoFooter();
    const urlState = readUrlState();
    if (urlState) applyLiveState(urlState);
    setTimeout(enhanceVideoOpening, 800);
    if (window.parent !== window) {
      try { window.parent.postMessage({ type: 'rws:template-ready' }, location.origin === 'null' ? '*' : location.origin); } catch (_) {}
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(boot, 60));
  } else {
    setTimeout(boot, 60);
  }
})();
