(() => {
  const carousel = document.querySelector('[data-carousel]');
  if (!carousel) return;

  const slides = [...carousel.querySelectorAll('[data-carousel-slide]')];
  if (slides.length < 2) return;

  const controls = carousel.querySelector('[data-carousel-controls]');
  const rotation = carousel.querySelector('[data-carousel-rotation]');
  const count = carousel.querySelector('[data-carousel-count]');
  const status = carousel.querySelector('[data-carousel-status]');
  let current = 0;
  let timer = 0;
  let visible = false;
  let hovered = false;
  let reducedMotion = document.documentElement.dataset.motion === 'reduce';
  let playing = !reducedMotion;

  function showSlide(index, announce = false) {
    slides[current].hidden = true;
    current = (index + slides.length) % slides.length;
    slides[current].hidden = false;
    count.textContent = `${String(current + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    if (announce) {
      const caption = slides[current].querySelector('figcaption').textContent;
      status.textContent = `Photo ${current + 1} of ${slides.length}. ${caption}`;
    }
  }

  function schedule() {
    window.clearTimeout(timer);
    if (!playing || reducedMotion || !visible || hovered || document.hidden) return;
    timer = window.setTimeout(() => {
      showSlide(current + 1);
      schedule();
    }, 7000);
  }

  function setPlaying(value) {
    playing = value;
    rotation.classList.toggle('is-paused', !playing);
    rotation.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow');
    schedule();
  }

  function moveBy(offset) {
    setPlaying(false);
    showSlide(current + offset, true);
  }

  rotation.addEventListener('click', () => setPlaying(!playing));
  carousel.querySelector('[data-carousel-prev]').addEventListener('click', () => moveBy(-1));
  carousel.querySelector('[data-carousel-next]').addEventListener('click', () => moveBy(1));
  carousel.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    moveBy(event.key === 'ArrowLeft' ? -1 : 1);
  });

  carousel.addEventListener('focusin', event => {
    if (event.target.matches(':focus-visible') && !carousel.contains(event.relatedTarget)) setPlaying(false);
  });
  carousel.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    hovered = true;
    schedule();
  });
  carousel.addEventListener('pointerleave', () => {
    hovered = false;
    schedule();
  });
  document.addEventListener('visibilitychange', schedule);
  document.addEventListener('softiot:motion', event => {
    reducedMotion = event.detail.reduce;
    rotation.hidden = reducedMotion;
    if (reducedMotion) setPlaying(false);
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    }, { threshold: .35 });
    observer.observe(carousel);
  } else {
    visible = true;
  }

  rotation.hidden = reducedMotion;
  controls.hidden = false;
  showSlide(0);
  setPlaying(playing);
})();
