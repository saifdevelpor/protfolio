(() => {
  const track = document.querySelector('#services .service-track');
  if (!track) return;

  const heading = track.querySelector('.services-heading');
  const grid = track.querySelector('.service-grid');
  const cards = [...grid.querySelectorAll('.service-card')];
  const contact = grid.querySelector('.service-contact');
  if (!heading || !cards.length || !contact) return;

  const current = document.createElement('div');
  current.className = 'service-current';
  current.innerHTML = '<div class="service-current-number"></div><h3></h3><p></p><div class="service-progress" aria-hidden="true"></div><div class="service-controls"><button type="button" aria-label="Previous service">←</button><button type="button" aria-label="Next service">→</button></div>';
  const contactLink = contact.cloneNode(true);
  contactLink.className = 'service-showcase-contact text-link';
  contactLink.textContent = "Let's discuss your next solution ↗";
  heading.append(current, contactLink);

  const mobile = window.matchMedia('(max-width: 991.98px)');
  const supported = window.matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 600px), (prefers-reduced-motion: no-preference) and (max-width: 991.98px)');
  let active = -1;
  let enabled = false;
  let frame = 0;
  let lastStep = -Infinity;
  let wheelDistance = 0;
  const stage = track.querySelector('.service-stage');
  const [previous, next] = current.querySelectorAll('button');
  let topInset = 90;
  function measureInset() {
    topInset = parseFloat(getComputedStyle(track).getPropertyValue('--service-top')) || 90;
  }

  function select(index) {
    if (index === active) return;
    active = index;
    const card = cards[index];
    current.querySelector('.service-current-number').textContent =
      `${String(index + 1).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}`;
    current.querySelector('h3').textContent = card.querySelector('h3').textContent;
    current.querySelector('p').textContent = card.querySelector('p').textContent;
    previous.disabled = index === 0;
    next.disabled = index === cards.length - 1;
    if (mobile.matches) current.style.setProperty('--progress', index / Math.max(1, cards.length - 1));
    cards.forEach((item, i) => {
      const offset = i - index;
      const distance = Math.abs(offset);
      item.classList.toggle('is-active', offset === 0);
      item.style.setProperty('--offset', Math.max(-2, Math.min(2, offset)));
      item.style.setProperty('--scale', distance === 0 ? 1 : distance === 1 ? .86 : .72);
      item.style.setProperty('--opacity', distance > 2 ? 0 : distance === 2 ? .5 : 1);
      item.style.setProperty('--layer', cards.length - distance);
    });
  }

  function update() {
    frame = 0;
    if (!enabled || mobile.matches) return;
    const bounds = track.getBoundingClientRect();
    const distance = Math.max(1, bounds.height - stage.offsetHeight);
    const progress = Math.max(0, Math.min(1, (topInset - bounds.top) / distance));
    current.style.setProperty('--progress', progress);
    select(Math.round(progress * (cards.length - 1)));
  }

  function schedule() {
    if (enabled && !mobile.matches && !frame) frame = requestAnimationFrame(update);
  }

  function goTo(index, instant = false) {
    if (mobile.matches) {
      select(index);
      return;
    }
    const bounds = track.getBoundingClientRect();
    const distance = Math.max(1, bounds.height - stage.offsetHeight);
    const start = window.scrollY + bounds.top - topInset;
    const progress = index / Math.max(1, cards.length - 1);
    window.scrollTo({ top: start + distance * progress, behavior: instant ? 'instant' : 'smooth' });
    if (instant) {
      current.style.setProperty('--progress', progress);
      select(index);
    }
  }

  // Advance at a steady pace while the desktop stage is pinned. Continuous
  // wheel events keep advancing without needing a new gesture or pointer move.
  function onWheel(event) {
    if (!enabled || mobile.matches || !event.cancelable || event.ctrlKey ||
        event.metaKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
    if (!delta) return;
    const bounds = track.getBoundingClientRect();
    const stageHeight = stage.offsetHeight;
    const pinned = bounds.top <= topInset + 2 && bounds.bottom >= topInset + stageHeight - 2;
    const entering = delta > 0
      ? bounds.top > topInset && bounds.top - delta <= topInset && bounds.top < innerHeight
      : bounds.bottom < topInset + stageHeight && bounds.bottom - delta >= topInset + stageHeight &&
        bounds.bottom > topInset;
    if (!pinned && !entering) return;

    const now = performance.now();
    const direction = Math.sign(delta);
    if (entering && !pinned) {
      event.preventDefault();
      goTo(direction > 0 ? 0 : cards.length - 1, true);
      lastStep = now;
      wheelDistance = 0;
      return;
    }
    const target = active + direction;
    if (target < 0 || target >= cards.length) {
      if (now - lastStep < 420) event.preventDefault();
      return;
    }
    event.preventDefault();
    if (now - lastStep < 420) return;
    wheelDistance += delta;
    if (Math.abs(wheelDistance) < 12) return;
    wheelDistance = 0;
    lastStep = now;
    goTo(target, true);
  }

  function configure() {
    measureInset();
    enabled = supported.matches;
    track.classList.toggle('is-showcase', enabled);
    track.style.setProperty('--scroll-steps', cards.length - 1);
    if (enabled) {
      grid.setAttribute('aria-hidden', 'true');
      select(0);
      schedule();
    } else {
      grid.removeAttribute('aria-hidden');
      active = -1;
    }
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('wheel', onWheel, { passive: false });
  let touchStart = null;
  grid.addEventListener('touchstart', event => {
    if (mobile.matches && event.touches.length === 1) {
      touchStart = [event.touches[0].clientX, event.touches[0].clientY];
    }
  }, { passive: true });
  grid.addEventListener('touchend', event => {
    if (!touchStart || !mobile.matches || !event.changedTouches.length) return;
    const dx = event.changedTouches[0].clientX - touchStart[0];
    const dy = event.changedTouches[0].clientY - touchStart[1];
    touchStart = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      goTo(Math.max(0, Math.min(cards.length - 1, active - Math.sign(dx))));
    }
  }, { passive: true });
  grid.addEventListener('touchcancel', () => { touchStart = null; }, { passive: true });
  previous.addEventListener('click', () => { if (active > 0) goTo(active - 1); });
  next.addEventListener('click', () => { if (active < cards.length - 1) goTo(active + 1); });
  window.addEventListener('resize', () => {
    measureInset();
    if (mobile.matches && active >= 0) {
      current.style.setProperty('--progress', active / Math.max(1, cards.length - 1));
    }
    schedule();
  }, { passive: true });
  new MutationObserver(() => { measureInset(); schedule(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  supported.addEventListener('change', configure);
  configure();
})();
