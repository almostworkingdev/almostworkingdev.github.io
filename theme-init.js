// Applies the saved preference before the stylesheet loads.
(() => {
  let preference = 'dark';
  try {
    const saved = localStorage.getItem('scott-site-theme');
    if (['system', 'light', 'dark'].includes(saved)) preference = saved;
  } catch { /* A blocked store must not prevent the page from loading. */ }
  const root = document.documentElement;
  root.dataset.themePreference = preference;
  root.dataset.theme = preference === 'system'
    ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    : preference;
})();
