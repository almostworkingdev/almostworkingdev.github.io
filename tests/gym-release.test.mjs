import test from 'node:test';
import assert from 'node:assert/strict';
import { parseManifest, applyRelease } from '../gym-release.js';
const apkUrl = 'https://raw.githubusercontent.com/almostworkingdev/gym-buddy/apk/gym-buddy.apk';
const apk = { browser_download_url: apkUrl };

test('reads the version and APK link from the update manifest', () => {
  assert.deepEqual(parseManifest({ version: '1.7.1', versionCode: 15, apk: { url: apkUrl } }), { version: '1.7.1', apkUrl });
});

test('a manifest without an https APK link still updates the version', () => {
  assert.deepEqual(parseManifest({ version: '1.7.1' }), { version: '1.7.1', apkUrl: null });
  assert.deepEqual(parseManifest({ version: '1.7.1', apk: { url: 'javascript:alert(1)' } }), { version: '1.7.1', apkUrl: null });
});

test('missing or odd versions are ignored', () => {
  assert.equal(parseManifest({ version: 'latest-build' }), null);
  assert.equal(parseManifest({}), null);
  assert.equal(parseManifest(null), null);
});


function fakeDoc() {
  const make = attrs => ({ ...attrs });
  const els = {
    '[data-gym-version]': [make({ textContent: '1.4.0' }), make({ textContent: '1.4.0' })],
    '[data-gym-download]': [make({ href: '#' })],
    '[data-gym-links]': [make({ hidden: true })],
    '[data-gym-pending]': [make({ hidden: false })],
  };
  return { els, querySelectorAll: sel => els[sel] || [] };
}

test('applying a release updates versions and reveals the download link', () => {
  const doc = fakeDoc();
  applyRelease(doc, { version: '1.5.0', apkUrl: apk.browser_download_url });
  assert.deepEqual(doc.els['[data-gym-version]'].map(e => e.textContent), ['1.5.0', '1.5.0']);
  assert.equal(doc.els['[data-gym-download]'][0].href, apk.browser_download_url);
  assert.equal(doc.els['[data-gym-links]'][0].hidden, false);
  assert.equal(doc.els['[data-gym-pending]'][0].hidden, true);
});

test('with no release, the page keeps its built-in version and hides the download', () => {
  const doc = fakeDoc();
  applyRelease(doc, null);
  assert.equal(doc.els['[data-gym-version]'][0].textContent, '1.4.0');
  assert.equal(doc.els['[data-gym-links]'][0].hidden, true);
});
