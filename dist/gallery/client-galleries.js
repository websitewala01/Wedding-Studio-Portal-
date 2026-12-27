import {generateAutoMoveScript,finalizedPhotos,movePlan} from './sort-originals.js?v=27';
import {cloudEnabled,editLocal,adminRequest,sendGallery} from './gallery-store.js?v=2';
/**
 * Royal Wedding Studio — Admin Client Galleries Module
 * Integrated directly into the signed-in Admin Dashboard (dist/admin/dashboard.js)
 * Features:
 * - Bulk folder & multi-photo upload with automatic subfolder categories
 * - Local-first Canvas preview (1200/1600/1920px) + single central watermark with auto-contrast
 * - 5-minute auto-expiring & auto-rotating cryptographically random access codes (PBKDF2-SHA256)
 * - Up-to-limit (default) & exact selection rules, total & category-wise modes
 * - WhatsApp code-only message sharing
 * - Delete ANY gallery with confirmation modal
 * - Finalized Selections with 1-Click Auto Move (Windows .bat & Mac .sh) + File System Access API extraction
 * - Cloudflare R2 storage tracking, auto-delete expired galleries below 500 MB free, and automatic local device backup
 * - Full IndexedDB persistence + optional Cloudflare Worker API sync
 */

const CODE_TTL_MS = 5 * 60 * 1000;
const DEFAULT_CATEGORIES = [
  'Haldi', 'Mehndi', 'Sangeet', 'Engagement', 'Wedding Day', 'Reception',
  'Pre-Wedding', 'Bridal Portraits', 'Groom Portraits', 'Family Portraits',
  'Candid Photography', 'Other'
];
const QUICK_LIMITS = [100, 150, 200, 250, 300, 350, 400, 500, 600];
const QUALITY_PRESETS = {
  standard: { label: 'Standard (1200 px)', maxEdge: 1200, quality: 0.78, avgKB: 240 },
  balanced: { label: 'Balanced (1600 px)', maxEdge: 1600, quality: 0.80, avgKB: 380 },
  high:     { label: 'High Clarity (1920 px)', maxEdge: 1920, quality: 0.84, avgKB: 560 }
};

const cssHref = new URL('./client-galleries.css?v=1', import.meta.url).href;
function ensureStyles() {
  if (!document.querySelector(`link[href="${cssHref}"]`)) {
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = cssHref;
    document.head.appendChild(l);
  }
}

// ---------- Crypto Utilities ----------
const toHex = buf => Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');
const fromHex = hex => {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
};
export function generateAccessCode(len = 10) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const arr = new Uint8Array(len);
  crypto.getRandomValues(arr);
  return Array.from(arr, n => chars[n % chars.length]).join('');
}
export async function hashAccessCode(code, saltHex) {
  const salt = saltHex ? fromHex(saltHex) : crypto.getRandomValues(new Uint8Array(16));
  const norm = code.trim().toUpperCase();
  const keyMat = await crypto.subtle.importKey('raw', new TextEncoder().encode(norm), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, keyMat, 256);
  return { salt: toHex(salt), hash: toHex(bits) };
}
async function sha256Buffer(buf) {
  const digest = await crypto.subtle.digest('SHA-256', buf);
  return toHex(digest);
}

