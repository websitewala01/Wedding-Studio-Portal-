import { showSocialLinks, socialUrl } from '../studio-social.js';
import { heroPhoto } from './hero-photos.js';

import {mount as mountEditor} from './editorial.js';
const pages = {editorial:['Questions & Clarity','FAQ reels invitation templates'],
  'cg-overview': ['Overview', 'client galleries album photos overview'],
  'cg-create': ['Create Gallery', 'client galleries album photos create'],
  'cg-all': ['All Galleries', 'client galleries album photos all'],
  'cg-awaiting': ['Awaiting', 'client galleries album photos awaiting'],
  'cg-progress': ['In Progress', 'client galleries album photos progress'],
  'cg-finalized': ['Finalized Selections', 'client galleries album photos finalized'],
  'cg-expired': ['Expired', 'client galleries album photos expired'],
  'cg-storage': ['Storage', 'client galleries album photos storage'],

  overview: ['Dashboard', 'overview home'],
  analytics: ['Analytics', 'chart reports inquiry activity date filters'],
  hero: ['Wedding hero', 'website content headlines text images photos media languages'],
  bookings: ['Booking inquiries', 'requests inbox calendar events'],
  settings: ['Studio settings', 'branding name location footer instagram whatsapp'],
  videos: ['Video Management', 'youtube films video publishing'],
  reels: ['Wedding Reels', 'instagram reels video publishing'],
  freelance: ['Freelance Reels', 'instagram vehicle property birthday freelance videos']
};
const fullDate = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
const weekday = new Intl.DateTimeFormat(undefined, { weekday: 'long' });
const month = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' });
const shortDate = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });
const clock = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
const dateKey = date => [date.getFullYear(), date.getMonth() + 1, date.getDate()]
  .map(value => String(value).padStart(2, '0')).join('-');

let resources;
export async function prepareDashboard() {
  resources ??= Promise.all([
    fetch(new URL('./dashboard.html?v=35', import.meta.url)).then(response => {
      if (!response.ok) throw Error('dashboard-unavailable');
      return response.text();
    }),
    new Promise((resolve, reject) => {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = new URL('./dashboard.css?v=26', import.meta.url);
      link.onload = resolve;
      link.onerror = () => { link.remove(); reject(Error('dashboard-unavailable')); };
      document.head.append(link);
    })
  ]).catch(error => { resources = undefined; throw error; });

  const [html] = await resources;
  const template = document.createElement('template');
  template.innerHTML = html;
  return (root, options) => {
    root.replaceChildren(template.content.cloneNode(true));
    return setupDashboard(root, options);
  };
}

