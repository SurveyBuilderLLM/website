document.querySelectorAll('.preview-track').forEach((track) => {
  const controls = track.previousElementSibling;
  const slides = Array.from(track.children);
  const status = controls.querySelector('[role="status"]');
  let index = 0;
  let settleTimer;

  function offset(slide) {
    return slide.getBoundingClientRect().left - slides[0].getBoundingClientRect().left;
  }

  function update() {
    const closest = slides.reduce((nearest, slide, i) =>
      Math.abs(offset(slide) - track.scrollLeft) < Math.abs(offset(slides[nearest]) - track.scrollLeft) ? i : nearest, 0);
    if (closest === index) return;
    index = closest;
    status.textContent = `${index + 1} of ${slides.length}`;
  }

  controls.hidden = false;
  status.textContent = `1 of ${slides.length}`;
  controls.addEventListener('click', (event) => {
    const button = event.target.closest('[data-preview-step]');
    if (!button) return;
    update();
    const next = (index + Number(button.dataset.previewStep) + slides.length) % slides.length;
    track.scrollTo({ left: offset(slides[next]), behavior: 'instant' });
    update();
  });

  if ('onscrollend' in track) track.addEventListener('scrollend', update);
  else track.addEventListener('scroll', () => {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(update, 120);
  }, { passive: true });
});
