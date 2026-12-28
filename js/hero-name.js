// Move the outlined name left on scroll down and right on scroll up.
(() => {
  const name = document.querySelector('.hero-name-outline');
  if (!name) return;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let pending = false;

  function updateName() {
    pending = false;
    if (reducedMotion.matches) {
      name.style.removeProperty('--name-shift');
      return;
    }
    const bounds = name.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1,
      (window.innerHeight - bounds.top) / (window.innerHeight + bounds.height)
    ));
    const shift = (0.5 - progress) * window.innerWidth * 0.34;
    name.style.setProperty('--name-shift', `${shift.toFixed(2)}px`);
  }

  function scheduleUpdate() {
    if (!pending) {
      pending = true;
      window.requestAnimationFrame(updateName);
    }
  }
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  reducedMotion.addEventListener('change', scheduleUpdate);
  updateName();
})();
