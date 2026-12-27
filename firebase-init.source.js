import {
  addDoc,
  collection,
  deleteDoc,
  doc as fsDoc,
  getDoc as fsGet,
  getDocs,
  getFirestore as fsDb,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc as fsSet,
  updateDoc
} from 'firebase/firestore/lite';
import { initializeApp } from 'firebase/app';
import { makeVideoEmbeds } from './video-embeds.source.js';
import { makeStudioSocial } from './studio-social.source.js';
import { showSocialLinks } from './dist/studio-social.js';
import { setupAccess } from './studio-access.source.js';
import { getAnalytics, isSupported, logEvent } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: 'AIzaSyA3PeOb2Bi2HBeSZ-XE2op3lQrZEbj1IVI',
  authDomain: 'wedding-studio-portal.firebaseapp.com',
  projectId: 'wedding-studio-portal',
  storageBucket: 'wedding-studio-portal.firebasestorage.app',
  messagingSenderId: '244215656151',
  appId: '1:244215656151:web:f1dc35f0fc584cf9eb8a92',
  measurementId: 'G-YQT56NVJ0W'
};

const app = initializeApp(firebaseConfig);
const db = fsDb(app);
const social = makeStudioSocial(app);

// 1. Site CMS Content (siteSettings/siteContent)
const siteContentRef = fsDoc(db, 'siteSettings', 'siteContent');
const SITE_CONTENT_KEYS = [
  'brand', 'hero', 'gallery', 'albums', 'films',
  'packages', 'selection', 'booking', 'aboutFooter', 'media',
  'faq', 'reels', 'crew', 'invitation'
];
const siteContent = {
  async load() {
    const snap = await fsGet(siteContentRef);
    return snap.exists() ? snap.data() : null;
  },
  async save(data) {
    const payload = { updatedAt: serverTimestamp() };
    for (const k of SITE_CONTENT_KEYS) {
      if (data && Object.prototype.hasOwnProperty.call(data, k) && data[k] !== undefined) {
        payload[k] = data[k];
      }
    }
    await fsSet(siteContentRef, payload, { merge: true });
    return payload;
  }
};

// 2. Booking & WhatsApp Contact Settings (siteSettings/bookingContact)
const bookingContactRef = fsDoc(db, 'siteSettings', 'bookingContact');
const bookingContact = {
  async read() {
    const snap = await fsGet(bookingContactRef);
    return snap.exists() ? snap.data() : null;
  },
  async save(cfg) {
    const payload = {
      whatsappNumber: String(cfg?.whatsappNumber || '').replace(/[^\d]/g, '').slice(0, 15),
      studioCity: String(cfg?.studioCity || '').trim().slice(0, 100),
      whatsappMessagePrefix: String(cfg?.whatsappMessagePrefix || '').trim().slice(0, 240),
      whatsappEnabled: Boolean(cfg?.whatsappEnabled),
      updatedAt: serverTimestamp()
    };
    await fsSet(bookingContactRef, payload);
    return payload;
  }
};

// 3. Persistent Booking Inquiries (inquiries/{inquiryId})
const inquiriesCol = collection(db, 'inquiries');
const inquiries = {
  async create(lead) {
    const payload = {
      refId: String(lead?.refId || '').trim(),
      name: String(lead?.name || '').trim().slice(0, 120),
      phone: String(lead?.phone || '').trim().slice(0, 30),
      eventDate: String(lead?.eventDate || '').trim().slice(0, 20),
      packageName: String(lead?.packageName || '').trim().slice(0, 120),
      notes: String(lead?.notes || '').trim().slice(0, 1000),
      source: String(lead?.source || 'website').trim().slice(0, 40),
      status: 'new',
      createdAt: serverTimestamp()
    };
    const ref = await addDoc(inquiriesCol, payload);
    return ref.id;
  },
  async list() {
    const snap = await getDocs(query(inquiriesCol, orderBy('createdAt', 'desc'), limit(200)));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  },
  async update(id, patch) {
    const allowed = { updatedAt: serverTimestamp() };
    if (typeof patch?.status === 'string') allowed.status = patch.status;
    if (typeof patch?.adminNotes === 'string') allowed.adminNotes = patch.adminNotes.slice(0, 1000);
    await updateDoc(fsDoc(db, 'inquiries', id), allowed);
  },
  async remove(id) {
    await deleteDoc(fsDoc(db, 'inquiries', id));
  }
};