// ---------- IndexedDB Persistence ----------
// ---------- Watermark & Preview Engine ----------
function drawWatermark(ctx, w, h, wm) {
  const text = (wm.text || 'ROYAL WEDDING STUDIO').trim();
  const opacity = Math.min(0.6, Math.max(0.08, Number(wm.opacity || 25) / 100));
  const scale = Math.min(1.5, Math.max(0.5, Number(wm.size || 100) / 100));
  const sw = Math.max(10, Math.floor(w * 0.35)), sh = Math.max(10, Math.floor(h * 0.2));
  const data = ctx.getImageData(Math.floor((w - sw) / 2), Math.floor((h - sh) / 2), sw, sh).data;
  let lum = 0, cnt = 0;
  for (let i = 0; i < data.length; i += 16) { lum += 0.299 * data[i] + 0.587 * data[i+1] + 0.114 * data[i+2]; cnt++; }
  const bright = (cnt ? lum / cnt : 128) > 168;

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const fs = Math.max(14, Math.round(Math.min(w, h) * 0.048 * scale));
  ctx.font = `500 ${fs}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillStyle = bright ? '#1A1412' : '#FAF6EE';
  ctx.shadowColor = bright ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = Math.max(4, Math.round(fs * 0.22));
  ctx.fillText(text.split('').join('\u200A'), w / 2, h / 2);
  ctx.restore();
}

async function processLocalPhoto(file, opts) {
  const preset = QUALITY_PRESETS[opts.qualityPreset] || QUALITY_PRESETS.balanced;
  const buf = await file.arrayBuffer();
  const contentHash = await sha256Buffer(buf);
  const srcUrl = URL.createObjectURL(file);
  const img = new Image();
  try {
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = srcUrl; });
  } finally {
    URL.revokeObjectURL(srcUrl);
  }
  const longest = Math.max(img.naturalWidth, img.naturalHeight);
  const ratio = longest > preset.maxEdge ? preset.maxEdge / longest : 1;
  const pw = Math.max(1, Math.round(img.naturalWidth * ratio));
  const ph = Math.max(1, Math.round(img.naturalHeight * ratio));
  const c = document.createElement('canvas'); c.width = pw; c.height = ph;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, pw, ph);
  drawWatermark(ctx, pw, ph, opts.watermark);
  const previewUrl = c.toDataURL('image/jpeg', preset.quality);

  const tr = longest > 420 ? 420 / longest : 1;
  const tc = document.createElement('canvas');
  tc.width = Math.max(1, Math.round(img.naturalWidth * tr));
  tc.height = Math.max(1, Math.round(img.naturalHeight * tr));
  const tctx = tc.getContext('2d', { willReadFrequently: true });
  tctx.drawImage(img, 0, 0, tc.width, tc.height);
  drawWatermark(tctx, tc.width, tc.height, opts.watermark);
  const thumbUrl = tc.toDataURL('image/jpeg', 0.72);

  return {
    previewUrl, thumbUrl, origBytes: buf.byteLength, contentHash,
    previewBytes: atob(previewUrl.split(',')[1]).length,
    thumbBytes: atob(thumbUrl.split(',')[1]).length
  };
}

// ---------- Auto-Sort Script Generator (Windows .bat & Mac .sh) ----------
// ---------- Shared Admin State ----------
const state = {
  loaded: false,
  settings: {
    storageBudgetBytes: 9000000000,
    videoAssetBytes: 0,
    autoCleanLowThresholdMB: 500,
    autoCleanEnabled: true,
    autoLocalFallback: true,
    workerApiUrl: ''
  },
  galleries: []
};
const draft = {
  clientName: '', weddingDate: new Date().toISOString().slice(0, 10), mobile: '',
  qualityPreset: 'balanced', wmText: 'ROYAL WEDDING STUDIO', wmOpacity: 25, wmSize: 100,
  selectionMode: 'total', selectionRule: 'max', selectionLimit: 350,
  validityHours: 24, queuedFiles: [], cancelled: false
};

const slugify = s => String(s || 'other').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'other';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function formatBytes(b) {
  if (!b || b <= 0) return '0 B';
  const u = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.min(u.length - 1, Math.floor(Math.log(b) / Math.log(1024)));
  return (b / Math.pow(1024, i)).toFixed(i >= 2 ? 2 : 0) + ' ' + u[i];
}
function formatCodeTtl(ms) {
  if (ms <= 0) return '00:00';
  const s = Math.ceil(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
function toast(msg, kind = '') {
  document.querySelectorAll('.cg-toast').forEach(n => n.remove());
  const el = document.createElement('div');
  el.className = 'cg-toast ' + kind;
  el.textContent = msg;
  (document.querySelector('#studio-dashboard[open]') || document.body).appendChild(el);
  setTimeout(() => el.remove(), 3200);
}
function copyText(text, label = 'Copied') {
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).then(() => toast(label, 'success')).catch(() => fallbackCopy(text, label));
  } else fallbackCopy(text, label);
}
function fallbackCopy(text, label) {
  const ta = document.createElement('textarea');
  ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); toast(label, 'success'); } catch {}
  ta.remove();
}
function dl(blob, name) {
  const a = document.createElement('a');
  const url = URL.createObjectURL(blob);
  a.href = url; a.download = name; a.rel = 'noopener'; a.style.display = 'none';
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1500);
}

let adminUser, cloudUsage, cloudUnavailable=false, ticker, currentMount;
let localBaseline=new Map();
let pendingSave=Promise.resolve();
function announceFinalizedCount() {
  const count = state.galleries.filter(g => statusOf(g) === 'finalized').length;
  window.dispatchEvent(new CustomEvent('rws:finalized-count', { detail: { count } }));
}
async function load() {
  await pendingSave;
  const saved=await editLocal();
  let remote=[];
  Object.assign(state.settings,saved.settings);
  if(cloudEnabled) {
    try {
      const data=await adminRequest(adminUser);
      remote=data.galleries;cloudUsage=data.usage;cloudUnavailable=false;
      Object.assign(state.settings,data.settings);
    } catch(err) {
      if(err.status===401 || err.status===403 || !state.settings.autoLocalFallback) throw err;
      cloudUnavailable=true;cloudUsage=null;
    }
  }
  state.galleries=[...remote,...saved.galleries];
  localBaseline=new Map(saved.galleries.map(g=>[g.id,structuredClone({...g,photos:null,coverUrl:null})]));
  announceFinalizedCount();
}
// Showcase records use existing studio portfolio images. Keep their galleries,
// previews and credentials in this browser, separate from cloud customers.
let showcaseInstalled=false;
async function installShowcases(signal) {
  if(showcaseInstalled) return;
  const saved=await editLocal();
  if(saved.settings?.showcasesV1) {showcaseInstalled=true;return;}
  const definitions=[
    {name:'Aarav & Meera', entries:[['Haldi','img_haldi.jpg'],['Mehndi','img_mehendi.jpg'],['Wedding Day','img_royal.jpg']]},
    {name:'Kabir & Ananya', entries:[['Pre-Wedding','img_prewed.jpg'],['Bridal Portraits','img_bridal.jpg'],['Sangeet','img_sangeet.jpg']]}
  ];
  const samples=[];
  for(const [index,def] of definitions.entries()) {
    const photos=[],categories=[];
    for(const [category,file] of def.entries) {
      if(signal.aborted) return;
      const res=await fetch(new URL('../'+file,import.meta.url));
      if(!res.ok) throw Error('Sample photo unavailable.');
      const image=await processLocalPhoto(await res.blob(),{qualityPreset:'balanced',watermark:{text:'ROYAL WEDDING STUDIO',opacity:25,size:100}});
      const categoryId=slugify(category);
      categories.push({id:categoryId,name:category,limit:1});
      photos.push({id:'PH-'+crypto.randomUUID(),categoryId,originalFilename:file,relativePath:'Portfolio/'+file,originalSize:image.origBytes,
        contentHash:image.contentHash,thumbBytes:image.thumbBytes,previewBytes:image.previewBytes,thumbUrl:image.thumbUrl,previewUrl:image.previewUrl});
    }
    const accessCodeDisplay=generateAccessCode(), secret=await hashAccessCode(accessCodeDisplay), now=Date.now();
    const selectedIds=index===1 ? [photos[0].id] : [];
    samples.push({id:'RWS-showcase-'+(index+1),showcase:true,clientName:def.name,title:def.name,weddingDate:'',mobile:'',
      coverUrl:photos[0].thumbUrl,createdAt:now,validityHours:168,expiresAt:now+168*3600000,status:selectedIds.length?'in_progress':'awaiting_selection',
      selectionMode:'total',selectionRule:'max',selectionLimit:2,categories,photos,selectedIds,finalizedRecord:null,
      accessCodeDisplay,codeExpiresAt:now+CODE_TTL_MS,codeUsed:false,secret:{...secret,cv:1,revoked:false}});
  }
  if(signal.aborted) return;
  await editLocal(data=>{
    data.settings ||= {};
    if(data.settings.showcasesV1) return;
    for(const g of samples) if(!data.galleries.some(existing=>existing.id===g.id)) data.galleries.push(g);
    data.settings.showcasesV1=true;
  });
  if(signal.aborted) return;
  const refreshed=await editLocal();
  state.galleries=[...state.galleries.filter(g=>g.cloud),...refreshed.galleries];
  Object.assign(state.settings,refreshed.settings);
  localBaseline=new Map(refreshed.galleries.map(g=>[g.id,structuredClone({...g,photos:null,coverUrl:null})]));
  showcaseInstalled=true;
}
// Merge only changed fields. Client selections in another tab survive admin code refreshes.
function saveState() {
  const local=state.galleries.filter(g=>!g.cloud);
  const changes=[],removed=[...localBaseline.keys()].filter(id=>!local.some(g=>g.id===id));
  for(const g of local) {
    const before=localBaseline.get(g.id);
    const patch={};
    for(const k of Object.keys(g)) if(!before || (!['photos','coverUrl'].includes(k) && JSON.stringify(g[k])!==JSON.stringify(before[k]))) patch[k]=g[k];
    if(Object.keys(patch).length) changes.push([g.id,structuredClone(patch),!before]);
  }
  localBaseline=new Map(local.map(g=>[g.id,structuredClone({...g,photos:null,coverUrl:null})]));
  const settings={...state.settings};
  const save=pendingSave.then(()=>editLocal(data=>{
    data.galleries=data.galleries.filter(g=>!removed.includes(g.id));
    for(const [id,patch,isNew] of changes) {
      const old=data.galleries.find(g=>g.id===id);
      if(old) Object.assign(old,patch); else if(isNew) data.galleries.unshift(patch);
    }
    Object.assign(data.settings ||= {},settings);
  }));
  pendingSave=save.catch(err=>toast(err.message || 'Device storage is full.','error'));
  return save;
}
async function manage(g,op,data={}) {
  if(g.cloud) Object.assign(g,await adminRequest(adminUser,'/'+g.id+'/manage',{method:'POST',data:{op,...data}}));
}
function statusOf(g) {
  if (g.status === 'uploading' || g.status === 'deleting') return g.status;
  if (g.status === 'revoked') return 'revoked';
  if (g.status === 'finalized') return 'finalized';
  if (g.expiresAt && Date.now() >= g.expiresAt) return 'expired';
  return g.selectedIds.length > 0 ? 'in_progress' : 'awaiting_selection';
}
function getStorage() {
  if(cloudEnabled && cloudUsage) return {...cloudUsage,gal:cloudUsage.total,vid:0,pct:100*cloudUsage.total/cloudUsage.budget};
  const gal = state.galleries.reduce((s, g) => s + g.photos.reduce((ps, p) => ps + (p.previewBytes || 0) + (p.thumbBytes || 0), 0), 0);
  const budget = state.settings.storageBudgetBytes || 9000000000;
  const vid = state.settings.videoAssetBytes || 0;
  const total = vid + gal;
  return { gal, vid, total, budget, free: Math.max(0, budget - total), pct: Math.min(100, (total / budget) * 100) };
}
function autoCleanExpired(incomingBytes = 0) {
  if (!state.settings.autoCleanEnabled) return 0;
  const threshold = (state.settings.autoCleanLowThresholdMB || 500) * 1024 * 1024;
  let free = getStorage().free - incomingBytes;
  if (free >= threshold) return 0;
  const expired = state.galleries.filter(g => !g.cloud && statusOf(g)==='expired').sort((a, b) => (a.expiresAt || 0) - (b.expiresAt || 0));
  let removed = 0;
  for (const eg of expired) {
    if (free >= threshold) break;
    free += eg.photos.reduce((s, p) => s + (p.previewBytes || 0) + (p.thumbBytes || 0), 0);
    state.galleries = state.galleries.filter(x => x.id !== eg.id);
    removed++;
  }
  if (removed) saveState();
  return removed;
}
async function issueFresh5MinCode(g, bump = false) {
  if (g.cloud) {
    Object.assign(g,await adminRequest(adminUser,'/'+g.id+'/code',{method:'POST',data:{force:true,revoke:bump}}));
    return g.accessCodeDisplay;
  }
  const code = generateAccessCode(10);
  const sec = await hashAccessCode(code);
  g.accessCodeDisplay = code;
  g.codeExpiresAt = Date.now() + CODE_TTL_MS;
  g.codeUsed = false;
  g.secret = { ...sec, cv: bump ? ((g.secret?.cv || 1) + 1) : (g.secret?.cv || 1), revoked: false };
  await saveState();
  return code;
}
function buildWhatsAppMsg(g) { return g.accessCodeDisplay; }

// Modal helper inside dashboard
function openModal(html) {
  document.querySelectorAll('.cg-modal-backdrop').forEach(n => n.remove());
  const bg = document.createElement('div');
  bg.className = 'cg-modal-backdrop';
  bg.innerHTML = `<div class="cg-modal">${html}</div>`;
  (document.querySelector('#studio-dashboard[open]') || document.body).appendChild(bg);
  const close = () => bg.remove();
  bg.onclick = e => { if (e.target === bg) close(); };
  bg.querySelectorAll('[data-close]').forEach(b => b.onclick = close);
  queueMicrotask(()=>bindErrors(bg));
  return { modal: bg.querySelector('.cg-modal'), close };
}

export async function mountClientGalleries(host,{view,navigate,signal,user,verify}) {
  ensureStyles();
  // Dashboard entry already checked membership. A blank draft needs no private
  // records. Verify again before saving it or loading any existing galleries.
  if (signal.aborted) return;
  const mount={host,view,navigate,signal,verify,user};
  if(view==='create') {
    currentMount=mount;
    renderView(mount);
    signal.addEventListener('abort',()=>{
      draft.cancelled=true;
      if(currentMount===mount) currentMount=null;
      host.replaceChildren();
    },{once:true});
    return;
  }
  await verify();
  if(signal.aborted) return;
  adminUser=user;
  await load();
  if(signal.aborted) return;
  if(['overview','all','awaiting','progress'].includes(view)) {
    try {
      await installShowcases(signal);
    } catch {
      if(!signal.aborted) toast('Sample galleries could not be prepared. Reopen this section to retry.', 'error');
    }
    if(signal.aborted) return;
  }
  currentMount=mount;
  renderView(mount);
  let rotating=false;
  ticker=setInterval(async()=>{
    if(rotating || signal.aborted || !host.closest('dialog[open]')) return;
    rotating=true;
    try {
      const now=Date.now();
      host.querySelectorAll('[data-code-ttl]').forEach(el=>{
        const g=state.galleries.find(x=>x.id===el.dataset.codeTtl);
        if(g) el.textContent=formatCodeTtl(Math.max(0,g.codeExpiresAt-now));
      });
      const due=state.galleries.filter(g=>['in_progress','awaiting_selection'].includes(statusOf(g)) && g.codeExpiresAt<=now);
      for(const g of due) await issueFresh5MinCode(g);
      if(due.length && !signal.aborted && view!=='create') renderView(currentMount);
    } catch(err) { if(!signal.aborted) toast(err.message,'error'); } finally { rotating=false; }
  },1000);
  signal.addEventListener('abort',()=>{clearInterval(ticker);draft.cancelled=true;currentMount=null;host.replaceChildren();document.querySelectorAll('.cg-modal-backdrop').forEach(n=>n.remove());},{once:true});
  window.addEventListener('rws:gallery-finalized', async () => {
    if (signal.aborted || view === 'create') return;
    try { await load(); if (!signal.aborted) { announceFinalizedCount(); renderView(currentMount); } } catch {}
  }, { signal });
  announceFinalizedCount();
}
function bindErrors(scope) {
  // Preserve keyboard activation and existing event delegation inside the dashboard.
  for(const el of scope.querySelectorAll('button,input,select')) {
    for(const prop of ['onclick','onchange']) {
      const fn=el[prop];
      if(fn?.constructor.name==='AsyncFunction') el[prop]=function(e) {
        fn.call(this,e).catch(err=>toast(err.message || 'Action failed. Reopen this page to retry.','error'));
      };
    }
  }
}
function renderView(mount) {
  if(!mount) return;
  const {host,view,navigate}=mount;
  if (view === 'overview') renderOverview(host, navigate);
  else if (view === 'create') renderCreate(host, navigate);
  else if (view === 'finalized') renderFinalized(host, navigate);
  else if (view === 'storage') renderStorage(host, navigate);
  else if (view === 'awaiting') renderList(host, navigate, g => statusOf(g) === 'awaiting_selection');
  else if (view === 'progress') renderList(host, navigate, g => statusOf(g) === 'in_progress');
  else if (view === 'expired') renderList(host, navigate, g => ['expired', 'revoked'].includes(statusOf(g)));
  else renderList(host, navigate, () => true);
  if(view!=='create' && cloudUnavailable) {
    const msg=document.createElement('p');msg.setAttribute('role','status');msg.textContent='Cloud galleries are unavailable. Showing galleries saved on this device.';host.prepend(msg);
  }
  bindErrors(host);
  window.lucide?.createIcons();
}

function galleryRow(g) {
  const st = statusOf(g);
  const pct = g.selectionLimit ? Math.min(100, Math.round((g.selectedIds.length / g.selectionLimit) * 100)) : 0;
  const ttlMs = Math.max(0, (g.codeExpiresAt || 0) - Date.now());
  const activeCode = ['awaiting_selection','in_progress'].includes(st);
  return `
    <div class="cg-gal-card">
      <div class="cg-between">
        <div class="cg-row" style="gap:11px;min-width:0">
          ${g.coverUrl ? `<img class="cg-gal-thumb" src="${g.coverUrl}" alt="" />` : '<div class="cg-gal-thumb"></div>'}
          <div>
            <div class="cg-row" style="gap:6px">
              <b style="font-size:14.5px">${esc(g.clientName)}</b>
              ${g.showcase ? '<span class="cg-code-pill">Sample gallery</span>' : ''}
              <span class="cg-status cg-status-${st}">${st.replace('_', ' ')}</span>
            </div>
            <div class="cg-row" style="gap:6px;margin-top:4px;font-size:12px;color:var(--cg-muted)">
              <span>${g.photos.length} photos · ${g.cloud ? "Private R2" : "This browser only"}</span>
              ${activeCode ? `<span class="cg-code-pill">${esc(g.accessCodeDisplay)}</span><span class="cg-code-ttl ${ttlMs < 60000 ? 'urgent' : ''}" data-code-ttl="${g.id}">${formatCodeTtl(ttlMs)}</span>` : ''}
            </div>
          </div>
        </div>
        <div style="min-width:145px">
          <div class="cg-between" style="font-size:11.5px;margin-bottom:3px"><span>Selected</span><b>${g.selectedIds.length}/${g.selectionLimit}</b></div>
          <div class="cg-bar"><span style="width:${pct}%"></span></div>
        </div>
      </div>
      <div class="cg-row" style="padding-top:6px;border-top:1px solid rgba(126,62,52,0.1)">
        ${g.showcase ? `<button type="button" class="cg-pill cg-pill-white" data-sample="${g.id}">View photos</button>` : ''}
        <button type="button" class="cg-pill cg-pill-success" data-wa="${g.id}" ${!activeCode||!g.cloud ? 'disabled title="Remote sharing requires an active cloud gallery"' : ''}>Send Code</button>
        <button type="button" class="cg-pill cg-pill-white" data-copy-code="${g.id}" ${activeCode?'':'disabled'}>Copy Code</button>
        <button type="button" class="cg-pill cg-pill-white" data-new-code="${g.id}" ${activeCode?'':'disabled'}>New 5m Code</button>
        <button type="button" class="cg-pill cg-pill-white" data-cats="${g.id}">Categories</button>
        <button type="button" class="cg-pill cg-pill-white" data-sec="${g.id}">Expiry</button>
        <button type="button" class="cg-pill cg-pill-danger" data-del="${g.id}" style="margin-left:auto">Delete</button>
      </div>
    </div>
  `;
}

function bindRows(host, navigate) {
  host.querySelectorAll('[data-sample]').forEach(button=>button.onclick=()=>{
    const gallery=state.galleries.find(g=>g.showcase && g.id===button.dataset.sample);
    if(!gallery) return;
    openModal(`<div class="cg-between"><h2>${esc(gallery.clientName)}</h2><button type="button" class="cg-pill cg-pill-white" data-close>Close</button></div>
      <p>Sample gallery · ${gallery.photos.length} photos</p>
      <div class="cg-admin-photos">${gallery.photos.map(p=>`<div class="cg-admin-photo"><img src="${esc(p.thumbUrl)}" alt="${esc(p.originalFilename)}"><span>${esc(gallery.categories.find(c=>c.id===p.categoryId)?.name)}</span></div>`).join('')}</div>`);
  });

  host.querySelectorAll('[data-wa]').forEach(b => b.onclick = async () => {
    const g = state.galleries.find(x => x.id === b.dataset.wa);
    if (!g) return;
    if(g.cloud) Object.assign(g,await adminRequest(adminUser,'/'+g.id+'/code',{method:'POST',data:{}}));
    const shownExpiry=g.codeExpiresAt;
    const { modal, close } = openModal(`
      <div class="cg-between" style="margin-bottom:10px"><h2 style="margin:0">Send Code — ${esc(g.clientName)}</h2><button type="button" class="cg-pill cg-pill-white" data-close>Close</button></div>
      <div class="cg-row" style="margin-bottom:10px">
        <button type="button" class="cg-pill cg-pill-dark" id="wa-c">Copy Code (${esc(g.accessCodeDisplay)})</button>
        <button type="button" class="cg-pill cg-pill-white" id="wa-r">New 5m Code</button>
      </div>
      <textarea class="cg-textarea" id="wa-t" rows="10">${esc(buildWhatsAppMsg(g))}</textarea>
      <div class="cg-row" style="margin-top:10px">
        <button type="button" class="cg-pill cg-pill-white" id="wa-ca">Copy Message</button>
        <button type="button" class="cg-pill cg-pill-success" id="wa-s">Share via WhatsApp</button>
      </div>
    `);
    const txt = modal.querySelector('#wa-t');
    modal.querySelector('#wa-c').onclick = () => copyText(g.accessCodeDisplay, 'Code copied');
    modal.querySelector('#wa-ca').onclick = () => copyText(txt.value, 'Message copied');
    modal.querySelector('#wa-r').onclick = async () => { await issueFresh5MinCode(g, false); close(); renderView(currentMount); };
    modal.querySelector('#wa-s').onclick = () => {if(Date.now()>=shownExpiry){toast('This code expired. Request a fresh code.','error');return;}window.open(`https://wa.me/${(g.mobile || '').replace(/\D/g, '')}?text=${encodeURIComponent(txt.value)}`, '_blank', 'noopener');};
  });
  host.querySelectorAll('[data-copy-code]').forEach(b => b.onclick = async () => {
    const g = state.galleries.find(x => x.id === b.dataset.copyCode);
    if(g?.cloud) Object.assign(g,await adminRequest(adminUser,'/'+g.id+'/code',{method:'POST',data:{}}));
    else if(g?.codeUsed || g?.codeExpiresAt<=Date.now()) await issueFresh5MinCode(g);
    if (g) copyText(g.accessCodeDisplay, `Code copied: ${g.accessCodeDisplay}`);
  });
  host.querySelectorAll('[data-new-code]').forEach(b => b.onclick = async () => {
    const g = state.galleries.find(x => x.id === b.dataset.newCode);
    if (!g) return;
    const code = await issueFresh5MinCode(g, false);
    toast(`New 5-min code: ${code}`, 'success');
    renderView(currentMount);
  });
  host.querySelectorAll('[data-cats]').forEach(b => b.onclick = () => openCategories(b.dataset.cats));
  host.querySelectorAll('[data-sec]').forEach(b => b.onclick = () => openSecurity(b.dataset.sec));
  host.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
    const g = state.galleries.find(x => x.id === b.dataset.del);
    if (!g) return;
    const { modal, close } = openModal(`
      <h2 style="margin:0 0 8px">Delete Gallery?</h2>
      <p style="margin:0 0 16px;font-size:13px">Permanently delete <b>${esc(g.clientName)}</b> (${g.photos.length} previews)?</p>
      <div class="cg-row" style="justify-content:flex-end">
        <button type="button" class="cg-pill cg-pill-white" data-close>Cancel</button>
        <button type="button" class="cg-pill cg-pill-danger" id="del-go">Delete Gallery</button>
      </div>
    `);
    modal.querySelector('#del-go').onclick = async () => {
      if(g.cloud) await adminRequest(adminUser,'/'+g.id,{method:'DELETE'});
      state.galleries = state.galleries.filter(x => x.id !== g.id);
      await saveState(); close(); toast(`Deleted ${g.clientName}`, 'success');
      renderView(currentMount);
    };
  });
}

