import {cloudEnabled,editLocal,request} from './gallery-store.js';
/**
 * Royal Wedding Studio — Unified Client Access & Private Gallery Portal (dist/gallery/client-view.js)
 * Opens via #client-access, ?client-access, or `window.dispatchEvent(new CustomEvent('rws:open-client-portal'))`.
 * Verifies 5-minute auto-expiring access codes via Cloudflare Worker API (production) or IndexedDB (local browser).
 */

const STORAGE_KEY = 'rws_client_galleries_prod_v1';
const cssHref = new URL('./client-view.css?v=1', import.meta.url).href;

function ensureStyles() {
  if (!document.querySelector(`link[href="${cssHref}"]`)) {
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = cssHref;
    document.head.appendChild(l);
  }
}

const toHex = buf => Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');
const fromHex = hex => {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
};
async function hashAccessCode(code, saltHex) {
  const salt = fromHex(saltHex);
  const keyMat = await crypto.subtle.importKey('raw', new TextEncoder().encode(code.trim().toUpperCase()), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, keyMat, 256);
  return toHex(bits);
}
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function formatTimer(ms) {
  if (ms <= 0) return '00h : 00m : 00s';
  const s = Math.floor(ms / 1000);
  return `${String(Math.floor(s / 3600)).padStart(2, '0')}h : ${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}m : ${String(s % 60).padStart(2, '0')}s`;
}

let portalEl = null;
let unlockedGallery = null;
let sessionVersion, pending=false;
function openGallery(g) {
  unlockedGallery=g;
  sessionVersion=g.secret?.cv;
  sessionStorage.setItem('rws_open_gallery',JSON.stringify({id:g.id,cloud:g.cloud===true,cv:sessionVersion}));
  Object.assign(ui,{cat:'all',filter:'all',lb:-1,zoom:false,review:false});
  renderPortal();
}
function localAllowed(g) {
  return g && g.secret?.cv===sessionVersion && !g.secret.revoked && g.expiresAt>Date.now() && !['revoked','expired'].includes(g.status);
}
async function change(g,id,confirmed=false) {
  if(pending) return;
  pending=true;
  const selected=!g.selectedIds.includes(id);
  try {
    let result;
    if(g.cloud) result=await request('gallery/'+g.id+'/'+(confirmed?'finalize':'select'),{method:'POST',data:confirmed?{confirmed:true}:{id,selected}});
    else result=await editLocal(data=>{
      const item=data.galleries.find(x=>x.id===g.id);
      if(!localAllowed(item)) throw Error('Gallery access has ended.');
      if(item.status==='finalized') throw Error('Selection is finalized.');
      if(confirmed) {
        const n=item.selectedIds.length;
        if(!n || n>item.selectionLimit || (item.selectionRule==='exact' && n!==item.selectionLimit)) throw Error('Review your selection count.');
        item.status='finalized';
        item.finalizedRecord={submittedAt:Date.now(),totalSelected:n,photoIds:[...item.selectedIds]};
      } else {
        if(!item.photos.some(p=>p.id===id)) throw Error('Unknown photo.');
        const ids=new Set(item.selectedIds);if(selected) ids.add(id);else ids.delete(id);
        if(selected && item.selectionMode==='category') {
          const cat=item.photos.find(p=>p.id===id).categoryId, limit=item.categories.find(c=>c.id===cat)?.limit;
          if(item.photos.filter(p=>p.categoryId===cat && ids.has(p.id)).length>limit) throw Error('Category selection limit reached.');
        }
        if(ids.size>item.selectionLimit) throw Error('Selection limit reached.');
        item.selectedIds=[...ids];item.status=ids.size?'in_progress':'awaiting_selection';
      }
      return item;
    });
    Object.assign(g,result);
    if(confirmed) ui.review=false;
    renderPortal();
  } catch(err) {
    if(err.status===401||err.status===410) {g.status='expired';renderPortal();}
    else if(portalEl) {
      let notice=portalEl.querySelector('[data-selection-error]');
      if(!notice){notice=document.createElement('div');notice.dataset.selectionError='';notice.setAttribute('role','alert');portalEl.append(notice);}
      notice.textContent=err.message;
    }
    if (confirmed && (result?.status === 'finalized' || !g.cloud)) {
      window.dispatchEvent(new CustomEvent('rws:gallery-finalized', { detail: { galleryId: g.id } }));
    }
  } finally {pending=false;}
}
let timerInterval = null;
const rateLimit = { attempts: 0, lockedUntil: 0 };
const ui = { cat: 'all', filter: 'all', lb: -1, zoom: false, review: false };

