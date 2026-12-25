import { embedMedia } from './embed.js';
import { embedSections, publicPlacements } from './locations.js?v=2';
import { freelanceExamples, isExampleMarker } from './starter-reels.js';

let embeds = [];
export function connectCatalog(render) {
  let embedValue = '';
  let pending = false;
  let refreshAgain = false;
  async function refresh() {
    if (document.hidden) return;
    if (pending) { refreshAgain = true; return; }
    pending = true;
    try {
      const entries = await window.studioFirebase?.videoEmbeds?.list(true);
      if (!entries) return;
      const next = JSON.stringify(entries);
      if (next !== embedValue) {
        embedValue = next;
        embeds = entries;
        render();
      }
    } catch {
      // Keep the existing film content available if the catalogue cannot load.
    } finally {
      pending = false;
      if (refreshAgain) { refreshAgain = false; refresh(); }
    }
  }
  document.addEventListener('visibilitychange', refresh);
  window.addEventListener('studio:videos-updated', refresh);
  window.addEventListener('studio:video-embeds-ready', refresh);
  setInterval(refresh, 45_000);
  refresh();
}

export function exampleHidden(location) {
  return embeds.some(entry => entry.id === freelanceExamples[location]?.id);
}

export function filmsAt(location) {
  return embeds.flatMap(item => {
    if (isExampleMarker(item)) return [];
    const media = embedMedia(item);
    const placements = publicPlacements(item.placements);
    const section = Object.hasOwn(embedSections, item.provider) && embedSections[item.provider];
    if (item.published !== true || !media || !section?.placements.includes(location) ||
        (item.provider === 'youtube' && item.portrait) || !Object.hasOwn(placements, location)) return [];
    return [{ ...item, id: 'embed-' + item.id, embed: true, category: media.label,
      locationKey: location, thumb: media.thumbnail, order: placements[location] }];
  }).sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
}