function openCategories(gid) {
  const g = state.galleries.find(x => x.id === gid);
  if (!g) return;
  const { modal, close } = openModal(`
    <div class="cg-between" style="margin-bottom:10px"><h2 style="margin:0">Categories — ${esc(g.clientName)}</h2><button type="button" class="cg-pill cg-pill-white" data-close>Done</button></div>
    <div class="cg-row" style="margin-bottom:10px">
      <input class="cg-input" id="cm-in" style="flex:1" placeholder="New category name" />
      <button type="button" class="cg-pill cg-pill-dark" id="cm-add">Add</button>
    </div>
    <div class="cg-stack" style="gap:6px">
      ${g.categories.map((c, i) => `
        <div class="cg-gal-card" style="flex-direction:row;align-items:center;justify-content:space-between;padding:7px 10px">
          <input class="cg-input" data-ren="${c.id}" value="${esc(c.name)}" style="max-width:220px" />
          <div class="cg-row" style="gap:4px">
            <button type="button" class="cg-pill cg-pill-white" data-up="${i}" ${i === 0 ? 'disabled' : ''}>↑</button>
            <button type="button" class="cg-pill cg-pill-white" data-dn="${i}" ${i === g.categories.length - 1 ? 'disabled' : ''}>↓</button>
          </div>
        </div>
      `).join('')}
    </div>
  `);
  modal.querySelector('#cm-add').onclick = async () => {
    const n = modal.querySelector('#cm-in').value.trim(); if (!n) return;
    g.categories.push({ id: slugify(n), name: n }); await manage(g,'categories',{categories:g.categories}); await saveState(); close(); openCategories(gid);
  };
  modal.querySelectorAll('[data-ren]').forEach(inp => inp.onchange = async () => {
    const c = g.categories.find(x => x.id === inp.dataset.ren);
    if (c && inp.value.trim()) { c.name = inp.value.trim(); await manage(g,'categories',{categories:g.categories}); await saveState(); }
  });
  modal.querySelectorAll('[data-up]').forEach(b => b.onclick = async () => { const i = +b.dataset.up; [g.categories[i-1], g.categories[i]] = [g.categories[i], g.categories[i-1]]; await manage(g,'categories',{categories:g.categories}); await saveState(); close(); openCategories(gid); });
  modal.querySelectorAll('[data-dn]').forEach(b => b.onclick = async () => { const i = +b.dataset.dn; [g.categories[i], g.categories[i+1]] = [g.categories[i+1], g.categories[i]]; await manage(g,'categories',{categories:g.categories}); await saveState(); close(); openCategories(gid); });
}