function closePortal() {
  clearInterval(timerInterval);
  timerInterval = null;
  if(unlockedGallery?.cloud) request('gallery/'+unlockedGallery.id+'/logout',{method:'POST',data:{}}).catch(()=>{});
  sessionStorage.removeItem('rws_open_gallery');
  portalEl?.close();portalEl?.remove();
  portalEl = null;
  unlockedGallery = null;
  if (location.hash === '#client-access') history.replaceState(null, '', location.pathname + location.search);
}

async function openClientPortal(event) {
  const prefillCode = typeof event?.detail?.accessCode === "string" ? event.detail.accessCode.trim().toUpperCase() : "";
  ensureStyles();
  if (!portalEl) {
    portalEl = document.createElement('dialog');
    portalEl.setAttribute('aria-label','Royal Wedding Studio client gallery');
    portalEl.addEventListener('cancel',e=>{e.preventDefault();closePortal();});
    portalEl.id = 'rws-client-portal';
    document.body.appendChild(portalEl);portalEl.showModal();
  }
  renderPortal();
  if (prefillCode && !unlockedGallery && portalEl) {
    const inp = portalEl.querySelector('#rws-code-in');
    const frm = portalEl.querySelector('#rws-auth-form');
    if (inp && frm) {
      inp.value = prefillCode;
      frm.requestSubmit ? frm.requestSubmit() : frm.dispatchEvent(new Event('submit', { cancelable: true }));
    }
  }
  try {
    const saved=JSON.parse(sessionStorage.getItem('rws_open_gallery'));
    if(saved && /^RWS-[a-z0-9_-]+$/i.test(saved.id)) {
      const g=saved.cloud && cloudEnabled ? await request('gallery/'+saved.id) : (await editLocal()).galleries.find(x=>x.id===saved.id && x.secret?.cv===saved.cv && !x.secret.revoked && x.expiresAt>Date.now());
      if(g && portalEl) openGallery(g);
    }
  } catch { sessionStorage.removeItem('rws_open_gallery'); }
  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    const el = portalEl?.querySelector('#rws-timer-val');
    if (el && unlockedGallery?.expiresAt) {
      const rem = unlockedGallery.expiresAt - Date.now();
      if (rem <= 0) { unlockedGallery.status = 'expired'; renderPortal(); }
      else el.textContent = formatTimer(rem);
    }
  }, 1000);
}

