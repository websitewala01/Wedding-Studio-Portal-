import { doc, getDocFromServer, getFirestore, serverTimestamp, runTransaction } from 'firebase/firestore';

export function makeStudioSocial(app) {
  const settings = doc(getFirestore(app), 'siteSettings', 'socialLinks');
  return {
    async read() {
      const snapshot = await getDocFromServer(settings);
      return snapshot.data() || {};
    },
    save(links) {
      return runTransaction(settings.firestore, async transaction => {
        const previous = (await transaction.get(settings)).data() || {};
        // Existing deployed rules require both legacy fields on every write.
        transaction.set(settings, {
          instagram: links.instagram, whatsapp: previous.whatsapp || '',
          youtube: previous.youtube || '', facebook: previous.facebook || '',
          updatedAt: serverTimestamp()
        });
      });
    }
  };
}