function openSecurity(gid) {
  const g = state.galleries.find(x => x.id === gid);
  if (!g) return;
  const { modal, close } = openModal(`
    <div class="cg-between" style="margin-bottom:10px"><h2 style="margin:0">Expiry &amp; Security — ${esc(g.clientName)}</h2><button type="button" class="cg-pill cg-pill-white" data-close>Close</button></div>
    <div class="cg-stack" style="gap:10px">
      <div class="cg-row">
        <button type="button" class="cg-pill cg-pill-white" data-ex="24">+24 Hours</button>
        <button type="button" class="cg-pill cg-pill-white" data-ex="48">+48 Hours</button>
        <button type="button" class="cg-pill cg-pill-white" data-ex="168">+7 Days</button>
        <button type="button" class="cg-pill cg-pill-danger" id="ex-now">Expire Now</button>
      </div>
      <div class="cg-row">
        <button type="button" class="cg-pill cg-pill-dark" id="ex-rot">Rotate Code &amp; Kick Sessions</button>
        <button type="button" class="cg-pill cg-pill-danger" id="ex-rev">Revoke Access</button>
        <button type="button" class="cg-pill cg-pill-white" id="ex-rst">Reset Selection</button>
      </div>
    </div>
  `);
  modal.querySelectorAll('[data-ex]').forEach(b => b.onclick = async () => {
    await manage(g,'extend',{hours:Number(b.dataset.ex)});
    if(!g.cloud) g.expiresAt = Math.max(Date.now(), g.expiresAt || Date.now()) + Number(b.dataset.ex) * 3600000;
    g.status = g.selectedIds.length ? 'in_progress' : 'awaiting_selection'; if(g.secret) g.secret.revoked = false;
    await issueFresh5MinCode(g, false); close(); renderView(currentMount); toast('Extended!', 'success');
  });
  modal.querySelector('#ex-now').onclick = async () => { await manage(g,'expire'); g.expiresAt = Date.now() - 1000; g.status = 'expired'; saveState(); close(); renderView(currentMount); };
  modal.querySelector('#ex-rot').onclick = async () => { const c = await issueFresh5MinCode(g, true); close(); renderView(currentMount); toast(`New Code: ${c}`, 'success'); };
  modal.querySelector('#ex-rev').onclick = async () => { await manage(g,'revoke'); if(g.secret){g.secret.revoked = true; g.secret.cv++;} g.status = 'revoked'; saveState(); close(); renderView(currentMount); };
  modal.querySelector('#ex-rst').onclick = async () => { await manage(g,'reset'); g.selectedIds = []; g.finalizedRecord = null; g.status = 'awaiting_selection'; saveState(); close(); renderView(currentMount); };
}

