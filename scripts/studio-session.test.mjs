import assert from 'node:assert/strict';
import { test } from 'node:test';
import { studioSessionMs, studioSessionRemaining } from '../studio-session.js';

test('the original authentication time anchors a fixed 24-hour window', () => {
  const authTime = '2026-11-24T12:00:00Z';
  const start = Date.parse(authTime);
  assert.equal(studioSessionMs, 86_400_000);
  assert.equal(studioSessionRemaining(authTime, start), studioSessionMs);
  assert.equal(studioSessionRemaining(authTime, start + studioSessionMs - 1), 1);
  assert.equal(studioSessionRemaining(authTime, start + studioSessionMs), 0);
  assert.equal(studioSessionRemaining(authTime, start + studioSessionMs * 2), 0);
  assert.equal(studioSessionRemaining(undefined, start), 0);
});
