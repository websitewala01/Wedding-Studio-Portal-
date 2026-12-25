const SESSION_COOKIE_NAME = 'rws_gallery_session';
const CODE_TTL_MS = 5 * 60 * 1000; // Strict 5-minute access code validity
const PBKDF2_ITERATIONS = 100000;
const ID_PATTERN = /^[a-zA-Z0-9_-]{3,64}$/;

function toHex(buf) { return Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join(''); }
function fromHex(hex) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return bytes;
}
function timingSafeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
async function hmacHex(data, secret) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return toHex(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data)));
}
async function hashAccessCode(code, saltHex) {
  const salt = saltHex ? fromHex(saltHex) : crypto.getRandomValues(new Uint8Array(16));
  const keyMaterial = await crypto.subtle.importKey('raw', new TextEncoder().encode(code.trim().toUpperCase()), 'PBKDF2', false, ['deriveBits']);
  const derived = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' }, keyMaterial, 256);
  return { salt: toHex(salt), hash: toHex(derived) };
}
async function signSessionToken(payload, secret) {
  const data = btoa(JSON.stringify(payload)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const sig = await hmacHex(data, secret);
  return `${data}.${sig}`;
}
async function verifySessionToken(token, secret) {
  if (!token || !token.includes('.')) return null;
  const [data, sig] = token.split('.');
  const expected = await hmacHex(data, secret);
  if (!timingSafeEqual(sig, expected)) return null;
  try {
    const padded = data.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (data.length % 4)) % 4);
    const payload = JSON.parse(atob(padded));
    if (!payload || typeof payload.exp !== 'number' || Date.now() > payload.exp) return null;
    return payload;
  } catch { return null; }
}
function parseCookies(request) {
  const map = {};
  for (const part of (request.headers.get('Cookie') || '').split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) map[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
  }
  return map;
}
function corsHeaders(request, env) {
  const origin = request.headers.get('Origin') || '';
  const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  return {
    'Access-Control-Allow-Origin': allowed.includes(origin) ? origin : (allowed[0] || ''),
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Vary': 'Origin',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-Robots-Tag': 'noindex, nofollow, noarchive',
    'Referrer-Policy': 'no-referrer'
  };
}
function jsonResponse(body, status, request, env, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'private, no-store', ...corsHeaders(request, env), ...extraHeaders }
  });
}

