// Apply the selected palette and keep browser chrome in sync.
(() => {
  const root = document.documentElement;
  const toggle = document.getElementById('themeToggle');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const icon = document.querySelector('link[rel="icon"]');

  function applyTheme(theme) {
    root.dataset.theme = theme === 'dark' ? 'dark' : 'light';
    root.dataset.bsTheme = root.dataset.theme;
    if (toggle) {
      const label = root.dataset.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
      toggle.setAttribute('aria-label', label);
      toggle.title = label;
    }
    if (themeMeta) themeMeta.content = root.dataset.theme === 'dark' ? '#0B1120' : '#f7f8fa';

    const color = getComputedStyle(root).getPropertyValue('--brand-color').trim();
    if (icon && /^#[\da-f]{3,8}$/i.test(color)) {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="2" y="2" width="60" height="60" rx="15" fill="${color}"/><path d="M42 18H26a8 8 0 0 0 0 16h12a8 8 0 0 1 0 16H20" fill="none" stroke="white" stroke-linecap="round" stroke-width="6"/></svg>`;
      icon.href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
    }
  }

  applyTheme(root.dataset.theme);
  toggle?.addEventListener('click', () => {
    applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    try { localStorage.setItem('portfolio-theme', root.dataset.theme); } catch {}
  });
  window.addEventListener('storage', (event) => {
    if (event.key === 'portfolio-theme') applyTheme(event.newValue === 'light' ? 'light' : 'dark');
  });
})();
