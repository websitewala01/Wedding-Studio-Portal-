(() => {
  const SETTINGS_KEY = 'rws.bookingContact.v1';
  const INQUIRIES_KEY = 'rws.inquiries.v1';
  const DEFAULT_SETTINGS = {
    whatsappNumber: '916350446830',
    studioCity: 'Rajasthan, India',
    whatsappMessagePrefix: 'Namaste Royal Wedding Studio! I just submitted a booking inquiry:',
    whatsappEnabled: true,
    updatedAt: null
  };

  function cleanPhone(raw) {
    return String(raw || '').replace(/[^\d]/g, '').slice(0, 15);
  }

  function readLocal(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v ? JSON.parse(v) : fallback;
    } catch { return fallback; }
  }

  function writeLocal(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  }

  function getSettings() {
    const saved = readLocal(SETTINGS_KEY, null);
    if(saved&&!saved.phone25){saved.phone25=true;saved.whatsappNumber=DEFAULT_SETTINGS.whatsappNumber;writeLocal(SETTINGS_KEY,saved)}
    return Object.assign({}, DEFAULT_SETTINGS, saved || {});
  }

  async function saveSettings(next) {
    const current = getSettings();
    const cleaned = {
      whatsappNumber: cleanPhone(next.whatsappNumber ?? current.whatsappNumber),
      studioCity: String(next.studioCity ?? current.studioCity).trim().slice(0, 100),
      whatsappMessagePrefix: String(next.whatsappMessagePrefix ?? current.whatsappMessagePrefix).trim().slice(0, 240),
      whatsappEnabled: Boolean(next.whatsappEnabled ?? current.whatsappEnabled),
      updatedAt: new Date().toISOString()
    };
    writeLocal(SETTINGS_KEY, {...cleaned,phone25:true});
    // Sync with Firestore siteSettings/bookingContact when live Firebase helper is attached
    if (window.studioFirebase?.bookingContact?.save) {
      await window.studioFirebase.bookingContact.save(cleaned);
    }
    window.dispatchEvent(new CustomEvent('rws:booking-settings-updated', { detail: cleaned }));
    return cleaned;
  }

  function listInquiries() {
    const list = readLocal(INQUIRIES_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function saveInquiriesLocal(list) {
    writeLocal(INQUIRIES_KEY, list);
    window.dispatchEvent(new CustomEvent('rws:inquiries-updated', { detail: list }));
  }

  function makeRefId() {
    const yr = new Date().getFullYear();
    const num = Math.floor(1000 + Math.random() * 9000);
    return `RWS-${yr}-${num}`;
  }

  async function submitInquiry(payload) {
    const lead = {
      id: 'inq_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      refId: makeRefId(),
      name: String(payload.name || '').trim().slice(0, 120),
      phone: String(payload.phone || '').trim().slice(0, 30),
      eventDate: String(payload.eventDate || '').trim().slice(0, 20),
      packageName: String(payload.packageName || '').trim().slice(0, 120),
      notes: String(payload.notes || '').trim().slice(0, 1000),
      source: String(payload.source || 'website').slice(0, 40),
      status: 'new',
      adminNotes: '',
      createdAt: new Date().toISOString(),
      syncedToCloud: false
    };
    if (window.studioFirebase?.inquiries?.create) {
      try {
        const cloudId = await window.studioFirebase.inquiries.create(lead);
        if (cloudId) { lead.id = cloudId; lead.syncedToCloud = true; }
      } catch (err) {
        console.warn('Firestore inquiry sync deferred:', err);
      }
    }
    const list = listInquiries();
    list.unshift(lead);
    saveInquiriesLocal(list);
    return lead;
  }

  async function updateInquiry(id, patch) {
    const list = listInquiries();
    const idx = list.findIndex(item => item.id === id);
    if (idx === -1) return null;
    const allowed = {};
    if (typeof patch.status === 'string') allowed.status = patch.status;
    if (typeof patch.adminNotes === 'string') allowed.adminNotes = patch.adminNotes.slice(0, 1000);
    list[idx] = Object.assign({}, list[idx], allowed, { updatedAt: new Date().toISOString() });
    saveInquiriesLocal(list);
    if (window.studioFirebase?.inquiries?.update) {
      try { await window.studioFirebase.inquiries.update(id, allowed); } catch {}
    }
    return list[idx];
  }

  async function deleteInquiry(id) {
    const list = listInquiries().filter(item => item.id !== id);
    saveInquiriesLocal(list);
    if (window.studioFirebase?.inquiries?.remove) {
      try { await window.studioFirebase.inquiries.remove(id); } catch {}
    }
  }

  function buildStudioWhatsAppUrl(lead) {
    const cfg = getSettings();
    if (!cfg.whatsappEnabled || !cfg.whatsappNumber || cfg.whatsappNumber.length < 8) return '';
    const lines = [
      cfg.whatsappMessagePrefix || DEFAULT_SETTINGS.whatsappMessagePrefix,
      `Ref: ${lead.refId}`,
      `Name: ${lead.name}`,
      lead.eventDate ? `Event Date: ${lead.eventDate}` : '',
      lead.packageName ? `Package: ${lead.packageName}` : '',
      lead.notes ? `Details: ${lead.notes}` : ''
    ].filter(Boolean).join('\n');
    const studioPhone = cfg.whatsappNumber.length === 10 ? '91' + cfg.whatsappNumber : cfg.whatsappNumber;
    return `https://wa.me/${studioPhone}?text=${encodeURIComponent(lines)}`;
  }

  function buildClientReplyWhatsAppUrl(lead) {
    const clientDigits = cleanPhone(lead.phone);
    if (!clientDigits || clientDigits.length < 8) return '';
    const phone = clientDigits.length === 10 ? '91' + clientDigits : clientDigits;
    const msg = `Namaste ${lead.name}! Thank you for reaching out to Royal Wedding Studio (${lead.refId}) for ${lead.packageName || 'your celebration'}${lead.eventDate ? ' on ' + lead.eventDate : ''}. We would love to share availability and a tailored plan with you.`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
  }

  // Render booking confirmation modal/banner with optional 1-click WhatsApp handoff
  function showConfirmationCard(lead) {
    let modal = document.getElementById('rws-confirm-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'rws-confirm-modal';
      modal.className = 'rws-confirm-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.innerHTML = `
        <div class="rws-confirm-backdrop" data-close-confirm></div>
        <div class="rws-confirm-card">
          <button type="button" class="rws-confirm-close" data-close-confirm aria-label="Close">×</button>
          <p class="rws-confirm-kicker">Inquiry Saved · <span data-ref></span></p>
          <h3 class="rws-confirm-title font-editorial">Thank you, <span data-name></span></h3>
          <p class="rws-confirm-summary" data-summary></p>
          <div class="rws-confirm-actions">
            <a href="#" target="_blank" rel="noopener noreferrer" class="rws-wa-btn" data-wa-link hidden>
              <span>Confirm on WhatsApp</span>
              <span aria-hidden="true">↗</span>
            </a>
            <button type="button" class="rws-confirm-done" data-close-confirm>Done</button>
          </div>
          <p class="rws-confirm-hint" data-hint></p>
        </div>
      `;
      document.body.appendChild(modal);
      modal.addEventListener('click', (e) => {
        if (e.target.closest('[data-close-confirm]')) modal.classList.remove('is-open');
      });
    }
    const waUrl = buildStudioWhatsAppUrl(lead);
    modal.querySelector('[data-ref]').textContent = lead.refId;
    modal.querySelector('[data-name]').textContent = lead.name || 'Guest';
    modal.querySelector('[data-summary]').textContent =
      `Your request for ${lead.packageName || 'our studio services'}${lead.eventDate ? ' (' + lead.eventDate + ')' : ''} has been saved to our studio desk.`;
    const waEl = modal.querySelector('[data-wa-link]');
    const hintEl = modal.querySelector('[data-hint]');
    if (waUrl) {
      waEl.href = waUrl;
      waEl.hidden = false;
      hintEl.textContent = 'Tap WhatsApp for an instant priority reply from our studio team.';
    } else {
      waEl.hidden = true;
      hintEl.textContent = 'Our studio team will contact you shortly on the phone number provided. (Admin can enable 1-click WhatsApp in Studio Settings.)';
    }
    modal.classList.add('is-open');
  }

  // Sync studio city display in #book section & About page if configured
  function applyCityDisplay(cfg) {
    if (!cfg.studioCity) return;
    document.querySelectorAll('[data-studio-city]').forEach(el => {
      el.textContent = cfg.studioCity;
    });
  }

  window.rwsBookingCRM = {
    getSettings,
    saveSettings,
    listInquiries,
    submitInquiry,
    updateInquiry,
    deleteInquiry,
    buildStudioWhatsAppUrl,
    buildClientReplyWhatsAppUrl,
    showConfirmationCard
  };

  window.addEventListener('rws:booking-settings-updated', (e) => applyCityDisplay(e.detail));

  // Wire both #booking-form and #drawer-booking-form cleanly on DOMContentLoaded (capturing phase to persist before legacy handlers)
  document.addEventListener('DOMContentLoaded', () => {
    applyCityDisplay(getSettings());
    // Sync from Firestore on load when live
    if (window.studioFirebase?.bookingContact?.read) {
      window.studioFirebase.bookingContact.read().then((remote) => {
        if (remote) {
          writeLocal(SETTINGS_KEY, Object.assign({}, DEFAULT_SETTINGS, remote));
          applyCityDisplay(getSettings());
        }
      }).catch(() => {});
    }

    const forms = [
      { id: 'booking-form', source: 'homepage-section', name: 'bk-name', phone: 'bk-phone', date: 'bk-date', pkg: 'bk-package', notes: 'bk-notes' },
      { id: 'drawer-booking-form', source: 'enquiry-drawer', name: 'dr-name', phone: 'dr-phone', date: 'dr-date', pkg: 'dr-package', notes: 'dr-notes' }
    ];

    forms.forEach((f) => {
      const formEl = document.getElementById(f.id);
      if (!formEl) return;
      formEl.addEventListener('submit', async (e) => {
        const name = (document.getElementById(f.name)?.value || '').trim();
        const phone = (document.getElementById(f.phone)?.value || '').trim();
        const eventDate = (document.getElementById(f.date)?.value || '').trim();
        const packageName = (document.getElementById(f.pkg)?.value || '').trim();
        const notes = (document.getElementById(f.notes)?.value || '').trim();
        if (!name) return;
        const lead = await submitInquiry({ name, phone, eventDate, packageName, notes, source: f.source });
        showConfirmationCard(lead);
      }, true);
    });
  });
})();
