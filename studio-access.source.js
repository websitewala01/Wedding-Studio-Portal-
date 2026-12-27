import { getAuth, onAuthStateChanged, signOut, signInWithEmailAndPassword, sendPasswordResetEmail,
  setPersistence, browserLocalPersistence } from 'firebase/auth';
import { studioSessionRemaining } from './studio-session.js';

const ALLOWED_ADMIN_EMAILS = new Set(['signupallplatform@gmail.com']);

function isAllowedAdminUser(user) {
  if (!user || typeof user.email !== 'string') return false;
  if (user.emailVerified !== true) return false;
  const providers = Array.isArray(user.providerData) ? user.providerData.map(p => p?.providerId) : [];
  if (providers.length > 0 && !providers.includes('password')) return false;
  const email = user.email.trim().toLowerCase();
  return ALLOWED_ADMIN_EMAILS.has(email);
}

export function setupAccess(app) {
  const auth = getAuth(app);
  const dialog = document.getElementById('studio-access');
  const item = name => document.getElementById('access-' + name);
  const dashboardDialog = document.getElementById('studio-dashboard');
  const getBookings = window.takeStudioBookingReader();
  const adminRoute = new URLSearchParams(location.search).get('admin');
  let mediaPage = adminRoute === 'video-upload' || adminRoute === 'videos' ? 'videos' : adminRoute === 'reels' ? 'reels' : '';
  let dashboard;
  let sessionTimer;
  let sessionCheck = 0;
  const deadlines = new WeakMap();
  let activityUid;
  let updates = [];
  let role = 'client', busy = false;

  function render() {
    const user = auth.currentUser;
    const isAdmin = isAllowedAdminUser(user);
    const form = item('form');
    const session = item('session');
    const clientBtn = document.getElementById('access-client-form');
    if (form) form.hidden = isAdmin || role !== 'admin';
    if (session) session.hidden = !isAdmin || role !== 'admin';
    if (item('account')) item('account').textContent = isAdmin ? (user?.email || '') : '';
    if (item('heading')) item('heading').textContent = isAdmin && role === 'admin' ? 'Your account' : role === 'admin' ? 'Admin Studio Access' : 'Welcome Back';
    if (clientBtn) clientBtn.hidden = role !== 'client';
    for (const tab of ['client', 'admin']) item(tab)?.setAttribute('aria-pressed', String(role === tab));
  }
  function select(tab) {
    role = tab === 'admin' ? 'admin' : 'client';
    if (item('status')) item('status').textContent = '';
    render();
  }
  async function sessionRemaining(user) {
    if (deadlines.has(user)) return Math.max(0, deadlines.get(user) - Date.now());
    const { authTime } = await user.getIdTokenResult();
    const now = Date.now();
    const remaining = studioSessionRemaining(authTime, now);
    deadlines.set(user, now + remaining);
    return remaining;
  }
  const expiredMessage = 'Your 14-day session has expired. Sign in again to continue.';
  async function expireSession(user) {
    if (auth.currentUser !== user) return;
    const dashboardWasOpen = dashboardDialog.open;
    dashboard?.close();
    await signOut(auth);
    if (dashboardWasOpen && !dialog.open) dialog.showModal();
    if (item('status')) item('status').textContent = expiredMessage;
  }
  async function checkSession() {
    clearTimeout(sessionTimer);
    const check = ++sessionCheck;
    const user = auth.currentUser;
    if (!user) return;
    if (!isAllowedAdminUser(user)) {
      dashboard?.close();
      await signOut(auth).catch(() => {});
      return;
    }
    try {
      const remaining = await sessionRemaining(user);
      if (check !== sessionCheck || auth.currentUser !== user) return;
      if (remaining === 0) await expireSession(user);
      else sessionTimer = setTimeout(checkSession, Math.min(remaining, 2_147_483_647));
    } catch {
      if (check === sessionCheck && auth.currentUser === user) sessionTimer = setTimeout(checkSession, 60_000);
    }
  }
  async function verifyAdmin(uid) {
    const current = auth.currentUser;
    if (!uid || current?.uid !== uid || !isAllowedAdminUser(current) || await sessionRemaining(current) === 0) {
      if (current && !isAllowedAdminUser(current)) await signOut(auth).catch(() => {});
      throw Error('admin-required');
    }
  }
  async function enter() {
    const user = auth.currentUser;
    if (!user || !dialog.open) return;
    if (!isAllowedAdminUser(user)) {
      await signOut(auth).catch(() => {});
      throw Error('admin-required');
    }
    if (await sessionRemaining(user) === 0) {
      await expireSession(user);
      return;
    }
    if (auth.currentUser !== user || !dialog.open) return;
    const { uid } = user;
    if (role === 'admin') {
      await verifyAdmin(uid);
      if (!dialog.open || auth.currentUser?.uid !== uid) return;
      const target = new URL('./admin/dashboard.html', import.meta.url);
      if (mediaPage) target.searchParams.set('tab', mediaPage);
      mediaPage = '';
      dialog.close();
      window.location.href = target.href;
      return;
    } else {
      window.dispatchEvent(new Event('studio-client-ready'));
    }
    dialog.close();
  }
  const errors = {
    'permission-denied': 'Access denied. Only authorized studio admin accounts can sign in.',
    'admin-required': 'Access denied. Only authorized studio admin accounts can sign in.',
    'email-not-verified': 'Your admin email is not verified in Firebase Auth yet. Please verify your email and try again.',
    'auth/invalid-credential': 'Incorrect email ID or password. Please try again.',
    'auth/wrong-password': 'Incorrect password. Please try again.',
    'auth/user-not-found': 'No admin account found for this email ID.',
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/too-many-requests': 'Too many attempts. Please wait a moment before trying again.',
    'auth/network-request-failed': 'Network error. Please check your connection and try again.'
  };
  async function run(task) {
    if (busy) return;
    busy = true;
    const buttons = dialog.querySelectorAll('button:not(#access-close)');
    buttons.forEach(b => b.disabled = true);
    if (item('status')) item('status').textContent = 'Please wait…';
    try { await task(); }
    catch (e) { if (item('status')) item('status').textContent = errors[e.code] || errors[e.message] || 'Unable to sign in. Please check your email and password.'; }
    finally { busy = false; buttons.forEach(b => b.disabled = false); render(); }
  }
  const persistence = () => setPersistence(auth, browserLocalPersistence);
  if (item('form')) {
    item('form').onsubmit = event => {
      event.preventDefault();
      const email = (item('email')?.value || '').trim();
      const password = item('password')?.value || '';
      if (!email || !password) {
        if (item('status')) item('status').textContent = 'Please enter both your email ID and password.';
        return;
      }
      run(async () => {
        await persistence();
        const cred = await signInWithEmailAndPassword(auth, email, password);
        if (!isAllowedAdminUser(cred?.user)) {
          const unverified = cred?.user && ALLOWED_ADMIN_EMAILS.has((cred.user.email || '').trim().toLowerCase()) && cred.user.emailVerified !== true;
          await signOut(auth).catch(() => {});
          throw Error(unverified ? 'email-not-verified' : 'admin-required');
        }
        if (item('password')) item('password').value = '';
        await enter();
      });
    };
  }
  if (item('forgot')) {
    item('forgot').onclick = () => {
      const email = (item('email')?.value || '').trim().toLowerCase();
      if (!email) {
        if (item('status')) item('status').textContent = 'Enter your authorized admin email ID above, then click Forgot password.';
        item('email')?.focus();
        return;
      }
      if (!ALLOWED_ADMIN_EMAILS.has(email)) {
        if (item('status')) item('status').textContent = errors['admin-required'];
        return;
      }
      run(async () => {
        await sendPasswordResetEmail(auth, email);
        if (item('status')) item('status').textContent = `Password reset link sent to ${email}. Check your inbox and spam folder.`;
      });
    };
  }
  if (item('continue')) item('continue').onclick = () => run(enter);
  if (item('signout')) item('signout').onclick = () => run(async () => { await signOut(auth); select('client'); });
  for (const tab of ['client', 'admin']) {
    if (item(tab)) item(tab).onclick = () => select(tab);
  }
  if (item('close')) item('close').onclick = () => dialog.close();
  window.addEventListener('studio-access', event => { select(event.detail); if (!dialog.open) dialog.showModal(); });
  dashboardDialog?.addEventListener('close', () => {
    if (dashboardDialog.open) return;
    dashboard?.destroy();
    dashboard = undefined;
  });
  if (mediaPage && !dialog.open) {
    select('admin');
    dialog.showModal();
  }
  window.addEventListener('focus', checkSession);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkSession(); });
  onAuthStateChanged(auth, user => {
    if (user && !isAllowedAdminUser(user)) {
      dashboard?.close();
      signOut(auth).catch(() => {});
      return;
    }
    if (dashboard && dashboard.uid !== user?.uid) dashboard.close();
    if (activityUid !== user?.uid) { activityUid = undefined; updates = []; }
    render();
    checkSession();
  });
}
