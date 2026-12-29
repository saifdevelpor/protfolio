// Drag the badge by its face and let the lanyard spring back on release.
(() => {
  const badge = document.querySelector('.profile-badge');
  if (!badge) return;
  const visual = badge.closest('.hero-visual');
  const hero = badge.closest('.hero');
  const strap = visual.querySelector('.badge-lanyard');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  let x = 0, y = 0, vx = 0, vy = 0, angle = 2;
  let targetX = 0, targetY = 0, drag = null, frame = 0, lastTime = 0;
  let suppressClick = false;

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
    const toggle = event.target.closest('.badge-toggle');
    if (!toggle || !event.isPrimary || event.button !== 0) return;
    visual.classList.add('is-interacting');
    suppressClick = false;
    const cardRect = badge.getBoundingClientRect();
    const heroRect = hero.getBoundingClientRect();
    drag = {
      id: event.pointerId, startX: event.clientX, startY: event.clientY, x, y, moved: false,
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
