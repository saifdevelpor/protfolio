// Drag the badge by its face and let the lanyard spring back on release.
(() => {
  const badge = document.querySelector('.profile-badge');
  if (!badge) return;
  const visual = badge.closest('.hero-visual');
  const hero = badge.closest('.hero');
  const strap = visual.querySelector('.badge-lanyard');
  const footer = document.querySelector('.portfolio-footer');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  let x = 0, y = 0, vx = 0, vy = 0, angle = 2;
  let targetX = 0, targetY = 0, drag = null, frame = 0, lastTime = 0;
  let suppressClick = false;
  let detached = false;

  function detachBadge() {
    if (detached || !footer) return;
    detached = true;
    suppressClick = true;
    const rect = badge.getBoundingClientRect();
    const startX = rect.left + window.scrollX;
    const startY = rect.top + window.scrollY;
    const landingY = Math.max(startY, footer.getBoundingClientRect().top + window.scrollY - rect.height - 18);
    const landingX = window.scrollX + Math.max(8, (window.innerWidth - rect.width) / 2);
    const falling = document.createElement('div');
    falling.className = 'falling-profile-badge';
    falling.setAttribute('aria-hidden', 'true');
    falling.inert = true;
    const copy = badge.cloneNode(true);
    copy.removeAttribute('style');
    copy.classList.remove('is-dragging');
    falling.style.width = rect.width + 'px';
    falling.append(copy);
    document.body.append(falling);
    visual.classList.remove('is-interacting');
    visual.classList.add('is-detached');
    badge.inert = true;
    const hint = visual.querySelector('.badge-hint');
    if (hint) hint.textContent = 'Badge detached · Refresh to restore';
    strap.style.removeProperty('--strap-length');
    strap.style.removeProperty('--strap-angle');
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    drag = null;

    const place = (px, py, rotation) => {
      falling.style.transform = `translate3d(${px}px, ${py}px, 0) rotate(${rotation}deg)`;
    };
    if (reducedMotion.matches) {
      place(landingX, landingY, -5);
      window.scrollTo({ top: Math.max(0, landingY - window.innerHeight * .35), behavior: 'instant' });
      return;
    }
    const duration = Math.min(3400, Math.max(1000, Math.sqrt((landingY - startY) / 900) * 1000));
    let started;
    function fall(time) {
      if (started === undefined) started = time;
      const progress = Math.min(1, (time - started) / duration);
      const travel = progress * progress;
      const bounce = progress > .94 ? Math.sin((progress - .94) / .06 * Math.PI) * 10 : 0;
      const px = startX + (landingX - startX) * progress + Math.sin(progress * Math.PI * 2) * 18;
      const py = startY + (landingY - startY) * travel - bounce;
      const rotation = (1 - progress) * angle + progress * -5 + Math.sin(progress * Math.PI * 3) * 15;
      place(px, py, rotation);
      // Follow the falling badge so the landing remains visible.
      const follow = py - window.innerHeight * .42;
      if (follow > window.scrollY) window.scrollTo({ top: follow, behavior: 'instant' });
      if (progress < 1) requestAnimationFrame(fall);
      else {
        place(landingX, landingY, -5);
        window.scrollTo({ top: Math.max(0, landingY - window.innerHeight * .35), behavior: 'instant' });
      }
    }
    place(startX, startY, angle);
    requestAnimationFrame(fall);
  }

  function render() {
    badge.style.setProperty('--drag-x', `${x}px`);
    badge.style.setProperty('--drag-y', `${y}px`);
    badge.style.setProperty('--drag-angle', `${angle}deg`);
    const length = strap.offsetHeight;
    strap.style.setProperty('--strap-length', `${Math.hypot(x, length + y)}px`);
    strap.style.setProperty('--strap-angle', `${-Math.atan2(x, length + y) * 180 / Math.PI}deg`);
  }

  function animate(time) {
    frame = 0;
    const dt = lastTime ? Math.min((time - lastTime) / 1000, .032) : 1 / 60;
    lastTime = time;
    const stiffness = drag ? 550 : 125;
    const damping = drag ? 35 : 13;
    vx += ((targetX - x) * stiffness - vx * damping) * dt;
    vy += ((targetY - y) * stiffness - vy * damping) * dt;
    x += vx * dt;
    y += vy * dt;
    const desiredAngle = drag ? clamp(-x * .16 + vx * .015, -55, 55) : clamp(2 - x * .16 + vx * .015, -55, 55);
    angle += (desiredAngle - angle) * Math.min(1, dt * 12);
    render();
    if (drag || Math.abs(x) + Math.abs(y) + Math.abs(vx) + Math.abs(vy) + Math.abs(angle - 2) > .15) {
      frame = requestAnimationFrame(animate);
    } else {
      x = y = vx = vy = 0;
      angle = 2;
      lastTime = 0;
      render();
    }
  }

  function startAnimation() {
    if (!frame) {
      lastTime = 0;
      frame = requestAnimationFrame(animate);
    }
  }

  badge.addEventListener('pointerdown', event => {
    if (detached) return;
    const toggle = event.target.closest('.badge-toggle');
    if (!toggle || !event.isPrimary || event.button !== 0) return;
    visual.classList.add('is-interacting');
    suppressClick = false;
    const cardRect = badge.getBoundingClientRect();
    const heroRect = hero.getBoundingClientRect();
    drag = {
      id: event.pointerId, startX: event.clientX, startY: event.clientY, x, y, moved: false,
      breakDistance: window.matchMedia('(max-width: 767.98px)').matches
        ? clamp(cardRect.width * .95, 220, 280)
        : clamp(cardRect.width * 1.35, 300, 480),
      minX: heroRect.left + 12 - cardRect.left + x,
      maxX: heroRect.right - 12 - cardRect.right + x,
      minY: heroRect.top + 12 - cardRect.top + y,
      maxY: heroRect.bottom - 12 - cardRect.bottom + y
    };
    toggle.setPointerCapture(event.pointerId);
  });

  badge.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    if (Math.hypot(dx, dy) >= drag.breakDistance) {
      detachBadge();
      return;
    }
    drag.moved = true;
    badge.classList.add('is-dragging');
    targetX = clamp(drag.x + dx, drag.minX, drag.maxX);
    targetY = clamp(drag.y + dy, drag.minY, drag.maxY);
    if (reducedMotion.matches) {
      x = targetX;
      y = targetY;
      render();
    } else startAnimation();
  });

  function release(event) {
    if (!drag || event.pointerId !== drag.id) return;
    suppressClick = drag.moved;
    drag = null;
    visual.classList.remove('is-interacting');
    badge.classList.remove('is-dragging');
    targetX = targetY = 0;
    if (reducedMotion.matches) {
      x = y = vx = vy = 0;
      angle = 2;
      render();
    } else if (suppressClick) startAnimation();
  }
  badge.addEventListener('pointerup', release);
  badge.addEventListener('pointercancel', release);
  badge.addEventListener('lostpointercapture', release);
  badge.addEventListener('click', event => {
    if (suppressClick && event.detail !== 0) {
      suppressClick = false;
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);
})();
