(() => {
  const FAQ_KEY = 'rws.faqs.v1';
  const faqRoot = document.getElementById('faq');
  if (!faqRoot) return;
  const listEl = faqRoot.querySelector('.rws-faq-list');

  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function readDomDefaults() {
    if (!listEl) return [];
    return Array.from(listEl.querySelectorAll('.rws-faq-item')).map((item, idx) => ({
      id: 'faq-' + (idx + 1),
      q: (item.querySelector('.rws-faq-q')?.textContent || '').trim(),
      a: (item.querySelector('.rws-faq-answer')?.textContent || '').trim()
    })).filter(x => x.q);
  }

  const DEFAULTS = readDomDefaults();

  function loadFaqs() {
    try {
      const raw = localStorage.getItem(FAQ_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return DEFAULTS.map(x => ({ ...x }));
  }

  function saveFaqs(items) {
    try { localStorage.setItem(FAQ_KEY, JSON.stringify(items)); } catch {}
    renderFaqs(items);
    window.dispatchEvent(new CustomEvent('rws:faqs-updated', { detail: items }));
    return items;
  }

  function bindAccordion() {
    const items = Array.from(faqRoot.querySelectorAll('.rws-faq-item'));
    items.forEach((item) => {
      const btn = item.querySelector('.rws-faq-trigger');
      const panel = item.querySelector('.rws-faq-panel');
      if (!btn || !panel) return;
      btn.onclick = () => {
        const willOpen = btn.getAttribute('aria-expanded') !== 'true';
        items.forEach((other) => {
          if (other === item) return;
          const ob = other.querySelector('.rws-faq-trigger');
          other.classList.remove('is-open');
          if (ob) ob.setAttribute('aria-expanded', 'false');
        });
        item.classList.toggle('is-open', willOpen);
        btn.setAttribute('aria-expanded', String(willOpen));
      };
    });
  }

  function renderFaqs(items) {
    if (!listEl) return;
    listEl.innerHTML = items.map((f, i) => `
      <div class="rws-faq-item${i === 0 ? ' is-open' : ''}">
        <button type="button" class="rws-faq-trigger" aria-expanded="${i === 0 ? 'true' : 'false'}">
          <span class="rws-faq-q">${esc(f.q)}</span>
          <span class="rws-faq-plus" aria-hidden="true"></span>
        </button>
        <div class="rws-faq-panel"><div class="rws-faq-panel-inner">
          <p class="rws-faq-answer">${esc(f.a)}</p>
        </div></div>
      </div>`).join('');
    bindAccordion();
  }

  window.RWSFaqAdmin = {
    render:renderFaqs,list: loadFaqs,
    add(q, a) {
      const items = loadFaqs();
      items.push({ id: 'faq_' + Date.now(), q: String(q || '').trim(), a: String(a || '').trim() });
      return saveFaqs(items);
    },
    update(id, q, a) {
      const items = loadFaqs().map(f => f.id === id ? { ...f, q: String(q || '').trim(), a: String(a || '').trim() } : f);
      return saveFaqs(items);
    },
    remove(id) {
      const items = loadFaqs().filter(f => f.id !== id);
      return saveFaqs(items);
    },
    reset() {
      try { localStorage.removeItem(FAQ_KEY); } catch {}
      renderFaqs(DEFAULTS);
      return DEFAULTS;
    }
  };

  renderFaqs(loadFaqs());

  const askBtn = document.getElementById('rws-faq-ask-btn');
  if (askBtn) {
    askBtn.addEventListener('click', () => {
      const navBookBtn = document.getElementById('nav-book-drawer-btn');
      if (navBookBtn) navBookBtn.click();
      else document.getElementById('book')?.scrollIntoView({ behavior: 'smooth' });
    });
  }
})();
