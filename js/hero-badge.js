// Keep each side of the card accessible only while it is visible.
(() => {
  const badge = document.querySelector('.profile-badge');
  if (!badge) return;

  const front = badge.querySelector('.badge-front');
  const back = badge.querySelector('.badge-back');
  const hint = badge.parentElement.querySelector('.badge-hint');

  function showSide(showBack) {
    const visible = showBack ? back : front;
    const previous = showBack ? front : back;
    badge.classList.toggle('is-flipped', showBack);
    visible.inert = false;
    visible.removeAttribute('aria-hidden');
    visible.querySelector('.badge-toggle').focus({ preventScroll: true });
    previous.inert = true;
    previous.setAttribute('aria-hidden', 'true');
    hint.textContent = showBack ? 'Drag to move · Click to return' : 'Drag to move · Click to flip';
  }

  front.querySelector('.badge-toggle').addEventListener('click', () => showSide(true));
  back.querySelector('.badge-toggle').addEventListener('click', () => showSide(false));
})();