// 4. Hero Editor Settings (siteSettings/heroSettings)
const heroSettingsRef = fsDoc(db, 'siteSettings', 'heroSettings');
const heroSettings = {
  async read() {
    const snap = await fsGet(heroSettingsRef);
    return snap.exists() ? snap.data() : null;
  },
  async save(config) {
    const payload = {
      center: String(config?.center || 'Wedding Stories').trim(),
      lines: config?.lines || {},
      photos: Array.isArray(config?.photos) ? config.photos : ['', '', '', ''],
      updatedAt: serverTimestamp()
    };
    await fsSet(heroSettingsRef, payload);
    return payload;
  }
};

window.studioFirebase = {
  app,
  analytics: null,
  videoEmbeds: makeVideoEmbeds(app),
  social,
  siteContent,
  bookingContact,
  inquiries,
  heroSettings
};

social.read().then(showSocialLinks).catch(() => {});

// Hydrate Site CMS from Firestore if RWSSiteCMS already booted
siteContent.load().then(remote => {
  if (remote && typeof remote === 'object' && window.RWSSiteCMS) {
    try {
      const merged = Object.assign({}, window.RWSSiteCMS.load(), remote);
      localStorage.setItem(window.RWSSiteCMS.KEY, JSON.stringify(merged));
    } catch {}
    window.RWSSiteCMS.apply(remote);
  }
}).catch(() => {});

// Hydrate Hero Settings from Firestore
heroSettings.read().then(remote => {
  if (remote && typeof remote === 'object') {
    try { localStorage.setItem('atelier.hero.preview.v1', JSON.stringify(remote)); } catch {}
  }
}).catch(() => {});

// Studio Logo (siteSettings/studioLogo)
const logoRef = fsDoc(db, 'siteSettings', 'studioLogo');
function showLogo(data) {
  if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(data || '')) {
    document.querySelectorAll('[data-studio-logo]').forEach(img => { img.src = data; });
  }
}
window.studioLogo = {
  async save(data) {
    await fsSet(logoRef, { data, updatedAt: serverTimestamp() });
    showLogo(data);
  }
};
fsGet(logoRef).then(doc => showLogo(doc.data()?.data)).catch(() => {});

// Editorial (Questions & Clarity + Reels stored inside siteSettings/siteContent.films.editorial25)
window.studioEditorial = {
  async read() { return (await fsGet(siteContentRef)).data()?.films?.editorial25; },
  async save(v) { await fsSet(siteContentRef, { films: { editorial25: JSON.stringify(v) }, updatedAt: serverTimestamp() }, { merge: true }); }
};

// Theme Palette (siteSettings/themePalette)
const themeRef = fsDoc(db, 'siteSettings', 'themePalette');
const ROYAL_FLOW_V2_THEMES = ['royal', 'botanical', 'heritage', 'blush', 'palace'];
window.studioThemes = {
  async read() {
    const data = (await fsGet(themeRef)).data();
    const primary = data && ROYAL_FLOW_V2_THEMES.includes(data.primary) ? data.primary : 'royal';
    return { primary, removed: Array.isArray(data?.removed) ? data.removed : [] };
  },
  async save(config) {
    const primary = ROYAL_FLOW_V2_THEMES.includes(config?.primary) ? config.primary : 'royal';
    const safe = { primary, removed: Array.isArray(config?.removed) ? config.removed : [], updatedAt: serverTimestamp() };
    await fsSet(themeRef, safe);
    applyPalette({ primary, removed: safe.removed });
  }
};
function applyPalette(config) {
  localStorage.setItem('rws-theme-config', JSON.stringify(config));
  window.dispatchEvent(new Event('rws-theme-config-updated'));
}
window.studioThemes.read().then(applyPalette).catch(() => {});

setupAccess(app);
window.dispatchEvent(new Event('studio:video-embeds-ready'));

isSupported()
  .then(supported => {
    if (!supported) return;
    window.studioFirebase.analytics = getAnalytics(app);
    window.dispatchEvent(new CustomEvent('studio-firebase-ready'));
  })
  .catch(error => {
    console.info('Firebase Analytics is unavailable in this browser.', error);
  });

window.addEventListener('studio:analytics', event => {
  const analytics = window.studioFirebase.analytics;
  const detail = event.detail;
  if (!analytics || !detail?.name) return;
  logEvent(analytics, detail.name, detail.params || {});
});
