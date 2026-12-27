import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('firestore.rules restricts inquiries create and siteContent shape', () => {
  const rules = read('firestore.rules');
  assert.match(rules, /request\.resource\.data\.createdAt == request\.time/);
  assert.match(rules, /refId\.matches\('\^RWS-\[0-9\]\{4\}-\[0-9\]\{4\}\$'\)/);
  assert.doesNotMatch(
    rules.match(/match \/inquiries\/\{inquiryId\} \{[\s\S]*?\n    \}/)[0],
    /'adminNotes'/
  );
  assert.match(rules, /request\.resource\.data\.size\(\) <= 20/);
});

test('firebase.json sets security headers and ignores launch-readiness.html', () => {
  const fb = JSON.parse(read('firebase.json'));
  assert.ok(fb.hosting.ignore.includes('admin/launch-readiness.html'));
  const globalHeaders = fb.hosting.headers.find(h => h.source === '**');
  assert.ok(globalHeaders, 'missing global ** headers rule');
  const keys = globalHeaders.headers.map(h => h.key.toLowerCase());
  for (const required of [
    'strict-transport-security',
    'x-content-type-options',
    'x-frame-options',
    'referrer-policy',
    'permissions-policy',
    'content-security-policy'
  ]) {
    assert.ok(keys.includes(required), `missing header: ${required}`);
  }
  const adminHeaders = fb.hosting.headers.find(h => h.source === '/admin/**');
  assert.ok(adminHeaders, 'missing /admin/** headers');
  assert.ok(adminHeaders.headers.some(h => h.key === 'X-Robots-Tag'));
});

test('cloudflare-worker minimizes /api/health, caches JWKS, bypasses read lock, and fixes logout cookie', () => {
  const w = read('cloudflare-worker/src/index.js');
  assert.match(w, /let cachedJwks =/);
  assert.match(w, /function decodeB64UrlJson/);
  assert.doesNotMatch(w, /secretsConfigured:/);
  assert.doesNotMatch(w, /allowedOriginsCount:/);
  assert.match(w, /cookie\(SESSION_COOKIE_NAME,'','\/api\/gallery\/'\+gid,0,crossOrigin\)/);
  assert.match(w, /request\.method === 'GET' && \/\^\\\/api/);
});

test('site-cms-runtime validates URLs and rejects javascript: links', () => {
  const cms = read('dist/site-cms-runtime.js');
  assert.match(cms, /function safeUrl\(/);
  assert.match(cms, /u\.protocol !== 'https:'/);
  assert.match(cms, /safeUrl\(c\.aboutFooter\.instagramUrl, \['instagram\.com'\]\)/);
  assert.match(cms, /safeUrl\(c\.aboutFooter\.youtubeUrl, \['youtube\.com', 'youtu\.be'\]\)/);
});

test('studio-ops.html escapes interpolated fields in innerHTML', () => {
  const ops = read('dist/admin/studio-ops.html');
  assert.match(ops, /function esc\(s\)/);
  assert.match(ops, /\$\{esc\(p\.couple\)\}/);
  assert.match(ops, /\$\{esc\(c\.member\)\}/);
  assert.match(ops, /\$\{esc\(r\.partner\)\}/);
});

test('studio-access.source.js uses 14-day local persistence and removes signup', () => {
  const sa = read('studio-access.source.js');
  assert.match(sa, /browserLocalPersistence/);
  assert.doesNotMatch(sa, /createUserWithEmailAndPassword/);
  const fr = read('firestore.rules');
  assert.match(fr, /auth_time \+ 1209600/);
  const sr = read('storage.rules');
  assert.match(sr, /auth_time \+ 1209600/);
  const cw = read('cloudflare-worker/src/index.js');
  assert.match(cw, /auth_time \+ 1209600/);
  const idx = read('dist/index.html');
  assert.match(idx, /id="access-client-code"/);
  assert.match(idx, /id="access-client-form"/);
});

test('index.html restricts offline sessionStorage admin flag to offline preview', () => {
  const idx = read('dist/index.html');
  assert.match(idx, /window\.__STUDIO_PREVIEW_OFFLINE__ === true &&/);
});

test('invitation-app.js avoids wildcard postMessage on same-origin parent', () => {
  const inv = read('dist/invitation/assets/scripts/invitation-app.js');
  assert.match(inv, /location\.origin === 'null' \? '\*' : location\.origin/);
});

test('admin sign-in is strictly verified email/password-only for signupallplatform@gmail.com across all layers', () => {
  const sa = read('studio-access.source.js');
  assert.match(sa, /signupallplatform@gmail\.com/);
  assert.match(sa, /emailVerified !== true/);
  assert.match(sa, /signInWithEmailAndPassword/);
  assert.match(sa, /'password'/);

  const fr = read('firestore.rules');
  assert.match(fr, /sign_in_provider == 'password'/);
  assert.match(fr, /email_verified == true/);
  assert.match(fr, /signupallplatform@gmail\.com/);
  assert.match(fr, /shortInvites[\s\S]*hasOnly\(/);
  assert.match(fr, /shortInvites[\s\S]*createdAt == request\.time/);

  const sr = read('storage.rules');
  assert.match(sr, /sign_in_provider == 'password'/);
  assert.match(sr, /email_verified == true/);
  assert.match(sr, /signupallplatform@gmail\.com/);
  assert.doesNotMatch(sr, /svg\\\+xml/);

  const cw = read('cloudflare-worker/src/index.js');
  assert.match(cw, /provider !== 'password'/);
  assert.match(cw, /email_verified !== true/);
  assert.match(cw, /signupallplatform@gmail\.com/);

  const fb = read('firebase.json');
  assert.doesNotMatch(fb, /https:\/\/\*\.workers\.dev/);
  assert.match(fb, /signupallplatform\.signupallplatform\.workers\.dev/);
  assert.match(fb, /frame-ancestors 'none'/);
});
