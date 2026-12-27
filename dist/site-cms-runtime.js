(() => {
  const KEY = 'rws.siteContent.v1';

  const DEFAULTS = {
    brand: {
      studioName: 'Royal Wedding Studio',
      availabilityText: 'Booking 2026–27',
      bookCtaLabel: 'Book a date',
      logoUrl: ''
    },
    hero: {
      eyebrow: 'The World Through Our Lens',
      headline: 'Where Your Forever Begins in Frames',
      tagline: 'Different moments. One storyteller.',
      primaryCta: 'Explore Gallery',
      secondaryCta: 'Enquire Now'
    },
    gallery: {
      heading: 'Four days, one story',
      hint: 'Tap any collection to see photos from our cameras.',
      ritual1: 'Haldi',
      ritual2: 'Mehendi',
      ritual3: 'Sangeet',
      ritual4: 'Wedding'
    },
    albums: {
      kicker: 'Wedding album',
      heading: 'Your Wedding Album',
      subtitle: 'Flip through handcrafted luxury spreads designed to preserve every emotion.'
    },
    films: {
      kicker: 'Wedding films',
      heading: 'Watch our wedding videos',
      subtitle: 'Choose a wedding, haldi or sangeet video and tap play to watch.',
      reelsHeading: 'Wedding Reels'
    },
    packages: {
      kicker: 'Pricing',
      heading: 'Wedding Packages',
      subtitle: 'Transparent pricing tailored for intimate ceremonies to grand multi-day celebrations.',
      tiers: [
        { name: 'Classic', price: '₹15,000', summary: 'Essential photography coverage for intimate single-day celebrations.' },
        { name: 'Signature', price: '₹17,000', summary: 'Complete photo and highlight reel coverage for your main wedding day.' },
        { name: 'Premium', price: '₹19,000', summary: 'Expanded multi-event wedding storytelling with luxury album design.' },
        { name: 'Royal', price: '₹23,000', summary: 'Full cinema, candid photography, drone coverage, and heirloom album.' }
      ]
    },
    selection: {
      kicker: 'Photo selection',
      heading: 'Choose Photos for Your Album',
      freelanceKicker: 'Other shoots',
      freelanceHeading: 'Freelance Reels',
      tab1: 'Car/Bike/Vehicle Buying Reel',
      tab2: 'Home/Property Buying Reels',
      tab3: 'Birthday & Music Video Shoots'
    },
    booking: {
      kicker: '07 — Reserve Your Date',
      heading: 'Let’s Create Something Unforgettable',
      lead: 'Share your celebration dates, venue, or freelance reel idea. Our team will respond with availability and a tailored plan.',
      locationLine: 'Jaipur & Udaipur, Rajasthan, India',
      destinationLine: 'Available for Destination Weddings Worldwide',
      drawerKicker: 'Quick Enquiry',
      drawerTitle: 'Reserve Your Date',
      drawerLead: 'Share your dates, city, or celebration vision — we’ll respond with availability and a tailored plan.'
    },
    aboutFooter: {
      name1:'', name2:'', name3:'', name4:'', name5:'', name6:'',
      photo1:'', photo2:'', photo3:'', photo4:'', photo5:'', photo6:'',
      aboutHeadline: 'Meet Your Storytellers',
      aboutLocation: 'Rajasthan, India',
      crewHeading: 'Meet The Crew',
      gearHeading: 'Our Cameras & Editing Software',
      footerKicker: 'Wedding Photography & Cinema',
      footerHeadline: 'Let’s tell your story.',
      instagramUrl: '',
      youtubeUrl: '',
      phoneText: '+91 63504 46830',
      emailText: ''
    },
    media: {
      haldiImg: '',
      mehendiImg: '',
      sangeetImg: '',
      weddingImg: ''
    }
  };

  function deepMerge(base, override) {
    if (!override || typeof override !== 'object') return structuredClone(base);
    const out = Array.isArray(base) ? base.map((item, i) => (
      typeof item === 'object' && item !== null ? deepMerge(item, override[i]) : (override[i] ?? item)
    )) : { ...base };
    if (!Array.isArray(base)) {
      for (const k of Object.keys(base)) {
        if (override[k] === undefined || override[k] === null) continue;
        if (typeof base[k] === 'object' && base[k] !== null && !Array.isArray(base[k])) {
          out[k] = deepMerge(base[k], override[k]);
        } else if (Array.isArray(base[k]) && Array.isArray(override[k])) {
          out[k] = override[k].map(item => (typeof item === 'object' && item !== null ? { ...item } : item));
        } else {
          out[k] = override[k];
        }
      }
    }
    return out;
  }

  function loadRaw() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function load() {
    return deepMerge(DEFAULTS, loadRaw());
  }

  function save(data) {
    const merged = deepMerge(DEFAULTS, data);
    try {
      localStorage.setItem(KEY, JSON.stringify(merged));
    } catch {}
    if (window.studioFirebase?.siteContent?.save) {
      Promise.resolve(window.studioFirebase.siteContent.save(merged)).catch(() => {});
    }
    window.dispatchEvent(new CustomEvent('rws:site-cms-updated', { detail: merged }));
    return merged;
  }

  function reset() {
    try { localStorage.removeItem(KEY); } catch {}
    const fresh = structuredClone(DEFAULTS);
    window.dispatchEvent(new CustomEvent('rws:site-cms-updated', { detail: fresh }));
    return fresh;
  }

  function safeUrl(raw, allowedHosts, allowDataImage = false) {
    if (typeof raw !== 'string') return '';
    const v = raw.trim();
    if (!v) return '';
    if (allowDataImage && /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v)) return v;
    try {
      const u = new URL(v, location.origin);
      if (u.protocol !== 'https:' && !(allowDataImage && u.protocol === 'http:' && u.origin === location.origin)) return '';
      if (allowedHosts && !allowedHosts.some(h => u.hostname === h || u.hostname.endsWith('.' + h))) return '';
      return u.href;
    } catch { return ''; }
  }

  function setText(el, value) {
    if (!el || typeof value !== 'string' || !value.trim()) return;
    el.textContent = value;
  }

  function setSectionKickerAndHeading(sectionId, kicker, heading, subtitle) {
    const sec = document.getElementById(sectionId);
    if (!sec) return;
    if (kicker && kicker.trim()) {
      const kEl = sec.querySelector('span.uppercase, .studio-kicker');
      if (kEl) kEl.textContent = kicker;
    }
    if (heading && heading.trim()) {
      const hEl = sec.querySelector('h2');
      if (hEl) hEl.textContent = heading;
    }
    if (subtitle && subtitle.trim()) {
      const pEl = sec.querySelector('p');
      if (pEl) pEl.textContent = subtitle;
    }
  }

  function apply(customData) {
    const raw = customData || loadRaw();
    if (!raw) return; // Keep pristine built-in HTML when no custom overrides exist
    const c = deepMerge(DEFAULTS, raw);

    // 1. Brand & Navbar
    if (c.brand.studioName) {
      document.querySelectorAll('#studio-brand-name, [data-studio-brand]').forEach(el => {
        el.textContent = c.brand.studioName;
      });
    }
    if (c.brand.availabilityText) {
      document.querySelectorAll('.rws-avail-label').forEach(el => {
        el.textContent = c.brand.availabilityText;
      });
    }
    if (c.brand.bookCtaLabel) {
      const ctaSpan = document.querySelector('#nav-book-drawer-btn span');
      if (ctaSpan) ctaSpan.textContent = c.brand.bookCtaLabel;
    }
    const safeLogo = safeUrl(c.brand.logoUrl, null, true);
    if (safeLogo) {
      document.querySelectorAll('img[data-studio-logo]').forEach(img => {
        img.src = safeLogo;
      });
    }

    // 2. Hero (Style B)
    setText(document.getElementById('sb-eyebrow'), c.hero.eyebrow);
    setText(document.getElementById('sb-headline'), c.hero.headline);
    setText(document.getElementById('sb-tagline'), c.hero.tagline);
    setText(document.querySelector('#hero .sb-btn-primary, #hero [data-sb-gallery]'), c.hero.primaryCta);
    setText(document.querySelector('#hero .sb-btn-secondary, #hero [data-sb-enquire]'), c.hero.secondaryCta);

    // 3. Photography Gallery
    setText(document.getElementById('photos-heading'), c.gallery.heading);
    setText(document.querySelector('#portfolio .collection-hint'), c.gallery.hint);
    const ritualCards = document.querySelectorAll('.story-gallery .ritual-card');
    const ritualNames = [c.gallery.ritual1, c.gallery.ritual2, c.gallery.ritual3, c.gallery.ritual4];
    const ritualImgs = [c.media.haldiImg, c.media.mehendiImg, c.media.sangeetImg, c.media.weddingImg];
    ritualCards.forEach((card, position) => {
      const idx=position-(ritualCards.length===6?2:0);
      const cover=card.querySelector('img');
      if(cover){const initial=cover.getAttribute('src');cover.onerror=()=>{cover.onerror=null;cover.src=initial}}
      if(idx<0)return;
      const label = card.querySelector('h3, .ritual-title, strong');
      if (label && ritualNames[idx]) label.textContent = ritualNames[idx];
      const img = card.querySelector('img');
      const safeImg = safeUrl(ritualImgs[idx], null, true);
      if (img && safeImg) img.src = safeImg;
    });

    // 4. Albums & Films
    setSectionKickerAndHeading('albums', c.albums.kicker, c.albums.heading, c.albums.subtitle);
    setSectionKickerAndHeading('films', c.films.kicker, c.films.heading, c.films.subtitle);
    const reelsH3 = document.querySelector('#films h3');
    if (reelsH3 && c.films.reelsHeading) reelsH3.textContent = c.films.reelsHeading;

    // 5. Packages & Pricing (Full Admin Add / Edit / Delete CRUD)
    setSectionKickerAndHeading('packages', c.packages.kicker, c.packages.heading, c.packages.subtitle);
    const pkgGrid = document.getElementById('packages-grid');
    if (pkgGrid && Array.isArray(c.packages.tiers) && c.packages.tiers.length) {
      const escHtml = (s) => String(s || '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
      pkgGrid.innerHTML = c.packages.tiers.map((tier, idx) => {
        const featured = Boolean(tier.featured || idx === 1);
        const features = Array.isArray(tier.features) && tier.features.length
          ? tier.features
          : [tier.summary || 'Full wedding photography & cinema coverage'];
        return `
          <div class="tilt-card rounded-3xl p-6 sm:p-7 flex flex-col justify-between border ${featured ? 'bg-obsidian text-porcelain border-champagne/60 shadow-2xl' : 'bg-white text-obsidian border-obsidian/10 shadow-sm'}">
            <div>
              <div class="flex items-center justify-between">
                <span class="font-display text-xs uppercase tracking-[0.2em] ${featured ? 'text-champagne' : 'text-bronze'}">${escHtml(tier.name)}</span>
                ${featured ? '<span class="px-2.5 py-0.5 rounded-full bg-champagne text-obsidian text-[10px] font-bold uppercase tracking-wider">Popular</span>' : ''}
              </div>
              <div class="mt-4 font-editorial text-4xl font-light">${escHtml(tier.price)}</div>
              <p class="mt-1 text-xs ${featured ? 'text-porcelain/65' : 'text-obsidian/60'}">${escHtml(tier.summary || '')}</p>
              <ul class="mt-6 space-y-2.5 text-xs sm:text-sm ${featured ? 'text-porcelain/85' : 'text-obsidian/80'}">
                ${features.map(ft => `<li class="flex items-start gap-2"><span>✓</span><span>${escHtml(ft)}</span></li>`).join('')}
              </ul>
            </div>
            <button type="button" data-select-pkg="${escHtml(tier.name)} — ${escHtml(tier.price)}" class="magnetic-btn mt-8 w-full py-3 rounded-full text-xs font-semibold transition ${featured ? 'bg-champagne text-obsidian hover:bg-sand' : 'bg-obsidian text-porcelain hover:bg-bronze'}">
              Choose ${escHtml(tier.name)}
            </button>
          </div>`;
      }).join('');
      pkgGrid.querySelectorAll('[data-select-pkg]').forEach(btn => {
        btn.addEventListener('click', () => {
          const sel = document.getElementById('bk-package');
          if (sel) sel.value = btn.dataset.selectPkg;
          document.getElementById('book')?.scrollIntoView({ behavior: 'smooth' });
        });
      });
    }
    // Sync booking form package dropdowns dynamically
    ['bk-package', 'dr-package'].forEach(selId => {
      const sel = document.getElementById(selId);
      if (!sel || !Array.isArray(c.packages.tiers)) return;
      const keepReels = Array.from(sel.options).filter(o => /Reel|Pre-Wedding|Custom/i.test(o.value));
      sel.innerHTML = '';
      c.packages.tiers.forEach(tier => {
        if (!tier?.name) return;
        const opt = document.createElement('option');
        opt.value = `${tier.name} — ${tier.price || ''}`.trim();
        opt.textContent = `${tier.name} Wedding — ${tier.price || ''}`.trim();
        sel.appendChild(opt);
      });
      keepReels.forEach(o => sel.appendChild(o));
    });

    // 6. Photo Selection & Freelance Reels
    setSectionKickerAndHeading('select-photos', c.selection.kicker, c.selection.heading, null);
    setSectionKickerAndHeading('freelance', c.selection.freelanceKicker, c.selection.freelanceHeading, null);
    const fTabs = document.querySelectorAll('.freelance-tab-btn');
    const tabLabels = [c.selection.tab1, c.selection.tab2, c.selection.tab3];
    fTabs.forEach((btn, idx) => {
      if (tabLabels[idx]) btn.textContent = tabLabels[idx];
    });

    // 7. Booking & Slide-Over Enquiry Drawer
    setSectionKickerAndHeading('book', c.booking.kicker, c.booking.heading, c.booking.lead);
    const bookMetaSpans = document.querySelectorAll('#book .border-t span');
    if (bookMetaSpans[0] && c.booking.locationLine) bookMetaSpans[0].textContent = c.booking.locationLine;
    if (bookMetaSpans[1] && c.booking.destinationLine) bookMetaSpans[1].textContent = c.booking.destinationLine;
    setText(document.querySelector('#enquiry-drawer .rws-enquiry-kicker'), c.booking.drawerKicker);
    setText(document.getElementById('enquiry-drawer-title'), c.booking.drawerTitle);
    setText(document.querySelector('#enquiry-drawer .rws-enquiry-lead'), c.booking.drawerLead);

    // 8. About & Footer
    const aboutH1 = document.querySelector('#about-page h1');
    if (aboutH1 && c.aboutFooter.aboutHeadline) aboutH1.textContent = c.aboutFooter.aboutHeadline;
    setText(document.getElementById('about-studio-location'), c.aboutFooter.aboutLocation);
    const aboutH2s = document.querySelectorAll('#about-page h2');
    if (aboutH2s[1] && c.aboutFooter.crewHeading) aboutH2s[1].textContent = c.aboutFooter.crewHeading;
    if (aboutH2s[2] && c.aboutFooter.gearHeading) aboutH2s[2].textContent = c.aboutFooter.gearHeading;

    const footerKicker = document.querySelector('#studio-footer .studio-kicker');
    if (footerKicker && c.aboutFooter.footerKicker) footerKicker.textContent = c.aboutFooter.footerKicker;
    const footerH2 = document.querySelector('#studio-footer h2');
    if (footerH2 && c.aboutFooter.footerHeadline) footerH2.textContent = c.aboutFooter.footerHeadline;

    const safeIg = safeUrl(c.aboutFooter.instagramUrl, ['instagram.com']);
    if (safeIg) {
      document.querySelectorAll('a[data-social-instagram], a[href*="instagram.com"]').forEach(a => {
        if (!a.closest('.reel-inline-instagram')) a.href = safeIg;
      });
    }
    const safeYt = safeUrl(c.aboutFooter.youtubeUrl, ['youtube.com', 'youtu.be']);
    if (safeYt) {
      document.querySelectorAll('a[data-social-youtube]').forEach(a => {
        a.href = safeYt;
      });
    }
  }

  function exportJSON() {
    return JSON.stringify(load(), null, 2);
  }

  function importJSON(jsonText) {
    const parsed = JSON.parse(jsonText);
    return save(parsed);
  }

  window.RWSSiteCMS = {
    KEY,
    DEFAULTS,
    load,
    save,
    reset,
    apply,
    exportJSON,
    importJSON
  };

  function boot() {
    apply();
    // Re-apply once after dynamic grids (#packages-grid) finish mounting
    setTimeout(() => apply(), 160);
    // Optional cloud hydration if Firebase exposes siteContent.load
    if (window.studioFirebase?.siteContent?.load) {
      Promise.resolve(window.studioFirebase.siteContent.load())
        .then(remote => {
          if (remote && typeof remote === 'object') {
            try { localStorage.setItem(KEY, JSON.stringify(deepMerge(DEFAULTS, remote))); } catch {}
            apply(remote);
          }
        })
        .catch(() => {});
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.addEventListener('storage', (e) => {
    if (e.key === KEY) apply();
  });
})();
