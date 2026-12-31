(() => {
  const section = document.querySelector('.featured-projects');
  if (!section) return;

  const layout = section.querySelector('.featured-layout');
  const filters = section.querySelector('.featured-filters');
  const items = [...section.querySelectorAll('.featured-item')];
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 768px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const preview = document.createElement('div');
  preview.className = 'project-hover-preview';
  preview.setAttribute('aria-hidden', 'true');
  const image = document.createElement('img');
  image.alt = '';
  const laptop = document.createElement('div');
  laptop.className = 'project-preview-laptop';
  const screen = document.createElement('div');
  screen.className = 'project-preview-screen';
  screen.append(image);
  laptop.append(screen);
  preview.append(laptop);
  document.body.append(preview);

  let active = null;
  let frame = 0;
  let x = 0;
  let y = 0;
  let lastX = 0;
  let tilt = -4;
  let previewLeft = 12;
  let previewCenter = 0;

  function configureImageScroll() {
    if (!active || !image.naturalWidth || !image.naturalHeight) return;
    const imageToScreen = image.naturalHeight * 1.9 / image.naturalWidth;
    const scrollable = imageToScreen > 1.05;
    screen.classList.toggle('is-scrollable', scrollable);
    if (scrollable) {
      screen.style.setProperty('--image-travel', `${(-100 * (1 - 1 / imageToScreen)).toFixed(2)}%`);
      screen.style.setProperty('--image-duration', `${Math.min(30, Math.max(6, imageToScreen * 3)).toFixed(1)}s`);
    }
  }
  image.addEventListener('load', configureImageScroll);

  function positionPreview() {
    frame = 0;
    if (!active) return;
    const bounds = active.getBoundingClientRect();
    const height = preview.offsetHeight;
    previewLeft = active.querySelector('.project-caption').getBoundingClientRect().right + 16;
    previewCenter = bounds.top + bounds.height / 2;
    const top = Math.max(12, Math.min(previewCenter - height / 2, window.innerHeight - height - 12));
    preview.style.setProperty('--preview-x', `${Math.max(12, previewLeft)}px`);
    preview.style.setProperty('--preview-y', `${top}px`);
    preview.style.setProperty('--preview-tilt', `${tilt}deg`);
  }

  function move(event) {
    if (!active) return;
    tilt = Math.max(-7, Math.min(4, -4 + (event.clientX - lastX) * .22));
    x = lastX = event.clientX;
    y = event.clientY;
    if (!frame) frame = requestAnimationFrame(positionPreview);
  }

  function hide() {
    if (active) active.classList.remove('is-previewing');
    active = null;
    preview.classList.remove('is-visible');
    screen.classList.remove('is-scrollable');
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  }

  function show(item, clientX, clientY) {
    if (!canHover.matches) return;
    if (active !== item) {
      hide();
      active = item;
      const source = item.querySelector('.featured-art img');
      image.src = source.currentSrc || source.src;
      if (image.complete) configureImageScroll();
      item.classList.add('is-previewing');
    }
    x = lastX = clientX;
    y = clientY;
    tilt = -4;
    positionPreview();
    preview.classList.add('is-visible');
  }

  items.forEach(item => {
    const caption = item.querySelector('.project-caption');
    const title = caption.querySelector('.featured-title');
    const actions = caption.querySelector('.featured-actions');
    const caseLink = actions.querySelector('.featured-case');
    const live = actions.querySelector('.featured-live');
    const art = item.querySelector('.featured-art');
    const key = new URL(caseLink.href).searchParams.get('project');
    const study = window.caseStudies?.[key];
    const arrow = document.createElement('span');
    arrow.className = 'project-row-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.innerHTML = '<i class="bi bi-arrow-up-right"></i>';
    caseLink.className = 'featured-title-link';
    caseLink.replaceChildren(document.createTextNode(title.textContent.trim()), arrow);
    title.replaceChildren(caseLink);
    if (study) caption.querySelector('.featured-copy').textContent = study.summary || study.overview;

    const tools = document.createElement('div');
    tools.className = 'project-row-tools';
    if (study) {
      study.technologies.slice(0, 2).forEach(technology => {
        const tag = document.createElement('span');
        tag.className = 'project-row-tag';
        tag.textContent = technology;
        tools.append(tag);
      });
    }
    if (live) tools.append(live);
    actions.remove();
    item.append(tools);
    art.tabIndex = -1;
    art.setAttribute('aria-hidden', 'true');

    item.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') show(item, event.clientX, event.clientY);
    });
    item.addEventListener('pointermove', move);
    item.addEventListener('pointerleave', hide);
    item.addEventListener('focusin', () => {
      const rect = item.getBoundingClientRect();
      show(item, rect.right - Math.min(260, rect.width / 3), rect.top + rect.height / 2);
    });
    item.addEventListener('focusout', event => {
      if (!item.contains(event.relatedTarget)) hide();
    });
  });

  filters.addEventListener('click', event => {
    if (!event.target.closest('[data-filter]')) return;
    filters.open = false;
    hide();
  });
  window.addEventListener('scroll', () => {
    if (!active) return;
    const bounds = active.getBoundingClientRect();
    if (bounds.bottom < 0 || bounds.top > window.innerHeight) hide();
    else if (!frame) frame = requestAnimationFrame(positionPreview);
  }, { passive: true });
  window.addEventListener('resize', hide);
  canHover.addEventListener('change', hide);
  reducedMotion.addEventListener('change', hide);
  layout.classList.add('is-list');
})();
