// Keeps the Gym Buddy version and download link in step with the app's own
// update manifest (updates/latest.json), which the in-app updater also reads.
// The page ships with the last known version, so if GitHub can't be reached
// nothing changes.

export const MANIFEST_URL = 'https://raw.githubusercontent.com/almostworkingdev/gym-buddy/main/updates/latest.json';
const CACHE_KEY = 'gym-buddy-manifest';
const CACHE_MS = 60 * 60 * 1000;

export function parseManifest(manifest) {
  const version = String(manifest?.version || '').trim();
  if (!/^\d+(\.\d+)*$/.test(version)) return null;
  const url = manifest.apk?.url;
  return { version, apkUrl: typeof url === 'string' && url.startsWith('https://') ? url : null };
}

function readCache() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(CACHE_KEY));
    if (saved && Date.now() - saved.time < CACHE_MS) return saved.info;
  } catch { /* storage unavailable */ }
  return undefined;
}

function writeCache(info) {
  try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ time: Date.now(), info })); } catch { /* ignore */ }
}

export function applyRelease(doc, info) {
  if (!info) return;
  doc.querySelectorAll('[data-gym-version]').forEach(el => { el.textContent = info.version; });
  if (!info.apkUrl) return;
  doc.querySelectorAll('[data-gym-download]').forEach(el => { el.href = info.apkUrl; });
  doc.querySelectorAll('[data-gym-links]').forEach(el => { el.hidden = false; });
  doc.querySelectorAll('[data-gym-pending]').forEach(el => { el.hidden = true; });
}

export async function initGymRelease(doc = document) {
  if (!doc.querySelector('[data-gym-version], [data-gym-links]')) return;
  let info = readCache();
  if (info === undefined) {
    try {
      const res = await fetch(MANIFEST_URL);
      info = res.ok ? parseManifest(await res.json()) : null;
    } catch {
      info = null;
    }
    writeCache(info);
  }
  applyRelease(doc, info);
}

if (typeof document !== 'undefined') initGymRelease();