function renderOverview(host, navigate) {
  const st = getStorage();
  const photos = state.galleries.reduce((s, g) => s + g.photos.length, 0);
  const fin = state.galleries.filter(g => statusOf(g) === 'finalized').length;
  host.innerHTML = `
    <div class="cg-metrics-4">
      <article class="sd-glass cg-metric cg-metric-accent"><strong>${state.galleries.length}</strong><span>Galleries</span></article>
      <article class="sd-glass cg-metric"><strong>${photos}</strong><span>Previews</span></article>
      <button type="button" class="sd-glass cg-metric" id="ov-finalized"><strong>${fin}</strong><span>Finalized Selections</span></button>
      <article class="sd-glass cg-metric"><strong>${formatBytes(st.free)}</strong><span>${cloudEnabled && !cloudUnavailable?'Available R2 budget':'Local gallery budget remaining'}</span></article>
    </div>
    <article class="sd-glass sd-card">
      <div class="cg-between" style="margin-bottom:10px">
        <h2 style="margin:0">Client Galleries</h2>
        <div class="cg-row">
          <button type="button" class="cg-pill cg-pill-white" id="ov-open-portal">Open Client Access Page</button>
          <button type="button" class="cg-pill cg-pill-dark" id="ov-new">+ New Gallery</button>
        </div>
      </div>
      <div class="cg-stack">${state.galleries.length ? state.galleries.map(galleryRow).join('') : '<p style="margin:0;color:var(--cg-muted)">No galleries yet. Click + New Gallery to create your first client gallery.</p>'}</div>
    </article>
  `;
  host.querySelector('#ov-finalized').onclick = () => navigate('cg-finalized');
  host.querySelector('#ov-new').onclick = () => navigate('cg-create');
  host.querySelector('#ov-open-portal').onclick = () => window.open(new URL('../index.html#client-access',import.meta.url),'_blank','noopener');
  bindRows(host, navigate);
}

function renderList(host, navigate, pred) {
  const list = state.galleries.filter(pred);
  host.innerHTML = `<article class="sd-glass sd-card"><div class="cg-stack">${list.length ? list.map(galleryRow).join('') : '<p style="margin:0;color:var(--cg-muted)">No galleries in this section.</p>'}</div></article>`;
  bindRows(host, navigate);
}

