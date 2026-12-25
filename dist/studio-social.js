const platforms = {
  instagram: ['instagram.com', 'www.instagram.com', 'm.instagram.com'],
  youtube: ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be'],
  whatsapp: ['wa.me', 'api.whatsapp.com', 'chat.whatsapp.com']
};

export function socialUrl(platform, value) {
  const input = typeof value === 'string' ? value.trim() : '';
  if (!input || input.length > 400 || !Object.hasOwn(platforms, platform)) return '';
  try {
    const url = new URL(input);
    if (url.protocol !== 'https:' || url.port || url.username || url.password ||
        !platforms[platform].includes(url.hostname)) return '';
    return url.href.length <= 400 ? url.href : '';
  } catch {
    return '';
  }
}

export function showSocialLinks(values) {
  const section = document.getElementById('studio-footer-social');
  if (!section) return;
  let visible = false;
  for (const link of section.querySelectorAll('[data-social]')) {
    const href = socialUrl(link.dataset.social, values[link.dataset.social]);
    const li = link.closest('li');
    if (li) li.hidden = !href;
    if (href) {
      link.href = href;
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener noreferrer');
    } else {
      link.removeAttribute('href');
    }
    visible ||= Boolean(href);
  }
  section.hidden = !visible;
}
