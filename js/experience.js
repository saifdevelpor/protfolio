(() => {
  const section = document.querySelector('.experience-showcase');
  if (!section) return;

  const tabs = [...section.querySelectorAll('.experience-tab')];
  const panel = section.querySelector('.experience-panel');
  const playButton = section.querySelector('.experience-play');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let active = 0;
  let timer;
  let playing = !reducedMotion.matches;
  let visible = false;
  let hovering = false;

  function selectRole(index) {
    active = index;
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
    });

    const tab = tabs[index];
    const detail = section.querySelector(`#experience-detail-${index}`).content;
    const avatar = detail.querySelector('.experience-avatar').cloneNode(true);
    avatar.setAttribute('aria-hidden', 'true');
    panel.querySelector('.experience-avatar').replaceWith(avatar);
    panel.querySelector('.experience-detail-company').textContent = tab.querySelector('.experience-company').textContent;
    panel.querySelector('.experience-pill').textContent = tab.querySelector('.experience-date').textContent;
    panel.querySelector('h3').textContent = tab.querySelector('.experience-role').textContent;
    for (const selector of ['.experience-points', '.experience-chips']) {
      panel.querySelector(selector).replaceWith(detail.querySelector(selector).cloneNode(true));
    }
    panel.setAttribute('aria-labelledby', tab.id);
  }

  function schedule() {
    window.clearTimeout(timer);
    if (playing && visible && !hovering && !document.hidden && !section.contains(document.activeElement)) {
      timer = window.setTimeout(() => {
        selectRole((active + 1) % tabs.length);
        schedule();
      }, 6000);
    }
  }

  function updatePlayback() {
    playButton.textContent = playing ? 'Pause autoplay' : 'Play automatically';
    schedule();
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => { selectRole(index); schedule(); });
    tab.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') selectRole(index);
    });
    tab.addEventListener('keydown', event => {
      const next = { ArrowDown: (index + 1) % tabs.length, ArrowUp: (index + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      selectRole(next);
      tabs[next].focus();
    });
  });

  section.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') { hovering = true; schedule(); }
  });
  section.addEventListener('pointerleave', () => { hovering = false; schedule(); });
  section.addEventListener('focusin', schedule);
  section.addEventListener('focusout', () => window.setTimeout(schedule, 0));
  document.addEventListener('visibilitychange', schedule);
  playButton.addEventListener('click', () => { playing = !playing; updatePlayback(); });
  reducedMotion.addEventListener('change', event => {
    if (event.matches) { playing = false; updatePlayback(); }
  });

  playButton.hidden = false;
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      schedule();
    }, { threshold: 0.15 });
    observer.observe(section);
  } else {
    visible = true;
  }
  updatePlayback();
})();
