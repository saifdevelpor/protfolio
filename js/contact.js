(() => {
  const status = document.getElementById('copyStatus');
  document.querySelectorAll('[data-copy]').forEach(button => {
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
        status.textContent = 'Copied to clipboard.';
      } catch {
        status.textContent = `Copy this contact detail manually: ${button.dataset.copy}`;
      }
    });
  });

  const form = document.getElementById('contact-form');
  if (!form) return;
  const interests = [...form.querySelectorAll('input[name="interest"]')];
  const interestCount = document.getElementById('interestCount');
  function updateInterestCount() {
    const selected = interests.filter(input => input.checked).length;
    interestCount.textContent = `${selected} selected`;
  }
  interests.forEach(input => input.addEventListener('change', updateInterestCount));
  updateInterestCount();
  const message = form.elements.message;
  const count = document.getElementById('messageCount');
  const submit = form.querySelector('button[type="submit"]');
  message.addEventListener('input', () => { count.textContent = `${message.value.length} / 1000`; });
  submit.disabled = false;

  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const value = key => String(data.get(key) || '').trim();
    const lines = [
      'Portfolio project inquiry',
      `Name: ${value('firstName')} ${value('lastName')}`,
      `Email: ${value('email')}`,
      value('phone') && `Phone: ${value('phone')}`,
      value('business') && `Business: ${value('business')}`,
      value('website') && `Website: ${value('website')}`,
      `Interested in: ${data.getAll('interest').join(', ') || 'Not specified'}`,
      `Message: ${value('message')}`
    ].filter(Boolean);
    const url = `https://wa.me/923272000339?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    let fallback = form.querySelector('.contact-whatsapp-link');
    if (!fallback) {
      fallback = document.createElement('a');
      fallback.className = 'contact-whatsapp-link';
      fallback.target = '_blank';
      fallback.rel = 'noopener noreferrer';
      fallback.textContent = 'Open WhatsApp again';
      submit.after(fallback);
    }
    fallback.href = url;
  });
})();
