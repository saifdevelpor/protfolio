(() => {
  const section = document.querySelector('.featured-projects');
  if (!section) return;

  const layout = section.querySelector('.featured-layout');
  const sticky = section.querySelector('.featured-sticky');
  const items = [...section.querySelectorAll('.featured-item')];
  const filters = section.querySelector('.featured-filters');
  let active = null;
  let pending = false;

  // Reuse the case-study information so the preview stays in sync with its detail page.
  function addProjectDetails(item) {
    const caption = item.querySelector('.project-caption');
    const link = item.querySelector('.featured-art');
    const key = new URL(link.href).searchParams.get('project');
    const study = window.caseStudies?.[key];
    if (!study) return;

    caption.querySelector('.featured-copy').textContent = study.overview;
    const solution = document.createElement('p');
    solution.className = 'featured-solution';
    solution.textContent = study.solution;
    const stack = document.createElement('span');
    stack.className = 'featured-art-tags';
    stack.setAttribute('aria-hidden', 'true');
    study.technologies.forEach(technology => {
      const tag = document.createElement('span');
      tag.textContent = technology;
      stack.append(tag);
    });
    caption.querySelector('.featured-actions').before(solution);
    link.append(stack);
  }

  // Sample the top of each local screenshot, where its brand colors usually appear.
  function applyImageColors(art) {
    const image = art.querySelector('.project-device-desktop img');
    if (!image) return;

    function sample() {
      if (!image.naturalWidth || !image.naturalHeight) return;
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 96;
        canvas.height = 60;
        const context = canvas.getContext('2d', { willReadFrequently: true });
        if (!context) return;
        const sourceHeight = Math.min(image.naturalHeight, image.naturalWidth * .625);
        context.drawImage(image, 0, 0, image.naturalWidth, sourceHeight, 0, 0, 96, 60);
        const pixels = context.getImageData(0, 0, 96, 60).data;
        const bins = Array.from({ length: 24 }, () => ({ weight: 0, x: 0, y: 0 }));
        for (let i = 0; i < pixels.length; i += 4) {
          const r = pixels[i] / 255, g = pixels[i + 1] / 255, b = pixels[i + 2] / 255;
          const max = Math.max(r, g, b), min = Math.min(r, g, b), delta = max - min;
          if (delta < .12 || max < .16 || min > .9) continue;
          const hue = ((max === r ? (g - b) / delta : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4) * 60 + 360) % 360;
          const weight = delta * delta * Math.sqrt(max);
          const bin = bins[Math.floor(hue / 15) % bins.length];
          const angle = hue * Math.PI / 180;
          bin.weight += weight;
          bin.x += Math.cos(angle) * weight;
          bin.y += Math.sin(angle) * weight;
        }
        const winner = bins.reduce((best, bin, i) => bin.weight > bins[best].weight ? i : best, 0);
        if (!bins[winner].weight) return;
        const neighbors = [bins[(winner + 23) % 24], bins[winner], bins[(winner + 1) % 24]];
        const x = neighbors.reduce((sum, bin) => sum + bin.x, 0);
        const y = neighbors.reduce((sum, bin) => sum + bin.y, 0);
        const hue = (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
        art.style.setProperty('--image-tone-dark', `hsl(${hue.toFixed(1)} 34% 32%)`);
        art.style.setProperty('--image-tone-light', `hsl(${hue.toFixed(1)} 42% 73%)`);
        art.style.setProperty('--image-hover', `hsl(${hue.toFixed(1)} 65% 42%)`);
        // Choose the more readable label color for the hover circle.
        const chroma = (1 - Math.abs(2 * .42 - 1)) * .65;
        const secondary = chroma * (1 - Math.abs((hue / 60) % 2 - 1));
        const offset = .42 - chroma / 2;
        const rgb = [[chroma, secondary, 0], [secondary, chroma, 0], [0, chroma, secondary],
          [0, secondary, chroma], [secondary, 0, chroma], [chroma, 0, secondary]][Math.floor(hue / 60) % 6];
        const linear = rgb.map(channel => {
          const value = channel + offset;
          return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4;
        });
        const luminance = .2126 * linear[0] + .7152 * linear[1] + .0722 * linear[2];
        art.style.setProperty('--image-hover-ink', luminance > .179 ? '#000' : '#fff');
      } catch {
        // Keep the configured project color when the image cannot be sampled.
      }
    }

    if (image.complete && image.naturalWidth) sample();
    else image.addEventListener('load', sample, { once: true });
  }

  function updateFeatured() {
    pending = false;
    if (sticky.contains(document.activeElement)) return;
    const shown = items.filter(item => !item.classList.contains('hide'));
    if (!shown.length) return;
    const marker = window.innerHeight * .52;
    const nearest = shown.reduce((best, item) => {
      const distance = el => {
        const rect = el.getBoundingClientRect();
        return Math.abs(rect.top + rect.height / 2 - marker);
      };
      return distance(item) < distance(best) ? item : best;
    });
    if (nearest === active) return;
    active = nearest;
    const caption = nearest.querySelector('.project-caption').cloneNode(true);
    sticky.replaceChildren(caption);
  }

  function schedule() {
    if (!pending) {
      pending = true;
      window.requestAnimationFrame(updateFeatured);
    }
  }

  items.forEach((item, index) => {
    const art = item.querySelector('.featured-art');
    const label = document.createElement('span');
    label.className = 'featured-art-label';
    label.setAttribute('aria-hidden', 'true');
    const category = item.querySelector('.featured-category').textContent;
    label.textContent = `${String(index + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')} · ${category}`;
    const open = document.createElement('span');
    open.className = 'featured-art-open';
    open.setAttribute('aria-hidden', 'true');
    open.textContent = 'Case study ↗';
    art.append(label, open);
    addProjectDetails(item);
    applyImageColors(art);
  });

  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove('reveal-pending');
        revealObserver.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -5% 0px', threshold: .08 });

    items.forEach(item => {
      if (item.getBoundingClientRect().top < window.innerHeight * .95) return;
      item.classList.add('reveal-pending');
      revealObserver.observe(item);
    });
  }

  filters.addEventListener('click', event => {
    if (!event.target.closest('[data-filter]')) return;
    active = null;
    filters.open = false;
    schedule();
  });
  sticky.addEventListener('focusout', schedule);
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  sticky.removeAttribute('aria-hidden');
  layout.classList.add('is-enhanced');
  updateFeatured();
})();
