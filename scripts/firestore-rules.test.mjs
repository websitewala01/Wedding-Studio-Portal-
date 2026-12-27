import assert from 'node:assert/strict';

const project = process.env.GCLOUD_PROJECT || 'demo-atelier-video';
if (!project.startsWith('demo-') || !process.env.FIRESTORE_EMULATOR_HOST || !process.env.FIREBASE_AUTH_EMULATOR_HOST) {
  throw new Error('Use local Firebase emulators and a demo project ID.');
}
const firestore = 'http://' + process.env.FIRESTORE_EMULATOR_HOST + '/v1/projects/' + project + '/databases/(default)/documents';
const identity = 'http://' + process.env.FIREBASE_AUTH_EMULATOR_HOST + '/identitytoolkit.googleapis.com/v1/accounts:signUp?key=local';
const user = async email => {
  const response = await fetch(identity, { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'only-for-the-local-emulator', returnSecureToken: true }) });
  assert.equal(response.status, 200);
  return response.json();
};
const request = (path, token, method = 'GET') => fetch(firestore + path, {
  method, headers: { ...(token ? { Authorization: 'Bearer ' + token } : {}), 'Content-Type': 'application/json' },
  body: method === 'PATCH' ? JSON.stringify({ fields: { test: { booleanValue: true } } }) : undefined
});
const admin = await user('admin@example.test');
const viewer = await user('viewer@example.test');
const member = '/admins/' + admin.localId;
const privateState = '/videoManagement/state';
const audit = '/videoAuditLogs/test';
assert.equal((await request(member, 'owner', 'PATCH')).status, 200);
assert.equal((await request(privateState, 'owner', 'PATCH')).status, 200);
assert.equal((await request(audit, 'owner', 'PATCH')).status, 200);
assert.equal((await request(member, admin.idToken)).status, 200);
assert.equal((await request(member, viewer.idToken)).status, 403);
assert.equal((await request('/admins/' + viewer.localId, viewer.idToken, 'PATCH')).status, 403);
for (const [label, token] of [['anonymous', ''], ['viewer', viewer.idToken], ['admin browser', admin.idToken]]) {
  for (const path of [privateState, audit]) {
    assert.equal((await request(path, token)).status, 403, label + ' read ' + path);
    assert.equal((await request(path, token, 'PATCH')).status, 403, label + ' wrote ' + path);
  }
}
console.log('18 Firestore and Auth emulator assertions passed.');

const embedPath = '/videoEmbeds/insta1';
const root = 'projects/' + project + '/databases/(default)/documents';
const payload = {
  provider: { stringValue: 'instagram' }, mediaId: { stringValue: 'C0-sample_1' }, portrait: { booleanValue: true },
  title: { stringValue: 'Sample Reel' }, description: { stringValue: '' },
  placements: { mapValue: { fields: { reels: { integerValue: '0' } } } }, published: { booleanValue: false }
};
const post = (suffix, token, data) => fetch(firestore + suffix, {
  method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
  body: JSON.stringify(data)
});
const writeEmbed = (token, fields, path = embedPath) => post(':commit', token, {
  writes: [{ update: { name: root + path, fields }, updateTransforms: [{ fieldPath: 'updatedAt', setToServerValue: 'REQUEST_TIME' }] }]
});
assert.equal((await writeEmbed(viewer.idToken, payload)).status, 403);
assert.equal((await writeEmbed(admin.idToken, { ...payload, unexpected: { booleanValue: true } })).status, 403);
assert.equal((await writeEmbed(admin.idToken, { ...payload, provider: { stringValue: 'example.org' } })).status, 403);
assert.equal((await writeEmbed(admin.idToken, { ...payload, placements: { mapValue: { fields: { reels: { integerValue: '-1' } } } } })).status, 403);
assert.equal((await writeEmbed(admin.idToken, payload)).status, 200);
assert.equal((await request(embedPath)).status, 403);
assert.equal((await request(embedPath, admin.idToken)).status, 200);

const queryEmbeds = (token, published) => post(':runQuery', token, {
  structuredQuery: { from: [{ collectionId: 'videoEmbeds' }], limit: 200,
    ...(published ? { where: { fieldFilter: { field: { fieldPath: 'published' }, op: 'EQUAL', value: { booleanValue: true } } } } : {}) }
});
assert.equal((await queryEmbeds('', false)).status, 403);
assert.equal((await queryEmbeds(admin.idToken, false)).status, 200);
assert.equal((await writeEmbed(admin.idToken, { ...payload, published: { booleanValue: true } })).status, 200);
assert.equal((await request(embedPath)).status, 200);
const published = await queryEmbeds('', true);
assert.equal(published.status, 200);
assert.equal((await published.json()).filter(result => result.document).length, 1);
assert.equal((await request(embedPath, viewer.idToken, 'DELETE')).status, 403);
assert.equal((await request(embedPath, admin.idToken, 'DELETE')).status, 200);
const film = { ...payload, provider: { stringValue: 'youtube' }, mediaId: { stringValue: 'M7lc1UVf-VE' }, portrait: { booleanValue: false } };
const filmPlacement = { mapValue: { fields: { films: { integerValue: '0' } } } };
assert.equal((await writeEmbed(admin.idToken, film)).status, 403);
assert.equal((await writeEmbed(admin.idToken, { ...film, placements: filmPlacement, portrait: { booleanValue: true } })).status, 403);
assert.equal((await writeEmbed(admin.idToken, { ...payload, placements: filmPlacement })).status, 403);
assert.equal((await writeEmbed(admin.idToken, { ...film, placements: filmPlacement })).status, 200);
console.log('18 video embed authorization, schema and section assertions passed.');

const [emulatorHeader, emulatorPayload, emulatorSignature] = admin.idToken.split('.');
const emulatorClaims = JSON.parse(Buffer.from(emulatorPayload, 'base64url'));
const staleAuthTime = emulatorClaims.auth_time - 86401;
const stalePayload = Buffer.from(JSON.stringify({ ...emulatorClaims, auth_time: staleAuthTime })).toString('base64url');
const staleEmulatorToken = [emulatorHeader, stalePayload, emulatorSignature].join('.');
assert.equal((await request(member, staleEmulatorToken)).status, 200);
assert.equal((await writeEmbed(staleEmulatorToken, { ...film, placements: filmPlacement })).status, 403);
assert.equal((await request(embedPath, staleEmulatorToken)).status, 403);
console.log('Expired admin authentication is denied even with an otherwise current token.');

const freelanceOnly = { mapValue: { fields: { 'freelance-events': { integerValue: '0' } } } };
const finalReel = { ...payload, published: { booleanValue: true } };
assert.equal((await writeEmbed(admin.idToken, { ...finalReel, placements: freelanceOnly })).status, 403);
assert.equal((await writeEmbed(admin.idToken, finalReel)).status, 200);
const finalCatalogue = await queryEmbeds('', true);
assert.equal(finalCatalogue.status, 200);
assert.ok((await finalCatalogue.json()).some(result => result.document?.name.endsWith(embedPath)));
console.log('Published Instagram reels are required in the Wedding Reels placement and appear in the public catalogue.');
