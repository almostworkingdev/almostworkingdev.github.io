import { initGallery } from './gallery.js';
import { initMotion } from './motion.js';
import { initArcade } from './arcade.js';
import { initTheme } from './theme.js';
import { initMedia } from './media.js';
import { initHomeBanner } from './home-banner.js';

const copyButton = document.getElementById('copy-link');
const copyStatus = document.getElementById('copy-status');
const canonicalLink = document.querySelector('link[rel="canonical"]');

copyButton?.addEventListener('click', async () => {
  copyButton.disabled = true;
  copyStatus.textContent = '';

  try {
    await navigator.clipboard.writeText(canonicalLink.href);
    copyStatus.textContent = 'Site link copied.';
  } catch {
    // Keep the address usable when clipboard access is unavailable or denied.
    copyStatus.textContent = 'Copy this address: ' + canonicalLink.href;
  } finally {
    copyButton.disabled = false;
  }
});

document.getElementById('year').textContent = new Date().getFullYear();
initTheme();
initMedia();
if (document.getElementById('home-banner-scene')) initHomeBanner();
if (document.getElementById('artwork-dialog')) initGallery();
if (document.getElementById('avatar')) initMotion();
initArcade();