function renderPortal() {
  if (!portalEl) return;
  const g = unlockedGallery;

  if (!g) {
    const locked = rateLimit.lockedUntil && Date.now() < rateLimit.lockedUntil;
    const cover = new URL('../img_royal.jpg', import.meta.url).href;
    portalEl.innerHTML = `
      <div class="rws-lock-wrap">
        <div class="rws-lock-bg" style="background-image:url('${cover}')"></div>
        <div class="rws-lock-card">
          <img class="rws-lock-cover" src="${cover}" alt="Royal Wedding Studio" />
          <div class="rws-lock-body">
            <div class="rws-kicker">ROYAL WEDDING STUDIO</div>
            <h1 class="rws-serif" style="font-size:32px;margin:8px 0 4px">Client Access</h1>
            <p style="font-size:12.5px;color:rgba(244,242,237,0.65);margin:0">Enter your private access code</p>
            <form id="rws-auth-form">
              <input type="text" class="rws-code-input" id="rws-code-in" aria-label="Gallery access code" maxlength="10" placeholder="ENTER ACCESS CODE" autocomplete="off" ${locked ? 'disabled' : ''} />
              <div id="rws-auth-err" style="color:#f59e90;font-size:12px;min-height:18px;margin-bottom:10px">${locked ? 'Locked for 15 minutes due to failed attempts.' : ''}</div>
              <button type="submit" class="rws-btn-gold" ${locked ? 'disabled' : ''}>Unlock Gallery</button>
            </form>
            <button type="button" class="rws-btn-ghost" id="rws-close-portal" style="margin-top:14px">Back to Website</button>
          </div>
        </div>
      </div>
    `;
    portalEl.querySelector('#rws-close-portal').onclick = closePortal;
    portalEl.querySelector('#rws-auth-form').onsubmit = async e => {
      e.preventDefault();
      const entered = portalEl.querySelector('#rws-code-in').value.trim().toUpperCase();
      if(entered==='ROYAL26'&&window.royalSample){closePortal();window.royalSample();return}
      const errEl = portalEl.querySelector('#rws-auth-err');
      const now = Date.now();
      if (rateLimit.lockedUntil && now < rateLimit.lockedUntil) {
        errEl.textContent = 'Too many attempts. Locked for 15 minutes.';
        return;
      }

      if(rateLimit.lockedUntil && now>=rateLimit.lockedUntil) {rateLimit.attempts=0;rateLimit.lockedUntil=0;}
      let matched;
      try {
        const candidates=(await editLocal()).galleries.filter(g=>g.expiresAt>now && g.codeExpiresAt>now && !g.codeUsed && !g.secret?.revoked && g.status!=='revoked');
        for(const cand of candidates) {
          if(await hashAccessCode(entered,cand.secret.salt)!==cand.secret.hash) continue;
          matched=await editLocal(data=>{
            const g=data.galleries.find(x=>x.id===cand.id);
            if(!g || g.codeUsed || g.codeExpiresAt<=Date.now() || g.expiresAt<=Date.now() || g.secret.revoked || g.secret.hash!==cand.secret.hash) return null;
            g.codeUsed=true;return g;
          });
          break;
        }
        if(!matched && cloudEnabled) {
          try {
            const {galleryId}=await request('client-access/verify',{method:'POST',data:{accessCode:entered}});
            openGallery(await request('gallery/'+galleryId));
            return;
          } catch(err) { if(err.status!==401) throw err; }
        }
      } catch(err) {errEl.textContent=err.message;return;}
      if (!matched) {
        rateLimit.attempts++;
        if (rateLimit.attempts >= 5) rateLimit.lockedUntil = now + 900000;
        errEl.textContent = rateLimit.attempts >= 5
          ? 'Too many attempts. Locked for 15 minutes.'
          : `Invalid or expired code (${5 - rateLimit.attempts} left).`;
        return;
      }
      rateLimit.attempts = 0; rateLimit.lockedUntil = 0;
      openGallery(matched);
    };
    return;
  }

  if(g.status==='expired' || g.status==='revoked' || Date.now()>=g.expiresAt) {
    portalEl.innerHTML='<div class="rws-lock-wrap"><div class="rws-lock-card"><div class="rws-lock-body"><h1>Gallery access has ended</h1><p>Contact Royal Wedding Studio to reopen your gallery.</p><button class="rws-btn-gold">Back to Website</button></div></div></div>';
    portalEl.querySelector('button').onclick=closePortal;return;
  }
  if (g.status === 'finalized') {
    portalEl.innerHTML = `
      <div class="rws-lock-wrap">
        <div class="rws-lock-card">
          <div class="rws-lock-body" style="padding:32px 24px">
            <div class="rws-kicker">ROYAL WEDDING STUDIO</div>
            <h1 class="rws-serif" style="font-size:34px;margin:8px 0">Selection Finalized</h1>
            <p style="font-size:13.5px;color:rgba(244,242,237,0.78);margin:0 0 20px">${g.selectedIds.length} photos submitted to Royal Wedding Studio.</p>
            <button type="button" class="rws-btn-gold" id="rws-done-exit">Back to Website</button>
          </div>
        </div>
      </div>
    `;
    portalEl.querySelector('#rws-done-exit').onclick = closePortal;
    return;
  }

  const filtered = g.photos.filter(p => {
    if (ui.cat !== 'all' && p.categoryId !== ui.cat) return false;
    const isSel = g.selectedIds.includes(p.id);
    if (ui.filter === 'selected' && !isSel) return false;
    if (ui.filter === 'unselected' && isSel) return false;
    return true;
  });
  const canSubmit = g.selectionRule === 'exact'
    ? g.selectedIds.length === g.selectionLimit
    : g.selectedIds.length > 0 && g.selectedIds.length <= g.selectionLimit;

  portalEl.innerHTML = `
    <section class="rws-hero">
      ${g.coverUrl ? `<img src="${g.coverUrl}" alt="" />` : ''}
      <div class="rws-hero-in">
        <div>
          <div class="rws-kicker">ROYAL WEDDING STUDIO</div>
          <h1 class="rws-serif" style="font-size:clamp(30px,4vw,46px);margin:4px 0 0;font-weight:500" data-gallery-couple>${esc(g.clientName)}</h1>
        </div>
        <div class="rws-timer">
          <div style="font-size:9px;letter-spacing:0.16em;color:#D8B480;font-weight:700">TIME REMAINING</div>
          <div id="rws-timer-val" style="font-size:16px;font-weight:700;margin-top:2px">${formatTimer(Math.max(0, (g.expiresAt || Date.now()) - Date.now()))}</div>
        </div>
      </div>
    </section>

    <div class="rws-sticky">
      <div class="rws-sticky-in">
        <div style="font-size:15px;font-weight:700"><span style="color:#D8B480">${g.selectedIds.length}</span> / ${g.selectionLimit} Selected</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="rws-btn-ghost ${ui.filter === 'all' ? 'active' : ''}" data-f="all">All</button>
          <button type="button" class="rws-btn-ghost ${ui.filter === 'selected' ? 'active' : ''}" data-f="selected">Selected</button>
          <button type="button" class="rws-btn-ghost ${ui.filter === 'unselected' ? 'active' : ''}" data-f="unselected">Unselected</button>
          <button type="button" class="rws-btn-gold" id="rws-rev" style="width:auto;padding:9px 16px">Final Submit (${g.selectedIds.length})</button>
          <button type="button" class="rws-btn-ghost" id="rws-exit">Exit</button>
        </div>
      </div>
    </div>

    <div class="rws-body" id="rws-prot">
      <div class="rws-cats">
        <button type="button" class="rws-cat ${ui.cat === 'all' ? 'active' : ''}" data-c="all">All (${g.photos.length})</button>
        ${g.categories.map(c => {
          const cnt = g.photos.filter(p => p.categoryId === c.id && g.selectedIds.includes(p.id)).length;
          return `<button type="button" class="rws-cat ${ui.cat === c.id ? 'active' : ''}" data-c="${c.id}">${esc(c.name)} (${cnt})</button>`;
        }).join('')}
      </div>
      <div class="rws-grid">
        ${filtered.map((p, idx) => {
          const isSel = g.selectedIds.includes(p.id);
          return `
            <div class="rws-photo ${isSel ? 'selected' : ''}">
              <img src="${p.thumbUrl}" alt="" loading="lazy" draggable="false" />
              <div class="rws-hit" data-lb="${idx}"></div>
              <button type="button" class="rws-sel-btn" aria-label="${isSel ? 'Deselect' : 'Select'} photograph ${idx+1}" aria-pressed="${isSel}" data-sel="${p.id}">${isSel ? '✓' : '♡'}</button>
            </div>
          `;
        }).join('')}
      </div>
    </div>

    ${ui.lb >= 0 && filtered[ui.lb] ? `
      <div class="rws-lightbox">
        <div class="rws-lb-top">
          <span style="font-size:13px;color:#E8D5B7">${ui.lb + 1} / ${filtered.length}</span>
          <div style="display:flex;gap:8px">
            <button type="button" class="rws-btn-ghost" id="lb-z">${ui.zoom ? '1x' : '2x Zoom'}</button>
            <button type="button" class="${g.selectedIds.includes(filtered[ui.lb].id) ? 'rws-btn-gold' : 'rws-btn-ghost'}" id="lb-s" style="width:auto;padding:8px 14px">${g.selectedIds.includes(filtered[ui.lb].id) ? '✓ Selected' : '♡ Select'}</button>
            <button type="button" class="rws-btn-ghost" id="lb-x">✕</button>
          </div>
        </div>
        <div class="rws-lb-stage">
          <button type="button" class="rws-lb-nav" style="left:14px" id="lb-p">‹</button>
          <img src="${filtered[ui.lb].previewUrl}" alt="" class="${ui.zoom ? 'zoomed' : ''}" draggable="false" />
          <button type="button" class="rws-lb-nav" style="right:14px" id="lb-n">›</button>
        </div>
      </div>
    ` : ''}

    ${ui.review ? `
      <div class="rws-modal-bg">
        <div class="rws-modal">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
            <h2 class="rws-serif" style="font-size:28px;margin:0">${g.selectedIds.length} / ${g.selectionLimit} Selected</h2>
            <button type="button" class="rws-btn-ghost" id="rv-x">Back</button>
          </div>
          <label style="display:flex;gap:8px;font-size:12.5px;margin-bottom:14px;cursor:pointer">
            <input type="checkbox" id="rv-cb" />
            <span>“Once submitted, your selection will be finalized. Further changes will require studio approval.”</span>
          </label>
          <div id="rv-err" style="color:#f59e90;font-size:12px;min-height:18px;margin-bottom:8px"></div>
          <button type="button" class="rws-btn-gold" id="rv-go">Final Submit</button>
        </div>
      </div>
    ` : ''}
  `;

  portalEl.querySelector('#rws-prot')?.addEventListener('contextmenu', e => e.preventDefault());
  portalEl.querySelector('#rws-exit').onclick = closePortal;
  portalEl.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { ui.cat = b.dataset.c; ui.lb = -1; renderPortal(); });
  portalEl.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { ui.filter = b.dataset.f; ui.lb = -1; renderPortal(); });
  portalEl.querySelectorAll('[data-lb]').forEach(el => el.onclick = () => { ui.lb = +el.dataset.lb; ui.zoom = false; renderPortal(); });
  portalEl.querySelectorAll('[data-sel]').forEach(b => b.onclick = async e => {
    e.stopPropagation();
    const pid = b.dataset.sel;
    await change(g,pid);
  });
  portalEl.querySelector('#rws-rev').onclick = () => { ui.review = true; renderPortal(); };

  if (ui.lb >= 0 && filtered[ui.lb]) {
    const cur = filtered[ui.lb];
    portalEl.querySelector('#lb-x').onclick = () => { ui.lb = -1; renderPortal(); };
    portalEl.querySelector('#lb-z').onclick = () => { ui.zoom = !ui.zoom; renderPortal(); };
    portalEl.querySelector('#lb-p').onclick = () => { ui.lb = (ui.lb - 1 + filtered.length) % filtered.length; ui.zoom = false; renderPortal(); };
    portalEl.querySelector('#lb-n').onclick = () => { ui.lb = (ui.lb + 1) % filtered.length; ui.zoom = false; renderPortal(); };
    portalEl.querySelector('#lb-s').onclick = async () => {
      await change(g,cur.id);
    };
  }
  if (ui.review) {
    portalEl.querySelector('#rv-x').onclick = () => { ui.review = false; renderPortal(); };
    const cb = portalEl.querySelector('#rv-cb'), errEl = portalEl.querySelector('#rv-err');
    portalEl.querySelector('#rv-go').onclick = async () => {
      if (!canSubmit) { errEl.textContent = `Select at least 1 photo (up to ${g.selectionLimit}).`; return; }
      if (!cb.checked) { errEl.textContent = 'Please tick the confirmation checkbox first.'; return; }
      await change(g,null,true);
    };
  }
}

window.addEventListener('rws:open-client-portal', openClientPortal);
window.addEventListener('hashchange', () => { if (location.hash === '#client-access') openClientPortal(); });
if (location.hash === '#client-access' || new URLSearchParams(location.search).has('client-access')) {
  openClientPortal();
}

// Client access form in #studio-access dispatches rws:open-client-portal with detail.accessCode.
