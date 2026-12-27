export const locations = Object.freeze({
  'wedding-day': { title: 'Wedding Day Videography', route: '#wedding-day-videography', surface: 'playlist' },
  'pre-wedding': { title: 'Pre-Wedding Videography', route: '#pre-wedding-videography', surface: 'playlist' },
  'haldi': { title: 'Haldi Ceremony', route: '#haldi-videography', surface: 'playlist' },
  'sangeet': { title: 'Sangeet Night', route: '#sangeet-videography', surface: 'playlist' },
  'mehendi': { title: 'Mehendi Video', route: '#mehendi-videography', surface: 'playlist' },
  'engagement': { title: 'Engagement Video', route: '#engagement-videography', surface: 'playlist' },
  'birthday-party': { title: 'Birthday Party Video', route: '#birthday-videography', surface: 'playlist' },
  'song-shoot': { title: 'Song Shoot Video', route: '#song-shoot-videography', surface: 'playlist' },
  'car-delivery': { title: 'Car Delivery Video', route: '#car-delivery-videography', surface: 'playlist' },
  'films': { title: 'Wedding Films', route: '#films', surface: 'playlist' },
  'featured': { title: 'Homepage Featured Film', route: '#featured-film-card', surface: 'featured' },
  'reels': { title: 'Wedding Reels', route: '#wedding-reels-grid', surface: 'reels' },
  'freelance-vehicle': { title: 'Car/Bike/Vehicle Buying Reels', route: '#freelance', surface: 'freelance' },
  'freelance-property': { title: 'Home/Property Buying Reels', route: '#freelance', surface: 'freelance' },
  'freelance-events': { title: 'Birthday & Music Video Shoots', route: '#freelance', surface: 'freelance' }
});

export const embedSections = Object.freeze({
  youtube: { title: 'Video Management', singular: 'video', plural: 'videos', service: 'YouTube',
    defaultPlacement: 'films', placements: ['films', 'featured', 'wedding-day', 'pre-wedding', 'haldi', 'sangeet', 'mehendi', 'engagement', 'birthday-party', 'song-shoot', 'car-delivery'] },
  instagram: { title: 'Wedding Reels', singular: 'reel', plural: 'reels', service: 'Instagram',
    defaultPlacement: 'reels', placements: ['reels', 'freelance-vehicle', 'freelance-property', 'freelance-events'] }
});

// The deployed rules require a Wedding Reels key on all published Instagram
// records. Reserve the maximum order for the compatibility key on freelance-only records.
export const freelancePlacements = embedSections.instagram.placements.filter(key => key !== 'reels');
const freelanceOnlyOrder = 9999;
export function publicPlacements(placements = {}) {
  if (placements.reels !== freelanceOnlyOrder || !freelancePlacements.some(key => Object.hasOwn(placements, key))) return placements;
  const result = { ...placements };
  delete result.reels;
  return result;
}
export function storedPlacements(provider, placements, published) {
  return provider === 'instagram' && published && !Object.hasOwn(placements, 'reels')
    ? { ...placements, reels: freelanceOnlyOrder }
    : placements;
}