function setupDashboard(root, { user, getBookings, updates, verify, signOut }) {
  const controller = new AbortController();
  const { signal } = controller;
  const find = selector => root.querySelector(selector);
  const all = selector => Array.from(root.querySelectorAll(selector));
  const text = (selector, value) => all(selector).forEach(node => { node.textContent = value; });
  const listen = (target, type, action) => target.addEventListener(type, action, { signal });
  const main = find('.sd-main');
  const panel = find('.sd-panel');
  const title = find('#sd-title');
  const drawerButton = find('[data-drawer]');
  const collapse = find('[data-collapse]');
  const date = new Date();
  const bookingData = getBookings();
  const charts = new Map();
  let activePage;
  let galleryPage;
  let editor;
  let pendingEditor;
  const mediaWorkspaces = new Set();
  let drawerOpen = false;
  let busy = false;

  const name = user.displayName?.trim() || user.email?.split('@')[0] || 'Studio admin';
  const initials = name.split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join('').toUpperCase();
  const hour = date.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  text('[data-name]', name);
  text('[data-email]', user.email || 'Signed in with Firebase');
  text('[data-initials]', initials);
  text('[data-header-date]', fullDate.format(date));
  text('[data-booking-count]', bookingData.length);
  const badge = find('[data-booking-badge]');
  badge.textContent = bookingData.length;
  badge.hidden = bookingData.length === 0;
  const finalizedBadge = find('[data-finalized-badge]');
  listen(window, 'rws:finalized-count', event => {
    const count = Number(event.detail?.count || 0);
    finalizedBadge.textContent = count > 99 ? '99+' : String(count);
    finalizedBadge.hidden = count === 0;
  });
  find('#cms-brand-input').value = document.getElementById('studio-brand-name').textContent;
  find('#cms-location-input').value = document.getElementById('about-studio-location').textContent;

  function item(tag, content, className) {
    const node = document.createElement(tag);
    node.textContent = content;
    if (className) node.className = className;
    return node;
  }
  function updateHero() {
    const config = window.heroSettings.read();
    const custom = config.photos.filter(Boolean).length;
    text('[data-photo-count]', config.photos.length);
    text('[data-language-count]', Object.keys(config.lines).length);
    text('[data-custom-count]', custom + '/' + config.photos.length);
    find('[data-orbit-progress]').style.strokeDasharray = (100 * custom / config.photos.length) + ' 100';
    const photos = config.photos.map((_, index) => {
      const img = new Image();
      img.alt = '';
      img.width = 38;
      img.height = 38;
      img.src = heroPhoto(config, index);
      return img;
    });
    find('.sd-orbit-photos').replaceChildren(...photos);
  }
  function updateBrand() {
    text('[data-brand]', document.getElementById('studio-brand-name').textContent);
  }
  function updateCalendar(selected) {
    text('[data-calendar-day]', String(selected.getDate()).padStart(2, '0'));
    text('[data-calendar-weekday]', weekday.format(selected));
    text('[data-calendar-month]', month.format(selected));

    const monday = date.getDate() - ((date.getDay() + 6) % 7);
    const days = Array.from({ length: 7 }, (_, i) => {
      const day = new Date(date.getFullYear(), date.getMonth(), monday + i);
      const button = item('button', '');
      button.type = 'button';
      button.dataset.calendarDate = dateKey(day);
      button.setAttribute('aria-label', fullDate.format(day));
      button.setAttribute('aria-pressed', String(dateKey(day) === dateKey(selected)));
      if (dateKey(day) === dateKey(date)) button.setAttribute('aria-current', 'date');
      button.append(item('span', weekday.format(day).slice(0, 1)), item('b', day.getDate()));
      listen(button, 'click', () => {
        updateCalendar(day);
        find('[data-calendar-date="' + dateKey(day) + '"]').focus();
      });
      return button;
    });
    find('.sd-week').replaceChildren(...days);

    const events = bookingData.filter(booking => booking.date === dateKey(selected));
    const list = events.slice(0, 2).map(booking => {
      const row = item('div', '', 'sd-event');
      const copy = item('span', '');
      copy.append(item('b', booking.name), item('small', booking.pkg));
      row.append(item('span', 'Inquiry', 'sd-event-tag'), copy);
      return row;
    });
    if (!events.length) list.push(item('p', 'No inquiries for this event date.', 'sd-empty'));
    if (events.length > 2) list.push(item('p', '+' + (events.length - 2) + ' more in booking inquiries', 'sd-calendar-more'));
    find('.sd-calendar-events').replaceChildren(...list);
  }

  function renderBookings() {
    const rows = bookingData.map(booking => {
      const row = item('div', '', 'sd-list-row');
      const copy = item('span', '');
      copy.append(item('b', booking.name), item('small', booking.pkg));
      const eventDate = new Date(booking.date + 'T00:00:00');
      row.append(copy, item('small', isNaN(eventDate) ? booking.date : fullDate.format(eventDate)));
      return row;
    });
    find('[data-inquiry-list]').replaceChildren(...(rows.length ? rows :
      [item('p', 'No booking inquiries have been submitted in this page session.', 'sd-empty')]));
  }
  function activity() {
    return [...updates, ...bookingData.map(booking => ({
      label: 'Booking inquiry received', detail: booking.pkg, at: booking.receivedAt
    }))].sort((a, b) => b.at - a.at);
  }
  function renderActivity(target, empty) {
    const rows = activity().slice(0, 5).map(event => {
      const row = item('div', '', 'sd-list-row');
      const copy = item('span', '');
      copy.append(item('b', event.label), item('small', event.detail));
      row.append(copy, item('small', clock.format(event.at)));
      return row;
    });
    target.replaceChildren(...(rows.length ? rows : [item('p', empty, 'sd-empty')]));
  }
  function refreshActivity() {
    const hasActivity = activity().length > 0;
    all('[data-notification-dot]').forEach(dot => { dot.hidden = !hasActivity; });
    renderActivity(find('[data-activity-list]'), 'No studio activity yet.');
  }

  function ensureChart(container) {
    if (charts.has(container)) return;
    charts.set(container, true);
    container.replaceChildren(item('p', 'Loading inquiry activity…', 'sd-empty'));
    import('./dashboard-chart.js').then(({ mountChart }) => {
      if (!signal.aborted) mountChart(container, find('#sd-chart-template'), bookingData);
    }).catch(() => {
      charts.delete(container);
      if (!signal.aborted) container.replaceChildren(item('p', 'Inquiry activity is temporarily unavailable.', 'sd-empty'));
    });
  }

  function setDrawer(open) {
    drawerOpen = open;
    root.classList.toggle('sd-drawer-open', open);
    drawerButton.setAttribute('aria-expanded', String(open));
    find('.sd-scrim').hidden = !open;
    main.inert = open;
    if (open) find('[data-go][aria-current]').focus();
  }

  function go(page, focus = true) {
    if (!Object.hasOwn(pages, page)) return;
    if (panel.open) panel.close();
    if (drawerOpen) setDrawer(false);
    if (activePage !== page) {
      galleryPage?.abort();
      activePage = page;
      all('[data-page]').forEach(section => { section.hidden = section.dataset.page !== page; });
      all('nav [data-go]').forEach(button => {
        if (button.dataset.go === page) button.setAttribute('aria-current', 'page');
        else button.removeAttribute('aria-current');
      });
      title.textContent = page === 'overview' ? greeting + ', ' + name : pages[page][0];
      main.scrollTop = 0;
      if(page==='editorial')mountEditor(find('[data-page=editorial]'));if (page === 'analytics') ensureChart(find('[data-chart-full]'));
      if (page.startsWith('cg-')) {
        galleryPage = new AbortController();
        const { signal } = galleryPage;
        const host = find('[data-page="' + page + '"] .sd-cg-workspace');
        host.textContent = 'Loading client galleries…';
        import('../gallery/client-galleries.js?v=27').then(({ mountClientGalleries }) => {
          if (!signal.aborted) return mountClientGalleries(host, { view: page.slice(3), navigate: go, signal, user, verify });
        }).catch(error => {
          if (signal.aborted) return;
          const denied = error.code === 'permission-denied' || error.message === 'admin-required';
          const message = denied ? 'Please sign in again with your studio admin account.' :
            error.name === 'SecurityError' ? 'Browser storage is unavailable. Open the preview in its own tab and allow site storage.' :
            'Gallery data could not be opened. Check your connection and retry.';
          const retry = document.createElement('button');
          retry.type = 'button';
          retry.className = 'sd-pill sd-pill-dark';
          retry.textContent = 'Retry';
          retry.onclick = () => { activePage = undefined; go(page); };
          host.replaceChildren(item('p', message, 'sd-empty'), retry);
        });
      }
      if (page === 'bookings') renderBookings();
      if (page === 'hero') loadEditor();
      if (page === 'settings' && socialFields.disabled) loadSocialLinks();
      if (['videos', 'reels', 'freelance'].includes(page) && !mediaWorkspaces.has(page)) {
        const host = find('[data-page="' + page + '"] .sd-video-workspace');
        host.textContent = 'Loading ' + pages[page][0] + '…';
        mediaWorkspaces.add(page);
        import('../video/workspace.js?v=6').then(({ mountWorkspace }) => {
          if (!signal.aborted) mountWorkspace(host, { provider: page === 'videos' ? 'youtube' : 'instagram', freelance: page === 'freelance', signal });
        }).catch(() => {
          mediaWorkspaces.delete(page);
          host.textContent = 'This section could not load. Reopen it to retry.';
        });
      }
    }
    if (focus) title.focus({ preventScroll: true });
  }

  function loadEditor() {
    if (pendingEditor) return;
    const form = find('#sd-hero-form');
    const submit = form.querySelector('button[type="submit"]');
    const status = form.querySelector('[role=status]');
    submit.disabled = true;
    status.textContent = 'Loading editor…';
    pendingEditor = import('./hero-editor.js').then(({ setupHeroEditor }) => {
      if (signal.aborted) return;
      editor = setupHeroEditor(root, signal);
      form.querySelector('fieldset').disabled = false;
      status.textContent = '';
      submit.disabled = false;
    }).catch(() => {
      pendingEditor = undefined;
      status.textContent = 'The editor is temporarily unavailable. Reopen this section to retry.';
    });
  }

  const query = find('input[type="search"]');
  function renderSearch() {
    const keywords = query.value.toLowerCase().trim().split(/\s+/);
    const results = Object.entries(pages).filter(([, details]) =>
      keywords.every(keyword => details.join(' ').toLowerCase().includes(keyword)));
    const nodes = results.map(([page, [label]]) => {
      const link = item('button', label, 'sd-list-row');
      link.type = 'button';
      link.dataset.go = page;
      return link;
    });
    find('[data-search-results]').replaceChildren(...(nodes.length ? nodes : [item('p', 'No matching admin tools.', 'sd-empty')]));
  }

  function openPanel(type) {
    const labels = { search: 'Search workspace', notifications: 'Notifications', profile: 'Admin profile' };
    text('#sd-panel-title', labels[type]);
    all('[data-panel-body]').forEach(section => { section.hidden = section.dataset.panelBody !== type; });
    if (type === 'search') { query.value = ''; renderSearch(); }
    if (type === 'notifications') renderActivity(find('[data-notifications]'), 'You’re all caught up.');
    if (!panel.open) panel.showModal();
    if (type === 'search') query.focus();
  }

  function status(message) {
    text('.sd-main > .sd-status', message);
    if (panel.open) text('[data-panel-status]', message);
  }
  async function submit(event, action, label, detail) {
    event.preventDefault();
    const form = event.currentTarget;
    const button = form.querySelector('button[type="submit"]');
    if (busy || button.disabled) return;
    busy = true;
    status('Verifying admin access…');
    try {
      await verify();
      if (signal.aborted || !root.open) return;
      action();
      updates.unshift({ label, detail, at: Date.now() });
      refreshActivity();
      status(label + '.');
    } catch (error) {
      if (signal.aborted || !root.open) return;
      if (error.message === 'admin-required' || error.code === 'permission-denied') {
        close();
        const access = document.getElementById('studio-access');
        access.showModal();
        document.getElementById('access-status').textContent = 'This account does not have studio admin access.';
      } else {
        status(error.code ? 'Could not verify admin access. Try again.' : (error.message || 'Could not save changes.'));
      }
    } finally {
      busy = false;
    }
  }

  function close() {
    if (panel.open) panel.close();
    root.close();
  }
  function destroy() {
    galleryPage?.abort();
    controller.abort();
    previewObserver.disconnect();
    root.classList.remove('sd-collapsed', 'sd-drawer-open');
    root.replaceChildren();
  }

  listen(find('#sd-hero-form'), 'submit', event => submit(event, () => {
    editor.save();
    updateHero();
  }, 'Wedding hero updated', 'Saved in this browser preview'));
  listen(find('#sd-settings-form'), 'submit', event => submit(event, () => {
    const brand = find('#cms-brand-input');
    const location = find('#cms-location-input');
    const brandName = document.getElementById('studio-brand-name');
    const locationName = document.getElementById('about-studio-location');
    if (brand.value.trim()) {
      brandName.textContent = brand.value.trim();
      document.querySelectorAll('[data-studio-brand]').forEach(node => { node.textContent = brandName.textContent; });
    }
    if (location.value.trim()) locationName.textContent = location.value.trim();
    brand.value = brandName.textContent;
    location.value = locationName.textContent;
    updateBrand();
  }, 'Studio settings updated', 'Applied to this page session'));

  const themeManager = find('[data-theme-list]');
  if (themeManager) {
    const themeNames = { marigold: 'Marigold', rose: 'Rose', peacock: 'Peacock', saffron: 'Saffron', ivory: 'Ivory & Rose' };
    const readThemes = () => { try { return JSON.parse(localStorage.getItem('rws-theme-config') || '{}'); } catch { return {}; } };
    const drawThemes = () => {
      const cfg = readThemes(), removed = new Set(cfg.removed || []), primary = cfg.primary || 'marigold';
      themeManager.replaceChildren(...Object.entries(themeNames).filter(([key]) => !removed.has(key)).map(([key, name]) => {
        const row = document.createElement('div'); row.className = 'sd-theme-row';
        const label = document.createElement('span'); label.textContent = name + (key === primary ? ' · Primary' : '');
        const make = document.createElement('button'); make.type='button'; make.className='sd-pill sd-pill-white'; make.textContent='Make primary'; make.disabled=key===primary;
        const persist=async config=>{try{await verify();await window.studioThemes.save(config);drawThemes()}catch{alert('Theme was not published. Check admin access and deploy the themePalette Firestore rule.')}};
        make.onclick=()=>persist({primary:key,removed:[...removed]});
        const remaining=Object.keys(themeNames).filter(k=>k!==key&&!removed.has(k));
        const del=document.createElement('button');del.type='button';del.className='sd-pill sd-pill-outline';del.textContent='Delete';del.disabled=!remaining.length;
        del.onclick=()=>{if(confirm('Remove '+name+' from the website?'))persist({primary:primary===key?remaining[0]:primary,removed:[...removed,key]})};
        row.append(label, make, del); return row;
      }));
    };
    drawThemes();
  }

  const logoForm=find('#sd-logo-form');
  logoForm.onsubmit=async event=>{
    event.preventDefault();
    const file=logoForm.querySelector('input').files[0], status=logoForm.querySelector('[role=status]');
    const button=logoForm.querySelector('button');
    button.disabled=true;
    try {
      if(!file || file.size>5000000) throw Error('Choose an image under 5 MB.');
      const image=await createImageBitmap(file);
      const scale=Math.min(1,160/Math.max(image.width,image.height));
      const canvas=document.createElement('canvas');
      canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));
      canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);image.close();
      await verify();await window.studioLogo.save(canvas.toDataURL('image/png'));
      status.textContent='Studio logo published.';
    } catch(error){status.textContent='Logo could not be published. '+error.message}
    finally{button.disabled=false}
  };
  const socialForm = find('#sd-social-form');
  const socialFields = socialForm.querySelector('fieldset');
  const socialInputs = Array.from(socialFields.querySelectorAll('input'));
  const socialStatus = socialForm.querySelector('[data-social-status]');
  const socialRetry = socialForm.querySelector('[data-social-retry]');
  let socialLoading = false;

  function socialError(error) {
    if (error.code === 'permission-denied') return 'Firebase denied access. Check the footer social links rule and your admin session.';
    return 'Could not connect to Firebase. Check your connection and try again.';
  }
  async function loadSocialLinks() {
    if (socialLoading) return;
    socialLoading = true;
    socialRetry.hidden = true;
    socialStatus.textContent = 'Loading social links…';
    try {
      const links = await window.studioFirebase.social.read();
      if (signal.aborted) return;
      for (const input of socialInputs) input.value = socialUrl(input.name, links[input.name]);
      socialFields.disabled = false;
      socialStatus.textContent = '';
    } catch (error) {
      socialStatus.textContent = socialError(error);
      socialRetry.hidden = false;
    } finally {
      socialLoading = false;
    }
  }
  listen(socialRetry, 'click', loadSocialLinks);
  for (const input of socialInputs) {
    listen(input, 'input', () => input.setCustomValidity(''));
  }
  listen(socialForm, 'submit', async event => {
    event.preventDefault();
    if (socialFields.disabled) return;
    const links = {};
    for (const input of socialInputs) {
      links[input.name] = socialUrl(input.name, input.value);
      if (input.value.trim() && !links[input.name]) {
        input.setCustomValidity('Use an HTTPS link to the named platform.');
        input.reportValidity();
        return;
      }
    }
    socialFields.disabled = true;
    socialStatus.textContent = 'Publishing social links…';
    try {
      await verify();
      if (signal.aborted) return;
      await window.studioFirebase.social.save(links);
      showSocialLinks(links);
      socialStatus.textContent = 'Social links published.';
    } catch (error) {
      socialStatus.textContent = error.message === 'admin-required' ? 'Sign in again with an admin account.' : socialError(error);
    } finally {
      socialFields.disabled = false;
    }
  });

  listen(root, 'click', async event => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    if (button.hasAttribute('data-logout')) {
      button.disabled = true;
      try { await signOut(); close(); }
      catch { status('Could not sign out. Try again.'); button.disabled = false; }
    } else if (button.dataset.go) go(button.dataset.go);
    else if (button.dataset.panel) openPanel(button.dataset.panel);
    else if (button.hasAttribute('data-close-panel')) panel.close();
    else if (button.hasAttribute('data-close-dashboard')) close();
    else if (button === drawerButton || button.hasAttribute('data-close-drawer')) {
      setDrawer(!drawerOpen);
      if (!drawerOpen) drawerButton.focus();
    } else if (button === collapse) {
      const collapsed = root.classList.toggle('sd-collapsed');
      collapse.setAttribute('aria-expanded', String(!collapsed));
      collapse.setAttribute('aria-label', collapsed ? 'Expand sidebar' : 'Collapse sidebar');
    }
  });
  listen(query, 'input', renderSearch);
  listen(root, 'keydown', event => {
    if (event.key === '/' && !panel.open && !event.target.closest('input,textarea,select,[contenteditable]')) {
      event.preventDefault();
      openPanel('search');
    }
  });
  listen(root, 'cancel', event => {
    if (event.target !== root) return;
    event.preventDefault();
    if (drawerOpen) { setDrawer(false); drawerButton.focus(); }
    else close();
  });
  listen(matchMedia('(max-width: 800px)'), 'change', () => setDrawer(false));
  listen(panel, 'close', () => { text('[data-panel-status]', ''); });

  const preview = find('[data-chart-preview]');
  const previewObserver = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    previewObserver.disconnect();
    ensureChart(preview);
  }, { root: main, rootMargin: '120px' });

  return {
    uid: user.uid,
    open(destination) {
      updateBrand();
      updateHero();
      updateCalendar(date);
      refreshActivity();
      go(destination || 'overview', false);
      window.lucide?.createIcons();
      root.showModal();
      title.focus({ preventScroll: true });
      previewObserver.observe(preview);
    },
    close,
    destroy
  };
}