function renderCreate(host, navigate) {
  const preset = QUALITY_PRESETS[draft.qualityPreset];
  host.innerHTML = `
    <div class="cg-stack">
      <div class="cg-grid-2">
        <article class="sd-glass sd-card">
          <h2>Client &amp; Access</h2>
          <div class="cg-field"><label>Client Name *</label><input class="cg-input" id="c-name" value="${esc(draft.clientName)}" placeholder="Rohan &amp; Ananya" /></div>
          <div class="cg-grid-2">
            <div class="cg-field"><label>Wedding Date</label><input class="cg-input" type="date" id="c-date" value="${esc(draft.weddingDate)}" /></div>
            <div class="cg-field"><label>WhatsApp (Optional)</label><input class="cg-input" id="c-mob" value="${esc(draft.mobile)}" placeholder="9198XXXXXXXX" /></div>
          </div>
          <div class="cg-field">
            <label>Gallery Validity</label>
            <select class="cg-select" id="c-val">
              <option value="12" ${draft.validityHours == 12 ? 'selected' : ''}>12 Hours</option>
              <option value="24" ${draft.validityHours == 24 ? 'selected' : ''}>24 Hours</option>
              <option value="48" ${draft.validityHours == 48 ? 'selected' : ''}>48 Hours</option>
              <option value="72" ${draft.validityHours == 72 ? 'selected' : ''}>72 Hours</option>
              <option value="168" ${draft.validityHours == 168 ? 'selected' : ''}>7 Days</option>
            </select>
          </div>
          <div class="cg-grid-2">
            <div class="cg-field">
              <label>Selection Mode</label>
              <select class="cg-select" id="c-mode">
                <option value="total" ${draft.selectionMode === 'total' ? 'selected' : ''}>Total Limit</option>
                <option value="category" ${draft.selectionMode === 'category' ? 'selected' : ''}>Category-wise</option>
              </select>
            </div>
            <div class="cg-field">
              <label>Rule</label>
              <select class="cg-select" id="c-rule">
                <option value="max" ${draft.selectionRule === 'max' ? 'selected' : ''}>Up to Limit</option>
                <option value="exact" ${draft.selectionRule === 'exact' ? 'selected' : ''}>Exact Count</option>
              </select>
            </div>
          </div>
          <div class="cg-chips" style="margin-bottom:8px">
            ${QUICK_LIMITS.map(n => `<button type="button" class="cg-chip ${draft.selectionLimit === n ? 'active' : ''}" data-ql="${n}">${n}</button>`).join('')}
          </div>
          <input class="cg-input" type="number" min="1" id="c-limit" value="${draft.selectionLimit}" />
        </article>

        <article class="sd-glass sd-card">
          <h2>Watermark &amp; Quality</h2>
          <div class="cg-grid-2">
            <div class="cg-field">
              <label>Quality</label>
              <select class="cg-select" id="c-qual">
                <option value="standard" ${draft.qualityPreset === 'standard' ? 'selected' : ''}>Standard (1200 px)</option>
                <option value="balanced" ${draft.qualityPreset === 'balanced' ? 'selected' : ''}>Balanced (1600 px)</option>
                <option value="high" ${draft.qualityPreset === 'high' ? 'selected' : ''}>High Clarity (1920 px)</option>
              </select>
            </div>
            <div class="cg-field"><label>Watermark</label><input class="cg-input" id="c-wm" value="${esc(draft.wmText)}" /></div>
          </div>
          <div class="cg-grid-2">
            <div class="cg-field"><label>Opacity: <b id="c-op-v">${draft.wmOpacity}%</b></label><input type="range" id="c-op" min="15" max="45" value="${draft.wmOpacity}" /></div>
            <div class="cg-field"><label>Size: <b id="c-sz-v">${draft.wmSize}%</b></label><input type="range" id="c-sz" min="60" max="140" value="${draft.wmSize}" /></div>
          </div>
          <div class="cg-wm-stage"><canvas id="c-wm-canvas"></canvas></div>
        </article>
      </div>

      <article class="sd-glass sd-card">
        <h2>Upload Photos / Folder</h2>
        <div class="cg-dropzone" id="c-drop">
          <div class="cg-row" style="justify-content:center">
            <label class="cg-pill cg-pill-dark" style="cursor:pointer">Select Folder<input type="file" id="c-folder" webkitdirectory directory multiple hidden /></label>
            <label class="cg-pill cg-pill-white" style="cursor:pointer">Select Photos<input type="file" id="c-files" accept="image/*" multiple hidden /></label>
          </div>
          <p style="font-size:12px;color:var(--cg-muted);margin:10px 0 0"><b id="c-q-cnt">${draft.queuedFiles.length}</b> photos · Est. <b id="c-q-est">${((draft.queuedFiles.length * preset.avgKB) / 1024).toFixed(1)} MB</b></p>
        </div>
        <div id="c-up-wrap" style="margin-top:10px" hidden>
          <div class="cg-between" style="font-size:12px;margin-bottom:4px"><span id="c-up-lbl">Processing…</span><button type="button" class="cg-pill cg-pill-danger" id="c-cancel">Cancel</button></div>
          <div class="cg-bar"><span id="c-up-bar" style="width:0%"></span></div>
        </div>
        <div id="c-cats-out" style="margin-top:10px"></div>
      </article>

      <div class="cg-between">
        <span id="c-err-msg" style="color:#8c231a;font-size:12.5px;font-weight:600"></span>
        <button type="button" class="cg-pill cg-pill-accent" id="c-publish" style="min-height:40px;padding:0 22px">Save &amp; Publish Gallery</button>
      </div>
    </div>
  `;

  const wmCanvas = host.querySelector('#c-wm-canvas');
  const previewImg = new Image();
  previewImg.onload = () => redrawWm();
  previewImg.src = new URL('../img_royal.jpg', import.meta.url).href;
  function redrawWm() {
    if(!previewImg.naturalWidth || !previewImg.naturalHeight) return;
    const w = 440, h = Math.round((previewImg.naturalHeight / previewImg.naturalWidth) * 440) || 250;
    wmCanvas.width = w; wmCanvas.height = h;
    const ctx = wmCanvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(previewImg, 0, 0, w, h);
    drawWatermark(ctx, w, h, { text: draft.wmText, opacity: draft.wmOpacity, size: draft.wmSize });
  }

  host.querySelector('#c-name').oninput = e => { draft.clientName = e.target.value; host.querySelector('#c-err-msg').textContent = ''; };
  host.querySelector('#c-date').oninput = e => draft.weddingDate = e.target.value;
  host.querySelector('#c-mob').oninput = e => draft.mobile = e.target.value;
  host.querySelector('#c-val').onchange = e => draft.validityHours = Number(e.target.value);
  host.querySelector('#c-mode').onchange = e => {draft.selectionMode = e.target.value;refreshQ();};
  host.querySelector('#c-rule').onchange = e => draft.selectionRule = e.target.value;
  host.querySelector('#c-limit').oninput = e => draft.selectionLimit = Math.max(1, Number(e.target.value) || 1);
  host.querySelectorAll('[data-ql]').forEach(b => b.onclick = () => {
    draft.selectionLimit = Number(b.dataset.ql);
    host.querySelector('#c-limit').value = draft.selectionLimit;
    host.querySelectorAll('[data-ql]').forEach(x => x.classList.toggle('active', x === b));
  });
  host.querySelector('#c-qual').onchange = e => { draft.qualityPreset = e.target.value; refreshQ(); };
  host.querySelector('#c-wm').oninput = e => { draft.wmText = e.target.value; redrawWm(); };
  host.querySelector('#c-op').oninput = e => { draft.wmOpacity = Number(e.target.value); host.querySelector('#c-op-v').textContent = draft.wmOpacity + '%'; redrawWm(); };
  host.querySelector('#c-sz').oninput = e => { draft.wmSize = Number(e.target.value); host.querySelector('#c-sz-v').textContent = draft.wmSize + '%'; redrawWm(); };

  function detectCat(p) {
    const parts = (p || '').split('/').filter(Boolean);
    const f = parts.length >= 2 ? parts[parts.length - 2] : 'Other';
    return DEFAULT_CATEGORIES.find(c => c.toLowerCase() === f.toLowerCase()) || f || 'Other';
  }
  function enqueue(files) {
    Array.from(files).filter(f => f.type.startsWith('image/') || /\.(jpe?g|png|webp)$/i.test(f.name)).forEach(f => {
      const rp = f.webkitRelativePath || `Uploaded/${f.name}`;
      const cn = f.webkitRelativePath ? detectCat(rp) : 'Other';
      draft.queuedFiles.push({ file: f, relPath: rp, catName: cn, categoryId: slugify(cn) });
    });
    host.querySelector('#c-err-msg').textContent = '';
    refreshQ();
  }
  function refreshQ() {
    const pr = QUALITY_PRESETS[draft.qualityPreset];
    host.querySelector('#c-q-cnt').textContent = draft.queuedFiles.length;
    host.querySelector('#c-q-est').textContent = ((draft.queuedFiles.length * pr.avgKB) / 1024).toFixed(1) + ' MB';
    draft.categoryLimits ||= Object.create(null);
    const m = Object.create(null); draft.queuedFiles.forEach(q => { m[q.catName] = (m[q.catName] || 0) + 1; });
    host.querySelector('#c-cats-out').innerHTML = Object.keys(m).length ? `<div class="cg-chips">${Object.entries(m).map(([k, v]) => `<span class="cg-chip active">${esc(k)}: ${v}</span>`).join('')}</div>` : '';
    if(draft.selectionMode==='category') {
      for(const [name,count] of Object.entries(m)) {
        const id=slugify(name), label=document.createElement('label'), input=document.createElement('input');
        input.type='number';input.min='0';input.max=count;input.value=Math.min(count,draft.categoryLimits[id]??count);
        input.className='cg-input';label.textContent=name+' selection limit';label.className='cg-field';
        const update=()=>{draft.categoryLimits[id]=Math.max(0,Math.min(count,Math.floor(Number(input.value)||0)));};
        update();input.oninput=update;label.append(input);host.querySelector('#c-cats-out').append(label);
      }
    }
  }
  refreshQ();

  host.querySelector('#c-folder').onchange = e => enqueue(e.target.files);
  host.querySelector('#c-files').onchange = e => enqueue(e.target.files);
  const dz = host.querySelector('#c-drop');
  dz.ondragover = e => { e.preventDefault(); dz.classList.add('dragover'); };
  dz.ondragleave = () => dz.classList.remove('dragover');
  dz.ondrop = e => { e.preventDefault(); dz.classList.remove('dragover'); enqueue(e.dataTransfer.files); };
  host.querySelector('#c-cancel').onclick = () => { draft.cancelled = true; };

  host.querySelector('#c-publish').onclick = async () => {
    const errEl = host.querySelector('#c-err-msg');
    draft.clientName = host.querySelector('#c-name').value;
    draft.weddingDate = host.querySelector('#c-date').value;
    draft.mobile = host.querySelector('#c-mob').value;
    draft.validityHours = Number(host.querySelector('#c-val').value) || 24;
    draft.selectionMode = host.querySelector('#c-mode').value;
    draft.selectionRule = host.querySelector('#c-rule').value;
    draft.selectionLimit = Math.max(1, Number(host.querySelector('#c-limit').value) || 1);
    const cName = draft.clientName.trim();
    if(cName.length>120 || !Number.isSafeInteger(draft.selectionLimit) || draft.selectionLimit>5000) {errEl.textContent='Use a name up to 120 characters and a whole-number limit between 1 and 5000.';return;}
    if (!cName) { errEl.textContent = 'Enter Client Name.'; return; }
    if (!draft.queuedFiles.length) { errEl.textContent = 'Select a folder or photos first.'; return; }

    const pubBtn = host.querySelector('#c-publish');
    pubBtn.disabled = true;
    const mount=currentMount;
    errEl.textContent='Checking gallery access…';
    try {
      await mount.verify();
      if(mount.signal.aborted) return;
      adminUser=mount.user;
      await load();
      if(mount.signal.aborted) return;
    } catch(error) {
      errEl.textContent=error.message==='admin-required' || error.code==='permission-denied'
        ? 'Sign in again with a studio admin account to save this gallery.'
        : error.name==='SecurityError' || error.name==='InvalidStateError'
        ? 'Allow browser storage or open the preview in a separate tab, then try saving again.'
        : 'Unable to check gallery access or storage. Check your connection and try saving again.';
      pubBtn.disabled=false;return;
    }
    errEl.textContent='';
    const wrap = host.querySelector('#c-up-wrap'), bar = host.querySelector('#c-up-bar'), lbl = host.querySelector('#c-up-lbl');
    wrap.hidden = false; draft.cancelled = false;

    if (!cloudEnabled) autoCleanExpired(draft.queuedFiles.length * (QUALITY_PRESETS[draft.qualityPreset]?.avgKB || 380) * 1024);
    const seen = new Set(), photos = [], cats = new Map(), failed=[];
    const wm = { text: draft.wmText, opacity: draft.wmOpacity, size: draft.wmSize };

    for (let i = 0; i < draft.queuedFiles.length; i++) {
      if (draft.cancelled) { wrap.hidden = true; pubBtn.disabled = false; return; }
      const q = draft.queuedFiles[i];
      lbl.textContent = `Processing ${i + 1} / ${draft.queuedFiles.length}`;
      bar.style.width = Math.round(((i + 1) / draft.queuedFiles.length) * 100) + '%';
      try {
        const r = await processLocalPhoto(q.file, { qualityPreset: draft.qualityPreset, watermark: wm });
        if (seen.has(r.contentHash)) continue;
        seen.add(r.contentHash);
        const pid = 'PH-'+crypto.randomUUID();
        cats.set(q.categoryId, { id: q.categoryId, name: q.catName });
        photos.push({
          id: pid, originalFilename: q.file.name, relativePath: q.relPath,
          categoryId: q.categoryId, originalSize: r.origBytes, previewBytes: r.previewBytes,
          thumbBytes: r.thumbBytes, contentHash: r.contentHash, previewUrl: r.previewUrl, thumbUrl: r.thumbUrl
        });
      } catch { failed.push(q.file.name); }
    }
    if(draft.cancelled) {wrap.hidden=true;pubBtn.disabled=false;return;}
    if(failed.length) {
      errEl.textContent='Could not prepare '+failed.length+' file(s): '+failed.slice(0,3).join(', ')+'. Reselect the folder with supported images.';
      draft.queuedFiles=[];refreshQ();pubBtn.disabled=false;wrap.hidden=true;return;
    }
    if (!photos.length) { pubBtn.disabled = false; wrap.hidden = true; errEl.textContent = 'No supported JPG/PNG/WebP images found.'; return; }

    const gid = 'RWS-'+crypto.randomUUID();
    const code = generateAccessCode(10);
    const sec = await hashAccessCode(code);
    const now = Date.now();
    const gallery = {
      id: gid, clientName: cName, title: cName, weddingDate: draft.weddingDate, mobile: draft.mobile.trim(),
      coverUrl: photos[0]?.thumbUrl || '', createdAt: now, validityHours: draft.validityHours,
      expiresAt: now + draft.validityHours * 3600000, status: 'awaiting_selection',
      selectionMode: draft.selectionMode, selectionRule: draft.selectionRule,
      selectionLimit: Math.min(draft.selectionLimit, photos.length),
      categories: Array.from(cats.values(),c=>({...c,limit:Math.min(draft.categoryLimits?.[c.id]??photos.length,photos.filter(p=>p.categoryId===c.id).length)})), photos, selectedIds: [], finalizedRecord: null,
      accessCodeDisplay: code, codeExpiresAt: now + CODE_TTL_MS, codeUsed: false,
      secret: { ...sec, cv: 1, revoked: false }
    };
    if(gallery.selectionMode==='category') {
      gallery.selectionLimit=gallery.categories.reduce((sum,c)=>sum+c.limit,0);
      if(!gallery.selectionLimit || gallery.selectionLimit>5000){pubBtn.disabled=false;wrap.hidden=true;errEl.textContent='Category limits must total 1 to 5000.';return;}
    }
    try {
      if(cloudEnabled && !cloudUnavailable) {
        try {
          Object.assign(gallery,await sendGallery(adminUser,gallery,(n,total)=>{
            lbl.textContent='Uploading protected previews '+n+' / '+total;
            bar.style.width=100*n/total+'%';
          },()=>draft.cancelled),{cloud:true});
        } catch(err) {
          if(err.status!==507 || !state.settings.autoLocalFallback) throw err;
          toast('R2 budget reached. Saving on this device only.');
        }
      }
      if(!gallery.cloud) {
        if(cloudUnavailable && !state.settings.autoLocalFallback) throw Error("Reconnect the gallery Worker before publishing.");
        const storage=await navigator.storage?.estimate?.();
        const bytes=photos.reduce((s,p)=>s+p.previewBytes+p.thumbBytes,0);
        if(storage?.quota && bytes*1.4>storage.quota-storage.usage) throw Error('Device storage is full.');
      }
      state.galleries.unshift(gallery);
      await saveState();
    } catch(err) {
      state.galleries=state.galleries.filter(x=>x.id!==gid);
      errEl.textContent=err.message;pubBtn.disabled=false;wrap.hidden=true;return;
    }
    draft.queuedFiles = []; draft.clientName = '';draft.categoryLimits=Object.create(null);
    toast(`${gallery.cloud?'Gallery published':'Gallery saved on this browser'} · 5-min code: ${gallery.accessCodeDisplay}`, 'success');
    navigate('cg-all');
  };
}

