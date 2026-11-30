export function initTheme() {
  const root = document.documentElement;
  const toggle = document.getElementById('theme-toggle');
  const choice = document.getElementById('theme-preference');
  const device = matchMedia('(prefers-color-scheme: dark)');

  function apply(preference, persist = false) {
    if (!['system', 'light', 'dark'].includes(preference)) return;
    const theme = preference === 'system' ? (device.matches ? 'dark' : 'light') : preference;
    root.dataset.themePreference = preference;
    root.dataset.theme = theme;
    toggle.hidden = false;
    toggle.setAttribute('aria-pressed', String(theme === 'dark'));
    toggle.title = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
    choice.value = preference;
    document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#2A2B2F' : '#ECEDF0';
    if (!persist) return;
    try {
      localStorage.setItem('scott-site-theme', preference);
    } catch { /* The selection still works for this page when storage is blocked. */ }
  }

  toggle.addEventListener('click', () => apply(root.dataset.theme === 'dark' ? 'light' : 'dark', true));
  choice.addEventListener('change', () => apply(choice.value, true));
  device.addEventListener('change', () => {
    if (root.dataset.themePreference === 'system') apply('system');
  });
  window.addEventListener('storage', event => {
    if (event.key === 'scott-site-theme') apply(event.newValue === null ? 'dark' : event.newValue);
  });
  apply(root.dataset.themePreference || 'dark');
}
