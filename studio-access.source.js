import { getAuth, onAuthStateChanged, signOut, signInWithPopup, GoogleAuthProvider,
  signInWithEmailAndPassword,   sendPasswordResetEmail, setPersistence, browserSessionPersistence } from 'firebase/auth';
import { getFirestore, doc, getDoc } from 'firebase/firestore/lite';
import { studioSessionRemaining } from './studio-session.js';

export function setupAccess(app) {
  const auth = getAuth(app);
  const db = getFirestore(app);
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
  let role = 'client', signup = false, busy = false;

  function render() {
    const user = auth.currentUser;
    item('form').hidden = Boolean(user) || role === 'client';
    item('session').hidden = !user || role !== 'admin';
    item('account').textContent = user?.email || '';
    item('heading').textContent = user ? 'Your account' : signup ? 'Create an account' : 'Welcome Back';
    item('name-row').hidden = !signup;
    item('password').autocomplete = signup ? 'new-password' : 'current-password';
    item('signup').hidden = true;
    item('signup').textContent = signup ? 'Back to sign in' : 'Create an account';
    item('submit').textContent = signup ? 'Create account' : 'Sign in';
    item('reset').hidden = signup;
    item('google').hidden = role !== 'admin';
    document.getElementById('open-gallery-by-code').hidden = role !== 'client';
    for (const tab of ['client','admin']) item(tab).setAttribute('aria-pressed', String(role === tab));
  }
  function select(tab) {
    role = tab; signup = false; item('status').textContent = ''; render();
  }
  async function sessionRemaining(user) {
    if (deadlines.has(user)) return Math.max(0, deadlines.get(user) - Date.now());
    const { authTime } = await user.getIdTokenResult();
    const now = Date.now();
    const remaining = studioSessionRemaining(authTime, now);
    deadlines.set(user, now + remaining);
    return remaining;
  }
  const expiredMessage = 'Your 24-hour session has expired. Sign in again to continue.';
  async function expireSession(user) {
    if (auth.currentUser !== user) return;
    const dashboardWasOpen = dashboardDialog.open;
    dashboard?.close();
    await signOut(auth);
    if (dashboardWasOpen && !dialog.open) dialog.showModal();
    item('status').textContent = expiredMessage;
  }
  async function checkSession() {
    clearTimeout(sessionTimer);
    const check = ++sessionCheck;
    const user = auth.currentUser;
    if (!user) return;
    try {
      const remaining = await sessionRemaining(user);
      if (check !== sessionCheck || auth.currentUser !== user) return;
      if (remaining === 0) await expireSession(user);
      else sessionTimer = setTimeout(checkSession, remaining);
    } catch {
      // Retry transient token failures. Entering the dashboard still requires a valid session.
      if (check === sessionCheck && auth.currentUser === user) sessionTimer = setTimeout(checkSession, 60_000);
    }
  }
  async function verifyAdmin(uid) {
    if (!uid || auth.currentUser?.uid !== uid || await sessionRemaining(auth.currentUser) === 0) throw Error('admin-required');
    const record = await getDoc(doc(db, 'admins', uid));
    if (!record.exists() || auth.currentUser?.uid !== uid) throw Error('admin-required');
  }
  async function enter() {
    const user = auth.currentUser;
    if (!user || !dialog.open) return;
    if (await sessionRemaining(user) === 0) {
      await expireSession(user);
      return;
    }
    if (auth.currentUser !== user || !dialog.open) return;
    const { uid } = user;
    if (role === 'admin') {
      await verifyAdmin(uid);
      if (!dialog.open || auth.currentUser?.uid !== uid) return;
      const { prepareDashboard } = await import(new URL('./admin/dashboard.js?v=38', import.meta.url).href);
      const mount = await prepareDashboard();
      if (!dialog.open || auth.currentUser?.uid !== uid) return;
      if (activityUid !== uid) { activityUid = uid; updates = []; }
      dashboard = mount(dashboardDialog, {
        user,
        getBookings,
        updates,
        verify: () => verifyAdmin(uid),
        signOut: () => signOut(auth)
      });
      dialog.close();
      dashboard.open(mediaPage);
      mediaPage = '';
      return;
    } else {
      window.dispatchEvent(new Event('studio-client-ready'));
    }
    dialog.close();
  }
  const errors = {
    'permission-denied':'This account does not have studio admin access.',
    'admin-required':'This account does not have studio admin access.',
    'auth/popup-blocked':'Allow pop-ups and try Google sign-in again.',
    'auth/popup-closed-by-user':'Google sign-in was cancelled.',
    'auth/invalid-credential':'Check your email and password.',
    'auth/weak-password':'Use a password with at least six characters.',
    'auth/email-already-in-use':'Try signing in with this email.',
    'auth/too-many-requests':'Please wait before trying again.',
    'auth/unauthorized-domain':'Open the studio website on its authorized domain to use Google sign-in.'
  };
  async function run(task) {
    if (busy) return;
    busy = true;
    const buttons = dialog.querySelectorAll('button:not(#access-close)');
    buttons.forEach(b => b.disabled = true);
    item('status').textContent = 'Please wait…';
    try { await task(); }
    catch (e) { item('status').textContent = errors[e.code] || errors[e.message] || 'Unable to complete this request. Please try again.'; }
    finally {busy = false; buttons.forEach(b => b.disabled = false); render();}
  }
  const persistence = () => setPersistence(auth, browserSessionPersistence);
  item('form').onsubmit = event => {
    event.preventDefault();
    run(async () => {
      await persistence();
      const email = item('email').value.trim(), password = item('password').value;
      await signInWithEmailAndPassword(auth,email,password);
      await enter();
    });
  };
  item('google').onclick = () => run(async () => {
    await signInWithPopup(auth,new GoogleAuthProvider());
    await persistence(); await enter();
  });
  item('reset').onclick = () => {
    if (!item('email').reportValidity()) return;
    run(async () => {
      await sendPasswordResetEmail(auth,item('email').value.trim());
      item('status').textContent = 'Check your inbox for password reset instructions.';
    });
  };
  item('continue').onclick = () => run(enter);
  item('signout').onclick = () => run(async () => { await signOut(auth); select('client'); });
  item('signup').onclick = () => { signup = !signup; item('status').textContent = ''; render(); };
  for (const tab of ['client','admin']) item(tab).onclick = () => select(tab);
  item('eye').onclick = () => {
    const show = item('password').type === 'password';
    item('password').type = show ? 'text' : 'password';
    item('eye').setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    item('eye').setAttribute('aria-pressed', String(show));
  };
  item('close').onclick = () => dialog.close();
  dialog.onclose = () => { item('password').value = ''; item('password').type = 'password'; item('eye').setAttribute('aria-pressed','false'); item('eye').setAttribute('aria-label','Show password'); };
  window.addEventListener('studio-access', event => { select(event.detail); dialog.showModal(); });
  dashboardDialog.addEventListener('close', () => {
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
    if (dashboard && dashboard.uid !== user?.uid) dashboard.close();
    if (activityUid !== user?.uid) { activityUid = undefined; updates = []; }
    render();
    checkSession();
  });
}
