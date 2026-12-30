(() => {
  const announcement = document.querySelector('.site-announcement');
  const close = announcement?.querySelector('.announcement-close');
  if (!close) return;

  close.addEventListener('click', () => {
    announcement.hidden = true;
    document.documentElement.classList.remove('has-announcement');
    document.querySelector('.navbar-brand')?.focus({ preventScroll: true });
  });
})();
