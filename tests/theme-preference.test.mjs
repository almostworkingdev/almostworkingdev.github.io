import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';
const bootstrap = await readFile(new URL('../dist/theme-init.js', import.meta.url), 'utf8');
const themeModule = (await readFile(new URL('../dist/theme.js', import.meta.url), 'utf8')).replace('export function', 'function');
function page(saved = null, darkDevice = false, blocked = false) {
  const events = {}, root = { dataset: {} }, meta = {};
  const element = name => ({ hidden: true, value: '', setAttribute(key, value) { this[key] = value; }, addEventListener(type, fn) { events[name + ':' + type] = fn; } });
  const toggle = element('toggle'), choice = element('choice');
  const storage = { value: saved, getItem() { if (blocked) throw Error('blocked'); return this.value; }, setItem(key, value) { if (blocked) throw Error('blocked'); this.value = value; } };
  const device = { matches: darkDevice, addEventListener(type, fn) { events['device:' + type] = fn; } };
  const scope = vm.createContext({ document: { documentElement: root, getElementById: id => id === 'theme-toggle' ? toggle : choice, querySelector: () => meta }, localStorage: storage, matchMedia: () => device, window: { addEventListener(type, fn) { events['window:' + type] = fn; } } });
  vm.runInContext(bootstrap, scope);
  vm.runInContext(themeModule + '\ninitTheme();', scope);
  return { root, meta, toggle, choice, storage, device, events };
}
test('a new visitor sees After Hours even when the device uses light mode', () => {
  const p = page();
  assert.equal(p.root.dataset.theme, 'dark');
  assert.equal(p.choice.value, 'dark');
  assert.equal(p.meta.content, '#151619');
});
test('an explicit light choice survives page navigation', () => {
  const p = page('light', true);
  assert.equal(p.root.dataset.theme, 'light');
  assert.equal(p.meta.content, '#F5F5F3');
});
test('device preference can be chosen, saved and restored', () => {
  const p = page(); p.choice.value = 'system'; p.events['choice:change']();
  assert.equal(p.storage.value, 'system');
  assert.equal(page(p.storage.value, false).root.dataset.theme, 'light');
  p.device.matches = true; p.events['device:change']();
  assert.equal(p.root.dataset.theme, 'dark');
});
test('blocked storage still permits changing the visible theme', () => {
  const p = page(null, false, true); p.events['toggle:click']();
  assert.equal(p.root.dataset.theme, 'light');
  assert.equal(p.toggle.hidden, false);
});
test('clearing the stored choice restores the approved default across tabs', () => {
  const p = page('light'); p.events['window:storage']({ key: 'scott-site-theme', newValue: null });
  assert.equal(p.root.dataset.theme, 'dark');
});
