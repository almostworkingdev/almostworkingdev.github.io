// Keeps the Gym Buddy version and download link in step with the latest
// GitHub release. The page ships with the last known version, so if GitHub
// can't be reached (or the repo isn't public yet) nothing changes.

export const REPO = 'almostworkingdev/gym-buddy';
export const APK_NAME = 'gym-buddy.apk';
const CACHE_KEY = 'gym-buddy-release';
const CACHE_MS = 60 * 60 * 1000;

export function parseRelease(release, assetName = APK_NAME) {
  if (!release || release.draft || release.prerelease) return null;
  const version = String(release.tag_name || '').trim().replace(/^v/i, '');
  if (!/^\d+(\.\d+)*$/.test(version)) return null;
  const asset = (release.assets || []).find(a => a && a.name === assetName);
  return { version, apkUrl: asset ? asset.browser_download_url : null };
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
      const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } });
      info = res.ok ? parseRelease(await res.json()) : null;
    } catch {
      info = null;
    }
    writeCache(info);
  }
  applyRelease(doc, info);
}

if (typeof document !== 'undefined') initGymRelease();