function renderFinalized(host, navigate) {
  const list = state.galleries.filter(g => statusOf(g) === 'finalized')
    .sort((a, b) => (b.finalizedRecord?.submittedAt || 0) - (a.finalizedRecord?.submittedAt || 0));
  if (!list.length) {
    host.innerHTML = `<article class="sd-glass sd-card"><p style="margin:0;color:var(--cg-muted)">No finalized selections yet. Albums appear here when a client confirms Final Submit.</p></article>`;
    return;
  }
  host.innerHTML = `<div class="cg-stack">${list.map(g => {
    const sel = finalizedPhotos(g);
    return `
      <article class="sd-glass sd-card">
        <div class="cg-between" style="margin-bottom:10px">
          <div><b style="font-size:16px">${esc(g.clientName)}</b> · ${sel.length} / ${g.photos.length} photos
            ${g.finalizedRecord?.submittedAt ? `<div>Submitted ${esc(new Date(g.finalizedRecord.submittedAt).toLocaleString())}</div>` : ''}
          </div>
          <div class="cg-row">
            <button type="button" class="cg-pill cg-pill-white" data-reopen="${g.id}">Reopen</button>
            <button type="button" class="cg-pill cg-pill-danger" data-del="${g.id}">Delete</button>
          </div>
        </div>
        <div class="cg-row" style="margin-bottom:8px">
          <button type="button" class="cg-pill cg-pill-accent" data-dl-bat="${g.id}">Auto Move (Windows)</button>
          <button type="button" class="cg-pill cg-pill-dark" data-dl-sh="${g.id}">Auto Move (Mac)</button>
          <button type="button" class="cg-pill cg-pill-white" data-ext-fs="${g.id}">Copy verified originals</button>
        </div>
        <p style="margin:0 0 12px;font-size:11.5px;color:var(--cg-muted)">Auto Move · ${movePlan(sel).entries.length} of ${sel.length} ready. Save the downloaded script at the top of the original upload folder. Windows users can double-click the .bat file. On Mac, open Terminal, type <code>bash </code> followed by a space, drag the .command file in and press Return. Keep a backup. Verified originals move into Client_Selected_Photos with subfolders preserved. Missing, changed or existing files are skipped. Other extensions, including unselected RAW files, stay in place.</p>
        <div class="cg-admin-photos">
          ${sel.map(p => `<div class="cg-admin-photo"><img src="${esc(p.thumbUrl)}" alt="" loading="lazy" /><span>${esc(p.relativePath || p.originalFilename)}</span></div>`).join('')}
        </div>
      </article>
    `;
  }).join('')}</div>`;

  bindRows(host, navigate);
  host.querySelectorAll('[data-reopen]').forEach(b => b.onclick = async () => {
    const g = state.galleries.find(x => x.id === b.dataset.reopen);
    await manage(g,'reopen'); g.status = 'in_progress'; g.finalizedRecord = null;
    await issueFresh5MinCode(g, false); renderView(currentMount); toast('Reopened', 'success');
  });
  for(const button of host.querySelectorAll('[data-dl-bat],[data-dl-sh]')){
    const g=state.galleries.find(x=>x.id===(button.dataset.dlBat||button.dataset.dlSh));
    try {
      const out=generateAutoMoveScript(g.clientName,finalizedPhotos(g),button.dataset.dlBat?'bat':'sh');
      const link=document.createElement('a');link.className=button.className;link.textContent=button.textContent;link.download=out.filename;
      link.href=URL.createObjectURL(new Blob([out.content],{type:'application/octet-stream'}));button.replaceWith(link);
      currentMount.signal.addEventListener('abort',()=>URL.revokeObjectURL(link.href),{once:true});
    }catch(e){button.onclick=()=>toast(e.message,'error')}
  }
  host.querySelectorAll('[data-ext-fs]').forEach(b => b.onclick = async () => {
    const g = state.galleries.find(x => x.id === b.dataset.extFs);
    const sel = finalizedPhotos(g);
    if (typeof window.showDirectoryPicker !== 'function') return toast('Use Auto Move (Windows/Mac) on this browser.', 'error');
    try {
      const src = await window.showDirectoryPicker({ mode: 'read' });
      const dest = await window.showDirectoryPicker({ mode: 'readwrite' });
      const root=await dest.getDirectoryHandle('Client_Selected_Photos_'+crypto.randomUUID(),{create:true});
      let ok=0;
      for(const p of sel) {
        const parts=p.relativePath.split('/').slice(1);
        if(!parts.length || parts.some(x=>!x||x==='.'||x==='..')) continue;
        try {
          let from=src,to=root;
          for(const part of parts.slice(0,-1)) {
            from=await from.getDirectoryHandle(part);to=await to.getDirectoryHandle(part,{create:true});
          }
          const file=await (await from.getFileHandle(parts.at(-1))).getFile();
          if(file.size!==p.originalSize || await sha256Buffer(await file.arrayBuffer())!==p.contentHash) continue;
          const out=await (await to.getFileHandle(parts.at(-1),{create:true})).createWritable();
          await out.write(file);await out.close();ok++;
        } catch(err) { if(err.name!=='NotFoundError') throw err; }
      }
      toast(`Copied ${ok}/${sel.length} verified originals. ${sel.length-ok} missing or changed.`);
    } catch(err) { if(err.name!=='AbortError') toast(err.message,'error'); }
  });
}

