export const freelanceExamples = Object.freeze({
  'freelance-vehicle': [
    { id: 'fl-veh-1', provider: 'instagram', mediaId: 'DZC2Ie8ToRS', url: 'https://www.instagram.com/reel/DZC2Ie8ToRS/', title: '' },
    { id: 'fl-veh-2', provider: 'instagram', mediaId: 'Dbdwiw6v_F9', url: 'https://www.instagram.com/reel/Dbdwiw6v_F9/', title: '' },
    { id: 'fl-veh-3', provider: 'instagram', mediaId: 'DfFOc1ARjy2', url: 'https://www.instagram.com/reel/DfFOc1ARjy2/', title: '' },
    { id: 'fl-veh-4', provider: 'instagram', mediaId: 'DYfJSmvt9RA', url: 'https://www.instagram.com/reel/DYfJSmvt9RA/', title: '' }
  ],
  'freelance-property': [
    { id: 'fl-prop-1', provider: 'instagram', mediaId: 'DVIVgfygkBI', url: 'https://www.instagram.com/reel/DVIVgfygkBI/', title: '' },
    { id: 'fl-prop-2', provider: 'instagram', mediaId: 'DaEji-VPv7b', url: 'https://www.instagram.com/reel/DaEji-VPv7b/', title: '' },
    { id: 'fl-prop-3', provider: 'instagram', mediaId: 'DaFmfDRxBsl', url: 'https://www.instagram.com/reel/DaFmfDRxBsl/', title: '' }
  ],
  'freelance-events': [
    { id: 'fl-evt-1', provider: 'instagram', mediaId: 'DZmz_r3tahF', url: 'https://www.instagram.com/reel/DZmz_r3tahF/', title: '' },
    { id: 'fl-evt-2', provider: 'instagram', mediaId: 'Ddx1Va-poe7', url: 'https://www.instagram.com/reel/Ddx1Va-poe7/', title: '' },
    { id: 'fl-evt-3', provider: 'instagram', mediaId: 'DdVQth3hDBg', url: 'https://www.instagram.com/reel/DdVQth3hDBg/', title: '' }
  ],
  'freelance-engagement': [
    { id: 'fl-eng-1', provider: 'instagram', mediaId: 'De--L6tB1uB', url: 'https://www.instagram.com/reel/De--L6tB1uB/', title: '' },
    { id: 'fl-eng-2', provider: 'instagram', mediaId: 'DfzabDoPaJG', url: 'https://www.instagram.com/reel/DfzabDoPaJG/', title: '' }
  ]
});

export const weddingExamples = Object.freeze([
  { id: 'WeddingReelSeed00001', provider: 'instagram', mediaId: 'DeyuUF0Ky_x', url: 'https://www.instagram.com/reel/DeyuUF0Ky_x/', title: 'Royal Wedding Highlight' }
]);

export const isExampleMarker = entry =>
  Object.values(freelanceExamples).flat().some(example => example.id === entry.id);