let cachedToken = { token: null, exp: 0 };
async function getFirestoreAccessToken(env) {
  if (cachedToken.token && Date.now() < cachedToken.exp - 60000) return cachedToken.token;
  const sa = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT);
  const now = Math.floor(Date.now() / 1000);
  const b64u = obj => btoa(JSON.stringify(obj)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const header = b64u({ alg: 'RS256', typ: 'JWT' });
  const claim = b64u({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/datastore', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 });
  const pem = sa.private_key.replace(/-----BEGIN PRIVATE KEY-----|-----END PRIVATE KEY-----|\s+/g, '');
  const der = Uint8Array.from(atob(pem), c => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der.buffer, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sigBuf = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(`${header}.${claim}`));
  const sigB64 = btoa(String.fromCharCode(...new Uint8Array(sigBuf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${header}.${claim}.${sigB64}`
  });
  if (!res.ok) throw new Error('firestore-oauth-failed');
  const data = await res.json();
  cachedToken = { token: data.access_token, exp: Date.now() + data.expires_in * 1000 };
  return data.access_token;
}
function fsBase(env) { return `https://firestore.googleapis.com/v1/projects/${env.FIREBASE_PROJECT_ID}/databases/(default)/documents`; }
function fromFsValue(v) {
  if (!v) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('booleanValue' in v) return v.booleanValue;
  if ('nullValue' in v) return null;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(fromFsValue);
  if ('mapValue' in v) { const o = {}; for (const [k, val] of Object.entries(v.mapValue.fields || {})) o[k] = fromFsValue(val); return o; }
  return null;
}
function toFsValue(v) {
  if (v === null || v === undefined) return { nullValue: null };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (typeof v === 'string') return { stringValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(toFsValue) } };
  if (typeof v === 'object') { const fields = {}; for (const [k, val] of Object.entries(v)) fields[k] = toFsValue(val); return { mapValue: { fields } }; }
  return { stringValue: String(v) };
}
async function fsGet(path, env) {
  const token = await getFirestoreAccessToken(env);
  const res = await fetch(`${fsBase(env)}/${path}`, { headers: { Authorization: `Bearer ${token}` } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`fs-get:${res.status}`);
  const doc = await res.json();
  return fromFsValue({ mapValue: { fields: doc.fields || {} } });
}
async function fsSet(path, data, env) {
  const token = await getFirestoreAccessToken(env);
  const fields = {}; for (const [k, v] of Object.entries(data)) fields[k] = toFsValue(v);
  const res = await fetch(`${fsBase(env)}/${path}`, { method: 'PATCH', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ fields }) });
  if (!res.ok) throw new Error(`fs-set:${res.status}`);
  return true;
}
async function fsDelete(path, env) {
  const token = await getFirestoreAccessToken(env);
  const res = await fetch(`${fsBase(env)}/${path}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok && res.status !== 404) throw Error('Firestore delete failed');
}

let cachedJwks = { keys: null, exp: 0 };
function decodeB64UrlJson(segment) {
  try {
    const padded = segment.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (segment.length % 4)) % 4);
    return JSON.parse(atob(padded));
  } catch { return null; }
}
async function getFirebaseJwks() {
  if (cachedJwks.keys && Date.now() < cachedJwks.exp) return cachedJwks.keys;
  const jwksRes = await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com');
  if (!jwksRes.ok) return null;
  const data = await jwksRes.json();
  if (!Array.isArray(data?.keys)) return null;
  cachedJwks = { keys: data.keys, exp: Date.now() + 3600_000 };
  return cachedJwks.keys;
}
async function verifyAdminRequest(request, env) {
  const authHeader = request.headers.get('Authorization') || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const parts = authHeader.slice(7).trim().split('.');
  if (parts.length !== 3) return null;
  const header = decodeB64UrlJson(parts[0]);
  const payload = decodeB64UrlJson(parts[1]);
  if (!header || !payload) return null;
  const nowSec = Math.floor(Date.now() / 1000);
  if (header.alg !== 'RS256' || typeof header.kid !== 'string' || !Number.isFinite(payload.exp) || !Number.isFinite(payload.iat) || payload.iat > nowSec + 60 || !Number.isFinite(payload.auth_time) || payload.auth_time > nowSec + 60 || typeof payload.sub !== 'string' || payload.sub.includes('/')) return null;
  if (payload.aud !== env.FIREBASE_PROJECT_ID || payload.iss !== `https://securetoken.google.com/${env.FIREBASE_PROJECT_ID}`) return null;
  if (payload.exp <= nowSec || !payload.sub || !payload.auth_time || nowSec > payload.auth_time + 1209600) return null;
  const keys = await getFirebaseJwks();
  if (!keys) return null;
  const jwk = keys.find(k => k.kid === header.kid);
  if (!jwk) return null;
  let sigBytes;
  try {
    const padded = parts[2].replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (parts[2].length % 4)) % 4);
    sigBytes = Uint8Array.from(atob(padded), c => c.charCodeAt(0));
  } catch { return null; }
  const pubKey = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', pubKey, sigBytes, new TextEncoder().encode(`${parts[0]}.${parts[1]}`));
  if (!ok) return null;
  const allowedAdmins = new Set(['signupallplatform@gmail.com']);
  const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  const isGoogle = payload.firebase?.sign_in_provider === 'google.com';
  if (!isGoogle || payload.email_verified !== true || !allowedAdmins.has(email)) return null;
  return { uid: payload.sub, email, sessionEnd: (payload.auth_time + 1209600) * 1000 };
}

const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };
const validId = id => typeof id === 'string' && ID_PATTERN.test(id);
const active = g => g && !['uploading','deleting','revoked','expired'].includes(g.status) && g.expiresAt > Date.now();
const prefix = '/api';
const adminPrefix = '/api/admin/galleries';
const projectGallery = id => 'clientGalleries/' + id;
const metaKey = id => 'clientGallerySecrets/' + id;
const pick = (obj, keys) => Object.fromEntries(keys.map(k => [k, obj[k]]));
const photoFields = ['id','categoryId','originalFilename','relativePath','originalSize','contentHash'];
const categoriesOK = cats => Array.isArray(cats) && cats.length <= 5000 && cats.every(c => /^[a-z0-9_-]{1,100}$/i.test(c.id) && typeof c.name === 'string' && c.name.length <= 200);
const cookie = (name, token, path, seconds, crossOrigin = false) => name+'='+token+'; HttpOnly; Secure; SameSite='+(crossOrigin ? 'None' : 'Strict')+'; Path='+path+'; Max-Age='+seconds;
const cookies = (request, name) => parseCookies(request)[name];
function responseError(err, request, env) {
  return jsonResponse({error:err.status ? err.message : 'Gallery service unavailable. Retry shortly.'},err.status || 503,request,env);
}

export default {
  async fetch(request, env) {
    try {
      const url = new URL(request.url);
      const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
      const reqOrigin = request.headers.get('Origin') || '';
      const isCrossOrigin = Boolean(reqOrigin && reqOrigin !== url.origin);
      const originAllowed = reqOrigin ? allowed.includes(reqOrigin) : allowed.includes(url.origin);

      if (request.method === 'OPTIONS') {
        if (!originAllowed) return new Response(null, { status: 403 });
        return new Response(null, { status: 204, headers: corsHeaders(request, env) });
      }

      if (url.pathname === '/api/health' && request.method === 'GET') {
        return jsonResponse({
          ok: true,
          service: 'royal-wedding-studio-gallery-api'
        }, 200, request, env);
      }

      if (!originAllowed) fail(403, 'Unknown website origin.');
      if (!['GET','HEAD'].includes(request.method) && reqOrigin && !allowed.includes(reqOrigin)) fail(403, 'Use the studio website.');
      if (url.pathname.startsWith(adminPrefix)) {
        let admin;
        if (request.method === 'GET' && /\/image\//.test(url.pathname)) {
          admin = await verifySessionToken(cookies(request,'rws_gallery_admin'),env.SESSION_HMAC_SECRET);
          if (admin?.role !== 'admin' || typeof admin.email !== 'string' || admin.email.toLowerCase() !== 'signupallplatform@gmail.com') admin=null;
        } else admin = await verifyAdminRequest(request,env);
        if (!admin) fail(403,'Sign in again as a studio admin.');
        if (url.pathname === adminPrefix && request.method === 'GET') {
          const res = await env.COORDINATOR.getByName('studio').fetch(request);
          if (!res.ok) return res;
          const out = new Response(res.body,res);
          const token = await signSessionToken({role:'admin',uid:admin.uid,email:admin.email,exp:Math.min(admin.sessionEnd, Date.now()+300000)},env.SESSION_HMAC_SECRET);
          out.headers.append('Set-Cookie',cookie('rws_gallery_admin',token,adminPrefix,300,isCrossOrigin));
          return out;
        }
      }
      return await env.COORDINATOR.getByName('studio').fetch(request);
    } catch(err) { return responseError(err,request,env); }
  }
};

// Serialize mutations across admin tabs and client devices. A reservation survives a failed R2 write.
export class GalleryCoordinator {
  constructor(ctx, env) {
    this.env=env;
    this.sql=ctx.storage.sql;
    this.tail=Promise.resolve();
    this.sql.exec('CREATE TABLE IF NOT EXISTS galleries(id TEXT PRIMARY KEY)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS photos(gid TEXT, id TEXT, meta TEXT, bytes INTEGER, ready INTEGER, PRIMARY KEY(gid,id))');
    this.sql.exec('CREATE TABLE IF NOT EXISTS codes(lookup TEXT PRIMARY KEY, gid TEXT UNIQUE, until INTEGER)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS failures(ip TEXT PRIMARY KEY, attempts INTEGER, until INTEGER)');
  }
  fetch(request) {
    const url = new URL(request.url);
    if (request.method === 'GET' && /^\/api\/(admin\/galleries|gallery)\/[\w-]+\/image\/[\w-]+$/.test(url.pathname)) {
      return this.route(request).catch(err => responseError(err, request, this.env));
    }
    const job=this.tail.then(()=>this.route(request)).catch(err=>responseError(err,request,this.env));
    this.tail=job.then(()=>{});
    return job;
  }
  async issue(g, force=false, revokeSessions=false) {
    const env=this.env;
    const old=await fsGet(metaKey(g.id),env) || {cv:1};
    // A per-gallery server-side nonce enables recovery of the current code by authorized admins.
    const now=Date.now();
    const reusable=!force && old.until>now && !old.used;
    const nonce=reusable ? old.nonce : crypto.randomUUID();
    const until=reusable ? old.until : now+CODE_TTL_MS;
    const digest=await hmacHex(g.id+'/'+nonce,env.SESSION_HMAC_SECRET);
    const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const code=Array.from(fromHex(digest).slice(0,10),n=>alphabet[n%32]).join('');
    if (!reusable) {
      const sec=await hashAccessCode(code);
      const lookup=await hmacHex(code,env.SESSION_HMAC_SECRET);
      await fsSet(metaKey(g.id),{...sec,nonce,until,cv:old.cv+(revokeSessions?1:0),used:false},env);
      this.sql.exec('INSERT OR REPLACE INTO codes VALUES(?,?,?)',lookup,g.id,until);
    }
    return {accessCodeDisplay:code, codeExpiresAt:until};
  }
  photoList(gid, admin) {
    const base=(admin?adminPrefix:prefix+'/gallery')+'/'+gid+'/image/';
    return [...this.sql.exec('SELECT meta FROM photos WHERE gid=? AND ready=1 ORDER BY rowid',gid)].map(row=>{
      const p=JSON.parse(row.meta);
      return {...(admin?p:pick(p,['id','categoryId'])),thumbUrl:base+p.id+'?variant=thumb',previewUrl:base+p.id};
    });
  }
  async remove(g) {
    await fsSet(projectGallery(g.id),{...g,status:'deleting'},this.env);
    const bucket=this.env.GALLERY_R2;
    for (;;) {
      const batch=await bucket.list({prefix:'galleries/'+g.id+'/',limit:500});
      if (!batch.objects.length) break;
      await bucket.delete(batch.objects.map(o=>o.key));
    }
    await fsDelete(metaKey(g.id),this.env);
    await fsDelete(projectGallery(g.id),this.env);
    this.sql.exec('DELETE FROM photos WHERE gid=?',g.id);
    this.sql.exec('DELETE FROM codes WHERE gid=?',g.id);
    this.sql.exec('DELETE FROM galleries WHERE id=?',g.id);
  }
  usage() {
    const total=this.sql.exec('SELECT COALESCE(SUM(bytes),0) AS n FROM photos').one().n;
    const budget=Number(this.env.DEFAULT_STORAGE_BUDGET_BYTES || 9000000000);
    return {total,budget,free:Math.max(0,budget-total)};
  }
  async clean(incoming=0, manual=false, except='') {
    const config=await fsGet('studioStorage/gallery',this.env)||{};
    if (!manual && config.autoCleanEnabled===false) return;
    const threshold=(config.autoCleanLowThresholdMB || 500)*1024**2;
    if (!manual && this.usage().free-incoming>=threshold) return;
    for(const {id} of [...this.sql.exec('SELECT id FROM galleries')]) {
      if(id===except) continue;
      const g=await fsGet(projectGallery(id),this.env);
      if(g && (g.status==='deleting' || (g.status!=='finalized' && g.expiresAt<=Date.now()))) await this.remove(g);
      if(!manual && this.usage().free-incoming>=threshold) break;
    }
  }
  async route(req) {
    const env=this.env, url=new URL(req.url), path=url.pathname, method=req.method;
    const ok=(data,headers)=>jsonResponse(data,200,req,env,headers);
    const body=async()=>await req.json().catch(()=>fail(400,'Invalid request.'));
    if(path===adminPrefix && method==='GET') {
      const galleries=[];
      for(const {id} of [...this.sql.exec('SELECT id FROM galleries ORDER BY rowid DESC')]) {
        const g=await fsGet(projectGallery(id),env); if(!g) continue;
        const photos=this.photoList(id,true);
        const creds=active(g) && g.status!=='finalized' ? await this.issue(g) : {};
        galleries.push({...g,photos,coverUrl:photos[0]?.thumbUrl || '',cloud:true,...creds});
      }
      return ok({galleries,usage:this.usage(),settings:await fsGet('studioStorage/gallery',env)||{}});
    }
    if(path===adminPrefix+'/settings' && method==='POST') {
      const cfg=await body();
      await fsSet('studioStorage/gallery',{autoCleanEnabled:cfg.autoCleanEnabled===true,autoCleanLowThresholdMB:Math.min(5000,Math.max(100,Number(cfg.autoCleanLowThresholdMB)||500))},env);
      return ok({saved:true});
    }
    if(path===adminPrefix+'/cleanup' && method==='POST') {await this.clean(0,true);return ok({cleaned:true});}
    if(path===adminPrefix && method==='POST') {
      const b=await body();
      if(!validId(b.id)||!b.clientName?.trim()||b.clientName.length>120||!categoriesOK(b.categories)||!Number.isInteger(b.selectionLimit)||b.selectionLimit<1||b.selectionLimit>5000||!['max','exact'].includes(b.selectionRule)||!Number.isInteger(b.expected)||b.expected<1||b.expected>5000) fail(400,'Invalid gallery details.');
      if(await fsGet(projectGallery(b.id),env)) fail(409,'Gallery already exists.');
      const g={...pick(b,['id','clientName','title','mobile','weddingDate','selectionRule','selectionMode','selectionLimit','categories','expected']),createdAt:Date.now(),validityHours:Math.min(365*24,Math.max(1,Number(b.validityHours)||24)),expiresAt:Date.now()+86400000,status:'uploading',selectedIds:[],finalizedRecord:null};
      this.sql.exec('INSERT OR IGNORE INTO galleries VALUES(?)',g.id);
      await fsSet(projectGallery(g.id),g,env);
      return ok({id:g.id});
    }
    if(path==='/api/client-access/verify' && method==='POST') {
      const now=Date.now(), clientKey=req.headers.get('CF-Connecting-IP')||('ua:'+(req.headers.get('User-Agent')||'').slice(0,120)+'|'+(req.headers.get('Accept-Language')||'').slice(0,40));
      const ip=await hmacHex(clientKey,env.SESSION_HMAC_SECRET);
      this.sql.exec('DELETE FROM failures WHERE until<=?',now);
      const attempts=[...this.sql.exec('SELECT attempts FROM failures WHERE ip=?',ip)][0]?.attempts||0;
      if(attempts>=5) fail(429,'Too many attempts. Try again in 15 minutes.');
      const code=String((await body()).accessCode||'').trim().toUpperCase().slice(0,20);
      const lookup=await hmacHex(code,env.SESSION_HMAC_SECRET);
      const rec=[...this.sql.exec('SELECT gid FROM codes WHERE lookup=? AND until>?',lookup,now)][0];
      const sec=rec && await fsGet(metaKey(rec.gid),env);
      const g=sec && await fsGet(projectGallery(rec.gid),env);
      if(!active(g)||!sec||sec.used||sec.until<=now||!timingSafeEqual((await hashAccessCode(code,sec.salt)).hash,sec.hash)) {
        this.sql.exec('INSERT OR REPLACE INTO failures VALUES(?,?,?)',ip,attempts+1,now+900000);
        fail(401,'Invalid or expired code. Ask the studio for a fresh code.');
      }
      await fsSet(metaKey(g.id),{...sec,used:true},env);
      this.sql.exec('DELETE FROM codes WHERE gid=?',g.id);
      this.sql.exec('DELETE FROM failures WHERE ip=?',ip);
      const exp=Math.min(now+86400000,g.expiresAt);
      const token=await signSessionToken({galleryId:g.id,cv:sec.cv,exp},env.SESSION_HMAC_SECRET);
      return ok({galleryId:g.id},{'Set-Cookie':cookie(SESSION_COOKIE_NAME,token,'/api/gallery/'+g.id,Math.ceil((exp-now)/1000),Boolean(req.headers.get('Origin') && req.headers.get('Origin') !== url.origin))});
    }
    const match=path.match(/^\/api\/(admin\/galleries|gallery)\/([\w-]+)(?:\/([\w-]+))?(?:\/([\w-]+))?$/);
    if(!match) fail(404,'Unknown gallery request.');
    const [,scope,gid,action,photoId]=match, admin=scope==='admin/galleries';
    const g=await fsGet(projectGallery(gid),env);
    if(!g) fail(404,'Gallery unavailable.');
    if(!admin) {
      const sess=await verifySessionToken(cookies(req,SESSION_COOKIE_NAME),env.SESSION_HMAC_SECRET);
      if(!sess||sess.galleryId!==gid) fail(401,'Enter a fresh access code.');
      const secret=await fsGet(metaKey(gid),env);
      if(!secret||sess.cv!==secret.cv||!active(g)) fail(410,'Gallery access has ended.');
    }
    if(action==='image' && validId(photoId) && method==='GET') {
      const variant=url.searchParams.get('variant')==='thumb'?'thumb':'preview';
      const obj=await env.GALLERY_R2.get('galleries/'+gid+'/'+variant+'/'+photoId);
      if(!obj) fail(404,'Preview unavailable.');
      return new Response(obj.body,{headers:{...corsHeaders(req,env),'Content-Type':'image/jpeg','Cache-Control':'private, no-store','Cross-Origin-Resource-Policy':'same-origin'}});
    }
    if(!admin) {
      if(action==='logout' && method==='POST') {
        const crossOrigin = Boolean(req.headers.get('Origin') && req.headers.get('Origin') !== url.origin);
        return ok({closed:true},{'Set-Cookie':cookie(SESSION_COOKIE_NAME,'','/api/gallery/'+gid,0,crossOrigin)});
      }
      if(!action && method==='GET') {
        const photos=this.photoList(gid,false);
        return ok({...pick(g,['id','clientName','categories','expiresAt','selectionMode','selectionRule','selectionLimit','status','selectedIds']),photos,coverUrl:photos[0]?.thumbUrl,cloud:true});
      }
      if(method==='POST' && ['select','finalize'].includes(action)) {
        if(g.status==='finalized') fail(409,'Selection has already been finalized.');
        if(action==='select') {
          const {id,selected}=await body();
          if(!validId(id)||typeof selected!=='boolean'||![...this.sql.exec('SELECT 1 FROM photos WHERE gid=? AND id=? AND ready=1',gid,id)].length) fail(400,'Unknown photo.');
          const ids=new Set(g.selectedIds); if(selected) ids.add(id); else ids.delete(id);
          if(selected && g.selectionMode==='category') {
            const photos=this.photoList(gid,false), cat=photos.find(p=>p.id===id).categoryId;
            if(photos.filter(p=>p.categoryId===cat && ids.has(p.id)).length>(g.categories.find(c=>c.id===cat)?.limit??0)) fail(409,'Category selection limit reached.');
          }
          if(ids.size>g.selectionLimit) fail(409,'Selection limit reached.');
          g.selectedIds=[...ids];g.status=ids.size?'in_progress':'awaiting_selection';
        } else {
          const n=g.selectedIds.length;
          if(!(await body()).confirmed || !n || n>g.selectionLimit || (g.selectionRule==='exact' && n!==g.selectionLimit)) fail(409,'Review the count and confirm your selection.');
          g.status='finalized';g.finalizedRecord={submittedAt:Date.now(),totalSelected:n,photoIds:[...g.selectedIds]};
        }
        await fsSet(projectGallery(gid),g,env);
        return ok(pick(g,['selectedIds','status','finalizedRecord']));
      }
      fail(404,'Unknown gallery action.');
    }
    if(!action && method==='DELETE') {await this.remove(g);return ok({deleted:true});}
    if(action==='photo' && Number(req.headers.get('content-length'))>2*Number(env.MAX_PREVIEW_UPLOAD_BYTES||4194304)+65536) fail(413,'Preview upload is too large.');
    if(action==='photo' && method==='POST' && g.status==='uploading') {
      const form=await req.formData(), preview=form.get('preview'), thumb=form.get('thumb'), p=JSON.parse(form.get('meta')||'{}');
      if(!validId(p.id)||!g.categories.some(c=>c.id===p.categoryId)||typeof p.originalFilename!=='string'||typeof p.relativePath!=='string'||!/^([a-f0-9]{64})$/.test(p.contentHash)) fail(400,'Invalid photo metadata.');
      for(const file of [preview,thumb]) {
        if(!file || file.type!=='image/jpeg' || !file.size || file.size>Number(env.MAX_PREVIEW_UPLOAD_BYTES||4194304)) fail(400,'Unsupported preview size or type.');
        const sig=new Uint8Array(await file.slice(0,3).arrayBuffer());
        if(sig[0]!==255||sig[1]!==216||sig[2]!==255) fail(400,'Invalid JPEG.');
      }
      const existing=[...this.sql.exec('SELECT * FROM photos WHERE gid=? AND id=?',gid,p.id)][0];
      const bytes=preview.size+thumb.size;
      if(existing && (existing.bytes!==bytes || JSON.parse(existing.meta).contentHash!==p.contentHash)) fail(409,'Photo conflicts with a previous upload.');
      if(existing?.ready) return ok({saved:true});
      if(!existing) {
        if(this.sql.exec('SELECT COUNT(*) AS n FROM photos WHERE gid=?',gid).one().n>=g.expected) fail(409,'Gallery is full.');
        await this.clean(bytes,false,gid);
        if(this.usage().free<bytes) fail(507,'Studio storage budget reached.');
        this.sql.exec('INSERT INTO photos VALUES(?,?,?,?,0)',gid,p.id,JSON.stringify({...pick(p,photoFields),previewBytes:preview.size,thumbBytes:thumb.size}),bytes);
      }
      for(const [name,file] of [['preview',preview],['thumb',thumb]]) await env.GALLERY_R2.put('galleries/'+gid+'/'+name+'/'+p.id,await file.arrayBuffer(),{httpMetadata:{contentType:'image/jpeg'}});
      this.sql.exec('UPDATE photos SET ready=1 WHERE gid=? AND id=?',gid,p.id);
      return ok({saved:true});
    }
    if(method==='POST' && action==='publish' && g.status==='uploading') {
      if(this.sql.exec('SELECT COUNT(*) AS n FROM photos WHERE gid=? AND ready=1',gid).one().n!==g.expected) fail(409,'Finish uploading all previews first.');
      g.status='awaiting_selection';g.expiresAt=Date.now()+g.validityHours*3600000;
      await fsSet(projectGallery(gid),g,env);
      return ok(await this.issue(g));
    }
    if(method==='POST' && action==='code' && active(g)) {
      const b=await body();return ok(await this.issue(g,b.force===true,b.revoke===true));
    }
    if(method==='POST' && action==='manage' && !['deleting','uploading'].includes(g.status)) {
      const b=await body();
      switch(b.op) {
        case 'categories': if(!categoriesOK(b.categories)) fail(400,'Invalid categories.'); g.categories=b.categories;break;
        case 'expire': g.expiresAt=Date.now();break;
        case 'extend': if(![24,48,168].includes(b.hours)) fail(400,'Invalid extension.');g.expiresAt=Math.max(Date.now(),g.expiresAt)+b.hours*3600000;if(g.status==='revoked') g.status='in_progress';break;
        case 'revoke': g.status='revoked';break;
        case 'reset': g.selectedIds=[];g.finalizedRecord=null;g.status='awaiting_selection';break;
        case 'reopen': g.finalizedRecord=null;g.status='in_progress';break;
        default: fail(400,'Unknown management action.');
      }
      if(['revoke','expire','reset'].includes(b.op)) {
        const s=await fsGet(metaKey(gid),env);
        if(s) await fsSet(metaKey(gid),{...s,used:true,cv:s.cv+1},env);
      }
      await fsSet(projectGallery(gid),g,env); return ok(pick(g,['status','expiresAt','finalizedRecord','selectedIds','categories']));
    }
    fail(409,'Action unavailable for this gallery.');
  }
}
