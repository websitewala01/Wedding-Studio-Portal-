const originals = ['vows', 'celebration', 'bride', 'procession'];

export function heroPhoto(config, index) {
  return config.photos[index] || './wedding-hero/assets/' + originals[index] + '-small.webp';
}

