// Duplicate the list once for a seamless ribbon loop.
(() => {
  const ribbon = document.querySelector('.hero-skills');
  if (!ribbon) return;
  const list = ribbon.querySelector('.hero-skills-list');
  const copy = list.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  list.parentElement.appendChild(copy);
  ribbon.classList.add('is-ready');
})();
