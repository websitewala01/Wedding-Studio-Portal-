(() => {
  const DATES_KEY = 'rws.bookedDates.v1';

  const BASE_PACKAGES = [
    { id: 'Classic — ₹15,000', name: 'Classic', price: 15000 },
    { id: 'Signature — ₹17,000', name: 'Signature', price: 17000 },
    { id: 'Premium — ₹19,000', name: 'Premium', price: 19000 },
    { id: 'Royal — ₹23,000', name: 'Royal', price: 23000 }
  ];

  const ADDONS = [
    { id: 'prewed', name: 'Pre-Wedding Photo & Film', price: 8000 },
    { id: 'extraday', name: 'Additional Celebration Day', price: 7000 },
    { id: 'drone', name: 'Aerial Drone Cinematography', price: 5000 },
    { id: 'sameday', name: 'Same-Day Highlight Reel', price: 4000 },
    { id: 'album', name: 'Extra Luxury Printed Album', price: 6000 }
  ];

  const fmtINR = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

  function readDates() {
    try {
      const raw = localStorage.getItem(DATES_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch { return {}; }
  }

  function writeDates(map) {
    try { localStorage.setItem(DATES_KEY, JSON.stringify(map)); } catch {}
    if (window.studioFirebase && typeof window.studioFirebase.saveAvailability === 'function') {
      try { window.studioFirebase.saveAvailability(map); } catch {}
    }
  }

  // Expose lightweight API for Admin & future Firestore sync
  window.RWSPhase1B = {
    getBookedDates: readDates,
    setDateStatus(iso, status) {
      const map = readDates();
      if (!status || status === 'available') delete map[iso];
      else map[iso] = status;
      writeDates(map);
      document.dispatchEvent(new CustomEvent('rws:availability-change', { detail: map }));
      return map;
    }
  };

  function initPackageBuilder() {
    const root = document.getElementById('rws-package-builder');
    if (!root) return;

    let selectedBase = BASE_PACKAGES[1]; // Signature default
    const selectedAddons = new Set();

    const baseRow = root.querySelector('#rws-p1b-base-row');
    const addonGrid = root.querySelector('#rws-p1b-addons');
    const sumList = root.querySelector('#rws-p1b-sum-list');
    const totalEl = root.querySelector('#rws-p1b-total-val');
    const reserveBtn = root.querySelector('#rws-p1b-reserve-btn');
    const waBtn = root.querySelector('#rws-p1b-wa-btn');

    function buildSummaryText() {
      const addonItems = ADDONS.filter(a => selectedAddons.has(a.id));
      const total = selectedBase.price + addonItems.reduce((s, a) => s + a.price, 0);
      const addonNames = addonItems.length ? addonItems.map(a => `${a.name} (+${fmtINR(a.price)})`).join(', ') : 'No add-ons';
      return {
        base: selectedBase,
        addonItems,
        total,
        notes: `Custom Estimate: ${selectedBase.name} Wedding (${fmtINR(selectedBase.price)}) | Add-ons: ${addonNames} | Estimated Total: ${fmtINR(total)}`
      };
    }

    function render() {
      baseRow.innerHTML = '';
      for (const pkg of BASE_PACKAGES) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'rws-p1b-base-btn';
        b.setAttribute('aria-pressed', String(pkg.id === selectedBase.id));
        b.innerHTML = `<span class="rws-p1b-base-name">${pkg.name}</span><span class="rws-p1b-base-price">${fmtINR(pkg.price)}</span>`;
        b.onclick = () => { selectedBase = pkg; render(); };
        baseRow.appendChild(b);
      }

      addonGrid.innerHTML = '';
      for (const ad of ADDONS) {
        const active = selectedAddons.has(ad.id);
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'rws-p1b-addon';
        b.setAttribute('aria-pressed', String(active));
        b.innerHTML = `
          <span class="rws-p1b-addon-left">
            <span class="rws-p1b-check" aria-hidden="true">${active ? '✓' : ''}</span>
            <span class="rws-p1b-addon-name">${ad.name}</span>
          </span>
          <span class="rws-p1b-addon-price">+${fmtINR(ad.price)}</span>`;
        b.onclick = () => {
          if (selectedAddons.has(ad.id)) selectedAddons.delete(ad.id);
          else selectedAddons.add(ad.id);
          render();
        };
        addonGrid.appendChild(b);
      }

      const summary = buildSummaryText();
      sumList.innerHTML = `<li><span>${summary.base.name} Wedding Package</span><strong>${fmtINR(summary.base.price)}</strong></li>` +
        summary.addonItems.map(a => `<li><span>${a.name}</span><strong>+${fmtINR(a.price)}</strong></li>`).join('');
      totalEl.textContent = fmtINR(summary.total);
    }

    function prefillForms(summary) {
      const bkPkg = document.getElementById('bk-package');
      const bkNotes = document.getElementById('bk-notes');
      const drPkg = document.getElementById('dr-package');
      const drNotes = document.getElementById('dr-notes');
      if (bkPkg) bkPkg.value = summary.base.id;
      if (drPkg) drPkg.value = summary.base.id;
      if (bkNotes) bkNotes.value = summary.notes;
      if (drNotes) drNotes.value = summary.notes;
    }

    if (reserveBtn) {
      reserveBtn.addEventListener('click', () => {
        const summary = buildSummaryText();
        prefillForms(summary);
        const drawerTrigger = document.getElementById('nav-book-drawer-btn');
        if (drawerTrigger) {
          drawerTrigger.click();
        } else {
          document.getElementById('book')?.scrollIntoView({ behavior: 'smooth' });
        }
      });
    }

    if (waBtn) {
      waBtn.addEventListener('click', () => {
        const summary = buildSummaryText();
        prefillForms(summary);
        const crm = window.RWSBookingCRM;
        const settings = crm && typeof crm.getSettings === 'function' ? crm.getSettings() : null;
        if (settings && settings.whatsappNumber) {
          const msg = `${settings.whatsappMessagePrefix || 'Namaste Royal Wedding Studio!'}\n${summary.notes}`;
          window.open(`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
        } else {
          const drawerTrigger = document.getElementById('nav-book-drawer-btn');
          if (drawerTrigger) drawerTrigger.click();
          if (typeof window.showToast === 'function') {
            window.showToast('Custom plan prefilled! Add your details to reserve your date.');
          }
        }
      });
    }

    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initPackageBuilder();
      
    });
  } else {
    initPackageBuilder();
    
  }
})();
