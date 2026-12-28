// Keep the browser theme and favicon in sync with css/theme.css.
(() => {
  const color = getComputedStyle(document.documentElement).getPropertyValue('--brand-color').trim();
  if (!color) return;
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) themeMeta.content = color;
  const icon = document.querySelector('link[rel="icon"]');
  if (icon && /^#[\da-f]{3,8}$/i.test(color)) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="2" y="2" width="60" height="60" rx="15" fill="${color}"/><path d="M42 18H26a8 8 0 0 0 0 16h12a8 8 0 0 1 0 16H20" fill="none" stroke="white" stroke-linecap="round" stroke-width="6"/></svg>`;
    icon.href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  }
})();
