import { addDoc, collection, deleteDoc, doc, getDocs, getFirestore, startAfter, limit, query, serverTimestamp, setDoc, where } from 'firebase/firestore/lite';
import { parseSectionLink } from './dist/video/embed.js';
import { embedSections, storedPlacements } from './dist/video/locations.js';
import { freelanceExamples } from './dist/video/starter-reels.js';

export function makeVideoEmbeds(app) {
  const entries = collection(getFirestore(app), 'videoEmbeds');
  function document(id) {
    if (typeof id !== 'string' || !/^[a-zA-Z0-9]{20}$/.test(id)) throw new Error('Invalid video entry.');
    return doc(entries, id);
  }
  async function list(publishedOnly = false) {
    const rows=[]; let cursor;
    do {
      const ref=publishedOnly?query(entries,where('published','==',true),...(cursor?[startAfter(cursor)]:[]),limit(200)):entries;
      const docs=(await getDocs(ref)).docs;
      rows.push(...docs.map(s=>({...s.data(),id:s.id})));
      cursor=publishedOnly && docs.length===200?docs.at(-1):null;
    } while(cursor);
    return rows;
  }
  async function save(input) {
    const source = parseSectionLink(input.url, input.provider);
    const section = embedSections[source.provider];
    const title = input.title.trim() || (source.provider === 'youtube' ? 'Wedding Film' : 'Instagram Reel');
    if (title.length > 140) throw new Error('Enter a title of up to 140 characters.');
    const placements = {};
    for (const [key, order] of Object.entries(input.placements)) {
      if (!section.placements.includes(key) || !Number.isInteger(order) || order < 0 || order > 9999) throw new Error('Choose a valid website section and order.');
      placements[key] = key === 'reels' && order === 9999 ? 9998 : order;
    }
    if (!Object.keys(placements).length) throw new Error('Choose at least one website section.');
    const record = { ...source, title, description: input.description.trim().slice(0, 900),
      placements: storedPlacements(source.provider, placements, input.published), published: Boolean(input.published), updatedAt: serverTimestamp() };
    if (input.id) {
      await setDoc(document(input.id), record);
      return input.id;
    }
    return (await addDoc(entries, record)).id;
  }
  async function setExampleHidden(key, hidden) {
    if (!Object.hasOwn(freelanceExamples, key)) throw new Error('Choose a freelance category.');
    const { id, mediaId, title } = freelanceExamples[key];
    const reference = document(id);
    if (!hidden) return deleteDoc(reference);
    await setDoc(reference, {
      provider: 'instagram', mediaId, title, description: '', portrait: true,
      placements: storedPlacements('instagram', { [key]: 0 }, true), published: true, updatedAt: serverTimestamp()
    });
  }
  return { list, save, setExampleHidden, remove: id => deleteDoc(document(id)) };
}
