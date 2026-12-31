// Draw the footer mark once when it enters the viewport.
(() => {
  const mark = document.querySelector('.portfolio-monogram');
  if (!mark || !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  mark.classList.add('is-armed');
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    mark.classList.add('is-drawn');
    observer.disconnect();
  }, { threshold: 0.3 });
  observer.observe(mark);
})();
