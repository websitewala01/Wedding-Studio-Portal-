/* ============================================================================
   ROYAL WEDDING STUDIO — CLEAN 9:16 INSTAGRAM REEL & NATIVE HTML5 VIDEO PLAYER
   - Official Instagram iframe embed + CSS 9:16 visual cropping (no scraping)
   - Separate Native HTML5 Video Player (MP4/WebM) with custom luxury controls
   - Admin-only private crop controls (Zoom, Offset X, Offset Y)
   ============================================================================ */
(() => {
  'use strict';
  if (window.RWSReelPlayer) return;

  const STORAGE_KEY = 'rws.cleanReels.v1';
  const IG_ID_RE = /^[A-Za-z0-9_-]{5,30}$/;
  const VIDEO_EXT_RE = /\.(mp4|webm|m4v)(\?.*)?$/i;

  const DEFAULT_REELS = [
    {
      id: 'rws-demo-html5-1',
      provider: 'html5',
      url: 'video/demo-royal-reel.mp4',
      title: 'Royal Palace Bridal Teaser',
      placement: 'reels',
      order: 1,
      crop: { zoom: 1.0, x: 0, y: 0 }
    },
    {
      id: 'WeddingReelSeed00001',
      provider: 'instagram',
      mediaId: 'DeyuUF0Ky_x',
      url: 'https://www.instagram.com/reel/DeyuUF0Ky_x/',
      title: 'Royal Wedding Highlight',
      placement: 'reels',
      order: 2,
      crop: { zoom: 1.24, x: 0, y: -6.5 }
    },
    {
      id: 'FreelanceVehicleSeed',
      provider: 'instagram',
      mediaId: 'DZC2Ie8ToRS',
      url: 'https://www.instagram.com/reel/DZC2Ie8ToRS/',
      title: 'New Car Delivery Reel',
      placement: 'freelance-vehicle',
      order: 1,
      crop: { zoom: 1.24, x: 0, y: -6.5 }
    },
    {
      id: 'FreelancePropertyID0',
      provider: 'instagram',
      mediaId: 'DT3MHPeiXOD',
      url: 'https://www.instagram.com/reel/DT3MHPeiXOD/',
      title: 'Luxury Apartment Walkthrough',
      placement: 'freelance-property',
      order: 1,
      crop: { zoom: 1.24, x: 0, y: -6.5 }
    },
    {
      id: 'FreelanceEventSeed00',
      provider: 'instagram',
      mediaId: 'DTK1Z3gEiLr',
      url: 'https://www.instagram.com/reel/DTK1Z3gEiLr/',
      title: 'Birthday Celebration Film',
      placement: 'freelance-events',
      order: 1,
      crop: { zoom: 1.24, x: 0, y: -6.5 }
    }
  ];

  function parseReelSource(rawUrl) {
    const input = String(rawUrl || '').trim();
    if (!input) throw new Error('Paste a public Instagram Reel link or a direct MP4/WebM video URL.');

    // Allow local/relative MP4/WebM or data:video/ URLs for studio-hosted clips
    if (input.startsWith('data:video/') || (!/^https?:\/\//i.test(input) && VIDEO_EXT_RE.test(input))) {
      return { provider: 'html5', url: input };
    }

    let parsed;
    try {
      parsed = new URL(/^https?:\/\//i.test(input) ? input : 'https://' + input);
    } catch {
      throw new Error('Please enter a valid Instagram Reel link or HTTPS MP4/WebM URL.');
    }

    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      throw new Error('Only HTTPS links are supported.');
    }

    const host = parsed.hostname.toLowerCase();
    const parts = parsed.pathname.split('/').filter(Boolean);

    if ((host === 'instagram.com' || host === 'www.instagram.com') &&
        parts.length >= 2 && ['reel', 'reels', 'p'].includes(parts[0]) && IG_ID_RE.test(parts[1])) {
      const id = parts[1];
      return {
        provider: 'instagram',
        mediaId: id,
        url: `https://www.instagram.com/reel/${id}/`
      };
    }

    if (VIDEO_EXT_RE.test(parsed.pathname) || parsed.searchParams.get('format') === 'mp4') {
      return { provider: 'html5', url: parsed.toString() };
    }

    throw new Error('Use a public Instagram Reel URL (instagram.com/reel/...) or a direct .mp4 / .webm URL.');
  }

  function loadReels() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch {}
    return DEFAULT_REELS.map(r => ({ ...r, crop: { ...r.crop } }));
  }

  function persistReels(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {}
  }

  let reelsStore = loadReels();
  let activeHtml5Video = null;

  function fmtTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  const ICONS = {
    play: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
    pause: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>',
    volOn: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>',
    volOff: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',
    full: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>'
  };

  function buildInstagramViewport(item) {
    const vp = document.createElement('div');
    vp.className = 'rws-reel-ig-viewport';

    const stage = document.createElement('div');
    stage.className = 'rws-reel-ig-stage';
    const crop = item.crop || { zoom: 1.24, x: 0, y: -6.5 };
    stage.style.setProperty('--rws-crop-zoom', String(crop.zoom ?? 1.24));
    stage.style.setProperty('--rws-crop-x', `${crop.x ?? 0}%`);
    stage.style.setProperty('--rws-crop-y', `${crop.y ?? -6.5}%`);

    const iframe = document.createElement('iframe');
    iframe.src = `https://www.instagram.com/reel/${encodeURIComponent(item.mediaId)}/embed/`;
    iframe.title = item.title || 'Instagram Reel';
    iframe.loading = 'lazy';
    iframe.allow = 'autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share';
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';

    stage.appendChild(iframe);
    vp.appendChild(stage);

    const ext = document.createElement('a');
    ext.className = 'rws-reel-ext-link';
    ext.href = item.url || `https://www.instagram.com/reel/${encodeURIComponent(item.mediaId)}/`;
    ext.target = '_blank';
    ext.rel = 'noopener noreferrer';
    ext.textContent = 'Instagram ↗';
    vp.appendChild(ext);

    return vp;
  }

  function buildHtml5Player(item) {
    const wrap = document.createElement('div');
    wrap.className = 'rws-reel-html5-wrap';

    const video = document.createElement('video');
    video.src = item.url;
    video.playsInline = true;
    video.loop = true;
    video.preload = 'metadata';
    video.setAttribute('aria-label', item.title || 'Studio Reel');

    const centerPlay = document.createElement('button');
    centerPlay.type = 'button';
    centerPlay.className = 'rws-html5-center-play';
    centerPlay.setAttribute('aria-label', 'Play video');
    centerPlay.innerHTML = ICONS.play;

    const controls = document.createElement('div');
    controls.className = 'rws-html5-controls';

    const progress = document.createElement('div');
    progress.className = 'rws-html5-progress';
    progress.setAttribute('role', 'slider');
    progress.setAttribute('aria-label', 'Video progress');
    const fill = document.createElement('div');
    fill.className = 'rws-html5-progress-fill';
    progress.appendChild(fill);

    const row = document.createElement('div');
    row.className = 'rws-html5-bar-row';

    const leftGroup = document.createElement('div');
    leftGroup.className = 'rws-html5-btn-group';

    const playBtn = document.createElement('button');
    playBtn.type = 'button';
    playBtn.className = 'rws-html5-ctrl-btn';
    playBtn.setAttribute('aria-label', 'Play or pause');
    playBtn.innerHTML = ICONS.play;

    const muteBtn = document.createElement('button');
    muteBtn.type = 'button';
    muteBtn.className = 'rws-html5-ctrl-btn';
    muteBtn.setAttribute('aria-label', 'Mute or unmute');
    muteBtn.innerHTML = ICONS.volOn;

    const timeEl = document.createElement('span');
    timeEl.className = 'rws-html5-time';
    timeEl.textContent = '0:00';

    leftGroup.append(playBtn, muteBtn, timeEl);

    const fullBtn = document.createElement('button');
    fullBtn.type = 'button';
    fullBtn.className = 'rws-html5-ctrl-btn';
    fullBtn.setAttribute('aria-label', 'Fullscreen');
    fullBtn.innerHTML = ICONS.full;

    row.append(leftGroup, fullBtn);
    controls.append(progress, row);
    wrap.append(video, centerPlay, controls);

    function syncPlayState() {
      const playing = !video.paused && !video.ended;
      wrap.classList.toggle('is-playing', playing);
      playBtn.innerHTML = playing ? ICONS.pause : ICONS.play;
    }

    function togglePlay() {
      if (video.paused) {
        if (activeHtml5Video && activeHtml5Video !== video) {
          activeHtml5Video.pause();
        }
        activeHtml5Video = video;
        video.play().catch(() => {});
        window.dispatchEvent(new CustomEvent('studio:film-player-change'));
      } else {
        video.pause();
      }
      syncPlayState();
    }

    wrap.addEventListener('click', (e) => {
      if (e.target.closest('.rws-html5-controls')) return;
      togglePlay();
    });

    playBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      togglePlay();
    });

    muteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      video.muted = !video.muted;
      muteBtn.innerHTML = video.muted ? ICONS.volOff : ICONS.volOn;
    });

    fullBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      } else if (wrap.requestFullscreen) {
        wrap.requestFullscreen().catch(() => {});
      } else if (video.webkitEnterFullscreen) {
        video.webkitEnterFullscreen();
      }
    });

    progress.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!video.duration) return;
      const r = progress.getBoundingClientRect();
      const pct = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      video.currentTime = pct * video.duration;
    });

    video.addEventListener('timeupdate', () => {
      if (!video.duration) return;
      fill.style.width = `${(video.currentTime / video.duration) * 100}%`;
      timeEl.textContent = `${fmtTime(video.currentTime)} / ${fmtTime(video.duration)}`;
    });

    video.addEventListener('loadedmetadata', () => {
      timeEl.textContent = `0:00 / ${fmtTime(video.duration)}`;
    });

    video.addEventListener('play', syncPlayState);
    video.addEventListener('pause', syncPlayState);

    return wrap;
  }

  function buildReelCard(item) {
    const article = document.createElement('article');
    article.className = 'rws-reel-entry';

    const frame = document.createElement('div');
    frame.className = 'rws-reel-frame';
    frame.appendChild(item.provider === 'html5' ? buildHtml5Player(item) : buildInstagramViewport(item));

    const meta = document.createElement('div');
    meta.className = 'rws-reel-meta';

    const title = document.createElement('h4');
    title.className = 'rws-reel-title';
    title.textContent = item.title || 'Studio Reel';

    const badge = document.createElement('span');
    badge.className = 'rws-reel-badge';
    badge.textContent = item.provider === 'html5' ? 'Studio Film' : 'Reel';

    meta.append(title, badge);
    article.append(frame, meta);
    return article;
  }

  function renderCleanReelGrid(host, items) {
    if (!host) return;
    host.classList.add('rws-clean-reels-track');
    host.innerHTML = '';
    const sorted = [...items].sort((a, b) => (a.order || 0) - (b.order || 0));
    for (const item of sorted) {
      host.appendChild(buildReelCard(item));
    }
  }

  let activeFreelanceTab = 'vehicle';
  const TAB_TO_PLACEMENT = {
    vehicle: 'freelance-vehicle',
    property: 'freelance-property',
    events: 'freelance-events'
  };

  function renderAllSurfaces() {
    const weddingHost = document.getElementById('wedding-reels-grid');
    if (weddingHost) {
      const weddingItems = reelsStore.filter(r => r.placement === 'reels');
      renderCleanReelGrid(weddingHost, weddingItems);
    }
    const freelanceHost = document.getElementById('fl-reel-player');
    if (freelanceHost) {
      const pKey = TAB_TO_PLACEMENT[activeFreelanceTab] || 'freelance-vehicle';
      const flItems = reelsStore.filter(r => r.placement === pKey);
      renderCleanReelGrid(freelanceHost, flItems);
    }
  }

  // Admin Reel Studio Preview Drawer (Admin-Only Crop Sliders + URL Manager)
  function mountAdminPreviewDrawer() {
    if (document.getElementById('rws-admin-reel-drawer')) return;

    const fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'rws-admin-reel-fab';
    fab.id = 'rws-admin-reel-fab';
    fab.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="4"/><polygon points="10 8 16 12 10 16 10 8"/></svg><span>Admin Reel Manager</span>';

    const scrim = document.createElement('div');
    scrim.className = 'rws-admin-reel-scrim';
    scrim.id = 'rws-admin-reel-scrim';

    const drawer = document.createElement('aside');
    drawer.className = 'rws-admin-reel-drawer';
    drawer.id = 'rws-admin-reel-drawer';
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-label', 'Admin Reel Manager');

    drawer.innerHTML = `
      <div class="rws-admin-reel-inner">
        <div class="rws-admin-reel-head">
          <div>
            <p class="rws-enquiry-kicker">Admin Preview Tool</p>
            <h2 class="rws-enquiry-title" style="font-size:1.85rem;">Reel &amp; Video Manager</h2>
            <p class="rws-enquiry-lead" style="font-size:0.8rem;margin-top:4px;">Paste an Instagram Reel URL or direct MP4/WebM URL. Crop sliders are private to Admin and never shown to visitors.</p>
          </div>
          <button type="button" id="rws-admin-reel-close" class="rws-enquiry-close" aria-label="Close Admin Reel Manager">✕</button>
        </div>

        <div class="rws-admin-reel-grid">
          <form id="rws-admin-reel-form" class="rws-enquiry-form" style="gap:11px;">
            <input type="hidden" id="rws-ar-id" value="">
            <div class="rws-field">
              <label for="rws-ar-url">Instagram Reel or MP4/WebM URL</label>
              <input id="rws-ar-url" type="text" required placeholder="https://www.instagram.com/reel/... or https://.../clip.mp4">
            </div>
            <div class="rws-field-row">
              <div class="rws-field">
                <label for="rws-ar-title">Title</label>
                <input id="rws-ar-title" type="text" required placeholder="e.g. Udaipur Haldi Highlight">
              </div>
              <div class="rws-field">
                <label for="rws-ar-placement">Website Section</label>
                <select id="rws-ar-placement">
                  <option value="reels">Wedding Reels (#films)</option>
                  <option value="freelance-vehicle">Freelance: Vehicle Buying</option>
                  <option value="freelance-property">Freelance: Property Buying</option>
                  <option value="freelance-events">Freelance: Birthday &amp; Music</option>
                </select>
              </div>
            </div>

            <div class="rws-crop-panel" id="rws-ar-crop-panel">
              <div style="font-size:0.7rem;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:var(--wine,#521b2b);">Admin-Only 9:16 Instagram Crop</div>
              <label class="rws-crop-row">
                <span class="rws-crop-row-top"><span>Zoom</span><span id="rws-ar-zoom-val">1.24×</span></span>
                <input id="rws-ar-zoom" type="range" min="1.00" max="1.60" step="0.02" value="1.24">
              </label>
              <label class="rws-crop-row">
                <span class="rws-crop-row-top"><span>Horizontal Offset (X)</span><span id="rws-ar-x-val">0%</span></span>
                <input id="rws-ar-x" type="range" min="-20" max="20" step="0.5" value="0">
              </label>
              <label class="rws-crop-row">
                <span class="rws-crop-row-top"><span>Vertical Offset (Y)</span><span id="rws-ar-y-val">-6.5%</span></span>
                <input id="rws-ar-y" type="range" min="-25" max="20" step="0.5" value="-6.5">
              </label>
            </div>

            <p id="rws-ar-error" style="margin:0;font-size:0.78rem;color:#9b1c1c;display:none;"></p>
            <div style="display:flex;gap:8px;">
              <button type="submit" class="rws-enquiry-submit" style="margin-top:0;padding:11px 18px;">Save Reel</button>
              <button type="button" id="rws-ar-reset" style="padding:11px 14px;border-radius:9999px;border:1px solid var(--line);background:transparent;font-size:0.78rem;font-weight:600;cursor:pointer;">Reset</button>
            </div>
          </form>

          <div>
            <div style="font-size:0.7rem;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;margin-bottom:8px;opacity:0.7;">Live 9:16 Preview</div>
            <div id="rws-ar-live-preview"></div>
          </div>
        </div>

        <div>
          <div style="font-size:0.72rem;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:var(--wine,#521b2b);margin-bottom:6px;">Published Reels</div>
          <div id="rws-ar-list" class="rws-admin-reel-list"></div>
        </div>
      </div>
    `;

    document.body.append(fab, scrim, drawer);

    const closeBtn = document.getElementById('rws-admin-reel-close');
    const form = document.getElementById('rws-admin-reel-form');
    const idIn = document.getElementById('rws-ar-id');
    const urlIn = document.getElementById('rws-ar-url');
    const titleIn = document.getElementById('rws-ar-title');
    const placeIn = document.getElementById('rws-ar-placement');
    const zoomIn = document.getElementById('rws-ar-zoom');
    const xIn = document.getElementById('rws-ar-x');
    const yIn = document.getElementById('rws-ar-y');
    const zoomVal = document.getElementById('rws-ar-zoom-val');
    const xVal = document.getElementById('rws-ar-x-val');
    const yVal = document.getElementById('rws-ar-y-val');
    const errEl = document.getElementById('rws-ar-error');
    const previewBox = document.getElementById('rws-ar-live-preview');
    const listBox = document.getElementById('rws-ar-list');
    const resetBtn = document.getElementById('rws-ar-reset');

    function updateLivePreview() {
      zoomVal.textContent = `${Number(zoomIn.value).toFixed(2)}×`;
      xVal.textContent = `${xIn.value}%`;
      yVal.textContent = `${yIn.value}%`;
      errEl.style.display = 'none';
      const raw = urlIn.value.trim();
      if (!raw) {
        previewBox.innerHTML = '<div class="rws-reel-frame" style="display:grid;place-items:center;padding:16px;text-align:center;color:rgba(253,255,243,0.65);font-size:0.76rem;">Paste an Instagram Reel or MP4 link to preview live 9:16 crop</div>';
        return;
      }
      try {
        const src = parseReelSource(raw);
        const tempItem = {
          ...src,
          title: titleIn.value.trim() || 'Live Preview',
          crop: { zoom: Number(zoomIn.value), x: Number(xIn.value), y: Number(yIn.value) }
        };
        previewBox.innerHTML = '';
        previewBox.appendChild(buildReelCard(tempItem));
      } catch (err) {
        errEl.textContent = err.message;
        errEl.style.display = 'block';
      }
    }

    function renderAdminList() {
      listBox.innerHTML = '';
      for (const item of reelsStore) {
        const row = document.createElement('div');
        row.className = 'rws-admin-reel-row';
        const info = document.createElement('div');
        info.innerHTML = `<strong>${item.title}</strong><div style="font-size:0.7rem;opacity:0.7;">${item.placement} · ${item.provider === 'html5' ? 'HTML5 Video' : 'Instagram Reel'}</div>`;
        const actions = document.createElement('div');
        actions.style.display = 'flex';
        actions.style.gap = '6px';

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.textContent = 'Edit';
        editBtn.onclick = () => {
          idIn.value = item.id;
          urlIn.value = item.url;
          titleIn.value = item.title;
          placeIn.value = item.placement;
          zoomIn.value = item.crop?.zoom ?? 1.24;
          xIn.value = item.crop?.x ?? 0;
          yIn.value = item.crop?.y ?? -6.5;
          updateLivePreview();
        };

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.textContent = 'Remove';
        delBtn.onclick = () => {
          reelsStore = reelsStore.filter(r => r.id !== item.id);
          persistReels(reelsStore);
          renderAdminList();
          renderAllSurfaces();
        };

        actions.append(editBtn, delBtn);
        row.append(info, actions);
        listBox.appendChild(row);
      }
    }

    function openDrawer() {
      drawer.classList.add('is-open');
      scrim.classList.add('is-open');
      renderAdminList();
      updateLivePreview();
    }
    function closeDrawer() {
      drawer.classList.remove('is-open');
      scrim.classList.remove('is-open');
    }

    fab.addEventListener('click', openDrawer);
    closeBtn.addEventListener('click', closeDrawer);
    scrim.addEventListener('click', closeDrawer);
    [urlIn, titleIn, zoomIn, xIn, yIn].forEach(el => el.addEventListener('input', updateLivePreview));

    resetBtn.addEventListener('click', () => {
      idIn.value = '';
      form.reset();
      zoomIn.value = 1.24;
      xIn.value = 0;
      yIn.value = -6.5;
      updateLivePreview();
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      errEl.style.display = 'none';
      try {
        const src = parseReelSource(urlIn.value);
        const entry = {
          id: idIn.value || ('rws-reel-' + Date.now()),
          ...src,
          title: titleIn.value.trim() || 'Studio Reel',
          placement: placeIn.value,
          order: reelsStore.length + 1,
          crop: { zoom: Number(zoomIn.value), x: Number(xIn.value), y: Number(yIn.value) }
        };
        const idx = reelsStore.findIndex(r => r.id === entry.id);
        if (idx >= 0) reelsStore[idx] = entry;
        else reelsStore.unshift(entry);
        persistReels(reelsStore);
        renderAdminList();
        renderAllSurfaces();
        resetBtn.click();
      } catch (err) {
        errEl.textContent = err.message;
        errEl.style.display = 'block';
      }
    });
  }

  function init() {
    // Bind freelance tab buttons so switching tabs renders matching clean 9:16 reels
    document.querySelectorAll('.freelance-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-ftab');
        if (key) {
          activeFreelanceTab = key;
          setTimeout(renderAllSurfaces, 10);
        }
      });
    });

    // Run after existing inline scripts so our clean 9:16 player takes ownership cleanly
    setTimeout(() => {
      renderAllSurfaces();
      mountAdminPreviewDrawer();
    }, 60);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.RWSReelPlayer = {
    parseReelSource,
    renderCleanReelGrid,
    renderAllSurfaces,
    getReels: () => [...reelsStore]
  };
})();
