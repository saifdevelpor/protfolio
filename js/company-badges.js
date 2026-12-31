(() => {
  const showcase = document.querySelector('.company-showcase');
  const dialog = document.querySelector('#companyDialog');
  if (!showcase || !dialog) return;

  const badges = [...showcase.querySelectorAll('.company-badge')];
  const tabs = [...document.querySelectorAll('.experience-tab')];
  const preview = showcase.querySelector('.company-preview');
  if (!badges.length || !preview) return;
  let selected = -1;

  function selectBadge(position) {
    if (selected === position) return;
    const index = Number(badges[position].dataset.experience);
    const tab = tabs[index];
    const detail = document.querySelector('#experience-detail-' + index);
    if (!tab || !detail) return;
    selected = position;
    badges.forEach((badge, i) => {
      badge.classList.toggle('is-selected', i === position);
      badge.setAttribute('aria-pressed', String(i === position));
    });
    preview.querySelector('.company-preview-name').textContent = tab.querySelector('.experience-company').textContent;
    preview.querySelector('.company-preview-role').textContent = tab.querySelector('.experience-role').textContent;
    preview.querySelector('.company-preview-date').textContent = tab.querySelector('.experience-date').textContent;
    const points = preview.querySelector('.company-preview-points');
    points.replaceChildren(...[...detail.content.querySelectorAll('.experience-points li')].map(item => item.cloneNode(true)));
    const chips = preview.querySelector('.company-preview-chips');
    chips.replaceChildren(...[...detail.content.querySelectorAll('.experience-chip')].map(item => item.cloneNode(true)));
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      preview.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
      for (const part of preview.children) {
        part.animate(
          [{ opacity: .4, transform: 'translateY(6px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 320, easing: 'ease-out' }
        );
      }
    }
  }

  function openDetails() {
    if (selected < 0) return;
    const index = Number(badges[selected].dataset.experience);
    const tab = tabs[index];
    const detail = document.querySelector('#experience-detail-' + index);
    dialog.style.setProperty('--dialog-tone', badges[selected].style.getPropertyValue('--badge-tone'));
    const logo = dialog.querySelector('.company-dialog-logo');
    logo.replaceChildren(badges[selected].querySelector('.company-logo').cloneNode(true));
    dialog.querySelector('h2').textContent = tab.querySelector('.experience-company').textContent;
    dialog.querySelector('.company-dialog-role').textContent = tab.querySelector('.experience-role').textContent;
    dialog.querySelector('.company-dialog-date').textContent = tab.querySelector('.experience-date').textContent;
    const points = dialog.querySelector('.company-dialog-points');
    points.replaceChildren(...[...detail.content.querySelectorAll('.experience-points li')].map(item => item.cloneNode(true)));
    dialog.querySelector('.company-dialog-chips').replaceChildren(
      ...[...detail.content.querySelectorAll('.experience-chip')].map(item => item.cloneNode(true))
    );
    if (index === 1) {
      const earlier = document.createElement('li');
      earlier.textContent = 'Earlier role: ' + tabs[3].querySelector('.experience-role').textContent +
        ' · ' + tabs[3].querySelector('.experience-date').textContent;
      points.append(earlier);
    }
    dialog.showModal();
  }

  badges.forEach((badge, position) => {
    let bounds;
    let frame;
    badge.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse') return;
      selectBadge(position);
      bounds = badge.getBoundingClientRect();
    });
    badge.addEventListener('focus', () => selectBadge(position));
    badge.addEventListener('pointermove', event => {
      if (!bounds || event.pointerType !== 'mouse') return;
      const x = (event.clientX - bounds.left) / bounds.width - .5;
      const y = (event.clientY - bounds.top) / bounds.height - .5;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        badge.style.setProperty('--tilt-x', (-y * 12) + 'deg');
        badge.style.setProperty('--tilt-y', (x * 14) + 'deg');
      });
    });
    badge.addEventListener('pointerleave', () => {
      bounds = null;
      cancelAnimationFrame(frame);
      badge.style.removeProperty('--tilt-x');
      badge.style.removeProperty('--tilt-y');
    });
    badge.addEventListener('click', () => {
      selectBadge(position);
      openDetails();
    });
  });
  preview.querySelector('.company-preview-open').addEventListener('click', openDetails);
  dialog.querySelector('.company-dialog-close').addEventListener('click', () => dialog.close());
  dialog.querySelector('.company-dialog-link').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });

  selectBadge(0);
  showcase.closest('.experience-showcase').classList.add('has-company-showcase');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        showcase.classList.add('is-entered');
        observer.disconnect();
      }
    }, { threshold: .12 });
    observer.observe(showcase.querySelector('.company-rail'));
  }
})();
