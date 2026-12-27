const youtubeId = /^[A-Za-z0-9_-]{11}$/;
const instagramId = /^[A-Za-z0-9_-]{5,30}$/;
const youtubeHosts = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'www.youtube-nocookie.com']);

export function parseEmbedLink(value) {
  let url;
  try {
    const input = value.trim();
    url = new URL(/^https?:\/\//i.test(input) ? input : 'https://' + input);
  } catch {
    throw new Error('Paste a YouTube video, YouTube Short, or Instagram Reel link.');
  }
  if (url.protocol === 'https:' && !url.port && !url.username && !url.password) {
    const parts = url.pathname.split('/').filter(Boolean);
    let id;
    if (url.hostname === 'youtu.be' && parts.length === 1) id = parts[0];
    if (youtubeHosts.has(url.hostname)) {
      if (url.pathname === '/watch') id = url.searchParams.get('v');
      if (parts.length === 2 && ['shorts', 'embed', 'live'].includes(parts[0])) id = parts[1];
    }
    if (id && youtubeId.test(id)) return { provider: 'youtube', mediaId: id, portrait: parts[0] === 'shorts' };
    if (['instagram.com', 'www.instagram.com'].includes(url.hostname) && parts.length === 2 &&
        ['reel', 'reels'].includes(parts[0]) && instagramId.test(parts[1])) {
      return { provider: 'instagram', mediaId: parts[1], portrait: true };
    }
  }
  throw new Error('Use a public YouTube video or Short link, or an Instagram Reel link.');
}

export function parseSectionLink(value, provider) {
  const source = parseEmbedLink(value);
  if (provider === 'youtube' && (source.provider !== 'youtube' || source.portrait)) {
    throw new Error('Paste a regular YouTube video link here. YouTube Shorts links are not supported.');
  }
  if (provider === 'instagram' && source.provider !== 'instagram') {
    throw new Error('Paste a public Instagram Reel link here.');
  }
  if (provider !== 'youtube' && provider !== 'instagram') throw new Error('Choose Videos or Reels.');
  return source;
}

export function embedMedia({ provider, mediaId, portrait }) {
  if (typeof mediaId !== 'string') return null;
  if (provider === 'youtube' && youtubeId.test(mediaId)) {
    return {
      label: portrait ? 'YouTube Short' : 'YouTube video',
      url: 'https://www.youtube-nocookie.com/embed/' + mediaId + '?playsinline=1',
      original: portrait ? 'https://www.youtube.com/shorts/' + mediaId : 'https://www.youtube.com/watch?v=' + mediaId,
      thumbnail: 'https://i.ytimg.com/vi/' + mediaId + '/hqdefault.jpg',
      portrait: Boolean(portrait)
    };
  }
  if (provider === 'instagram' && instagramId.test(mediaId)) {
    return { label: 'Instagram Reel', url: 'https://www.instagram.com/reel/' + mediaId + '/embed/',
      original: 'https://www.instagram.com/reel/' + mediaId + '/', thumbnail: '', portrait: true };
  }
  return null;
}

export function createEmbedFrame(item, { autoplay = false, lazy = false, inlinePlayback = false } = {}) {
  const media = embedMedia(item);
  if (!media) return null;
  const frame = document.createElement('iframe');
  frame.className = media.portrait ? 'studio-embed-portrait' : 'studio-embed-landscape';
  frame.title = item.title || media.label;
  const url = new URL(media.url);
  if (autoplay && item.provider === 'youtube') url.searchParams.set('autoplay', '1');
  frame.src = url.href;
  frame.allow = ((autoplay || inlinePlayback) ? 'autoplay; ' : '') + 'encrypted-media; fullscreen; picture-in-picture; web-share';
  frame.allowFullscreen = true;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  if (lazy) frame.loading = 'lazy';
  if (item.provider === 'instagram') {
    // Reel controls run in the frame. Do not grant popup or top-level navigation.
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation');
  }
  return frame;
}

export function mountEmbed(host, item) {
  const frame = createEmbedFrame(item);
  if (!frame) { host.textContent = 'This video link is unavailable.'; return; }
  const player = document.createElement('div');
  player.className = 'studio-embed';
  player.append(frame);
  if (item.provider === 'youtube') {
    const link = document.createElement('a');
    link.href = embedMedia(item).original;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Open on YouTube';
    player.append(link);
  }
  host.replaceChildren(player);
}
