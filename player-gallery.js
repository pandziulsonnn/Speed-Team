function setupCarousel(gallery, track, status) {
  const controls = gallery.querySelector('.gallery-controls');
  const pause = gallery.querySelector('[data-pause]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const hover = matchMedia('(hover: hover)');
  let paused = false;
  let visible = false;
  let lastScroll = performance.now();

  function update() {
    const count = track.children.length;
    track.hidden = count === 0;
    controls.hidden = count < 2;
    status.hidden = count > 0;
  }

  function move(direction) {
    const count = track.children.length;
    if (count < 2 || !track.clientWidth) return;
    const current = Math.round(track.scrollLeft / track.clientWidth);
    const next = (current + direction + count) % count;
    track.scrollTo({
      left: next * track.clientWidth,
      behavior: motion.matches || Math.abs(next - current) > 1 ? 'instant' : 'smooth',
    });
    lastScroll = performance.now();
  }

  controls.querySelector('[data-previous]').addEventListener('click', () => move(-1));
  controls.querySelector('[data-next]').addEventListener('click', () => move(1));
  pause.addEventListener('click', () => {
    paused = !paused;
    pause.textContent = paused ? 'Wznów' : 'Pauza';
    lastScroll = performance.now();
  });
  track.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  });
  track.addEventListener('scroll', () => { lastScroll = performance.now(); }, { passive: true });
  gallery.addEventListener('pointerleave', () => { lastScroll = performance.now(); });

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    lastScroll = performance.now();
  }).observe(track);

  update();
  setInterval(() => {
    if (!visible || paused || motion.matches || document.hidden) return;
    if ((hover.matches && gallery.matches(':hover')) || gallery.querySelector(':focus-visible')) return;
    if (performance.now() - lastScroll >= 5000) move(1);
  }, 250);
  return update;
}

(() => {
  const gallery = document.getElementById('player-gallery');
  const track = document.getElementById('player-photos');
  const update = setupCarousel(gallery, track, gallery.querySelector('.gallery-status'));
  const photos = window.playerPhotoPaths ?? [];
  photos.forEach((source, index) => {
    const slide = document.createElement('li');
    const image = document.createElement('img');
    image.alt = `Zdjęcie gracza ${index + 1}`;
    image.loading = 'lazy';
    image.addEventListener('error', () => {
      slide.remove();
      update();
    });
    image.src = source;
    slide.append(image);
    track.append(slide);
  });
  update();
})();
