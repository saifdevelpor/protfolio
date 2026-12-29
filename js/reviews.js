document.querySelectorAll('.review-flip').forEach((card) => {
  const button = card.querySelector('.review-flip-button');
  const front = card.querySelector('.review-flip-front');
  const back = card.querySelector('.review-flip-back');
  let pinned = false;
  let hovering = false;
  let dismissed = false;

  function update() {
    const flipped = pinned || (hovering && !dismissed);
    card.classList.toggle('is-flipped', flipped);
    button.setAttribute('aria-pressed', String(pinned));
    front.setAttribute('aria-hidden', String(flipped));
    back.setAttribute('aria-hidden', String(!flipped));
  }

  button.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse') return;
    hovering = true;
    dismissed = false;
    update();
  });

  button.addEventListener('pointerleave', () => {
    hovering = false;
    dismissed = false;
    update();
  });

  button.addEventListener('click', () => {
    pinned = !pinned;
    dismissed = !pinned && hovering;
    update();
  });

  button.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    pinned = false;
    dismissed = true;
    update();
  });

  update();
});
