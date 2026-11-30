import test from 'node:test';
import assert from 'node:assert/strict';
import { parseRelease, applyRelease } from '../gym-release.js';

const apk = { name: 'gym-buddy.apk', browser_download_url: 'https://github.com/almostworkingdev/gym-buddy/releases/download/v1.5.0/gym-buddy.apk' };

test('reads the version from a v-prefixed tag and finds the APK', () => {
  assert.deepEqual(parseRelease({ tag_name: 'v1.5.0', assets: [apk] }), { version: '1.5.0', apkUrl: apk.browser_download_url });
});

test('a release without the APK still updates the version', () => {
  assert.deepEqual(parseRelease({ tag_name: '1.5.0', assets: [] }), { version: '1.5.0', apkUrl: null });
});

test('drafts, pre-releases and odd tags are ignored', () => {
  assert.equal(parseRelease({ tag_name: 'v2.0.0', prerelease: true, assets: [apk] }), null);
  assert.equal(parseRelease({ tag_name: 'v2.0.0', draft: true, assets: [apk] }), null);
  assert.equal(parseRelease({ tag_name: 'latest-build', assets: [apk] }), null);
  assert.equal(parseRelease(null), null);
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