function renderStorage(host) {
  const st = getStorage();
  host.innerHTML = `
    <article class="sd-glass sd-card">
      <h2>${cloudEnabled && !cloudUnavailable?'Private Cloudflare R2':'Local previews · R2 disconnected'} (${st.pct.toFixed(1)}% Used)</h2>
      <div class="cg-bar" style="height:10px;margin:10px 0"><span style="width:${st.pct.toFixed(1)}%"></span></div>
      <div class="cg-grid-3" style="margin:12px 0">
        <div class="cg-gal-card"><small>Videos</small><b>${formatBytes(st.vid)}</b></div>
        <div class="cg-gal-card"><small>Gallery Previews</small><b>${formatBytes(st.gal)}</b></div>
        <div class="cg-gal-card"><small>Budget remaining</small><b>${formatBytes(st.free)}</b></div>
      </div>
      <div class="cg-field" style="max-width:340px">
        <label>Auto-Delete Expired Galleries Below (MB Free)</label>
        <input class="cg-input" type="number" id="s-low-mb" min="100" max="5000" value="${state.settings.autoCleanLowThresholdMB || 500}" />
      </div>
      <label style="display:flex;align-items:center;gap:8px;font-size:12.5px;margin:4px 0 6px;cursor:pointer">
        <input type="checkbox" id="s-autoclean" ${state.settings.autoCleanEnabled ? 'checked' : ''} />
        <span>Auto-delete expired galleries when free space drops below threshold</span>
      </label>
      <label style="display:flex;align-items:center;gap:8px;font-size:12.5px;margin:0 0 14px;cursor:pointer">
        <input type="checkbox" id="s-autolocal" ${state.settings.autoLocalFallback ? 'checked' : ''} />
        <span>Automatically save to local device storage when Cloudflare R2 is full</span>
      </label>
      <p>${cloudEnabled && !cloudUnavailable?'Private previews are stored in the studio bucket.':'Galleries saved here open only in this browser profile. Configure the private Worker for client access on other devices.'}</p>
      <div class="cg-row">
        <button type="button" class="cg-pill cg-pill-dark" id="s-save">Save Settings</button>
        <button type="button" class="cg-pill cg-pill-white" id="s-clean">Clean Expired Now</button>
        <button type="button" class="cg-pill cg-pill-white" id="s-local">Export Local Manifest</button>
      </div>
    </article>
  `;
  host.querySelector('#s-save').onclick = async () => {
    state.settings.autoCleanLowThresholdMB = Math.max(100, Number(host.querySelector('#s-low-mb').value) || 500);
    state.settings.autoCleanEnabled = host.querySelector('#s-autoclean').checked;
    state.settings.autoLocalFallback = host.querySelector('#s-autolocal').checked;
    if(cloudEnabled) await adminRequest(adminUser,'/settings',{method:'POST',data:state.settings});
    saveState(); toast('Settings saved', 'success');
  };
  host.querySelector('#s-clean').onclick = async () => {
    if(!confirm('Delete expired galleries and their previews?')) return;
    if(cloudEnabled) await adminRequest(adminUser,'/cleanup',{method:'POST',data:{}});
    const before = state.galleries.length;
    state.galleries = state.galleries.filter(g => statusOf(g)!=='expired');
    saveState(); renderView(currentMount);
    toast(before - state.galleries.length ? `Deleted ${before - state.galleries.length} expired galleries.` : 'No expired galleries.', 'success');
  };
  host.querySelector('#s-local').onclick = async () => {
    if (typeof window.showDirectoryPicker === 'function') {
      try {
        const dir = await window.showDirectoryPicker({ mode: 'readwrite' });
        const root = await dir.getDirectoryHandle('Royal_Wedding_Studio_Backup', { create: true });
        for (const g of state.galleries) {
          const fh = await root.getFileHandle(`${slugify(g.clientName)}_${g.id}.json`, { create: true });
          const w = await fh.createWritable();
          await w.write(JSON.stringify({ id: g.id, clientName: g.clientName, status: statusOf(g), selectedIds: g.selectedIds, photos: g.photos.map(p => ({ id: p.id, file: p.originalFilename, path: p.relativePath })) }, null, 2));
          await w.close();
        }
        return toast(`Saved ${state.galleries.length} galleries locally!`, 'success');
      } catch {}
    }
    dl(new Blob([JSON.stringify(state.galleries.map(g => ({ id: g.id, clientName: g.clientName, status: statusOf(g), selectedIds: g.selectedIds })), null, 2)], { type: 'application/json' }), 'Royal_Wedding_Studio_Backup.json');
    toast('Exported the gallery manifest.', 'success');
  };
}
