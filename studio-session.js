export const studioSessionMs = 14 * 24 * 60 * 60 * 1000;

export function studioSessionRemaining(authTime, now = Date.now()) {
  const signedInAt = Date.parse(authTime);
  return Number.isFinite(signedInAt) ? Math.max(0, signedInAt + studioSessionMs - now) : 0;
}
