(() => {
  const header = document.querySelector('.site-header');
  const menu = document.querySelector('.site-nav');
  const toggle = document.querySelector('.nav-toggle');
  const media = matchMedia('(max-width: 760px)');
  document.body.classList.add('nav-enhanced');

  function closeMenu(restoreFocus = false) {
    menu.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation');
    if (restoreFocus) toggle.focus();
  }
  toggle.addEventListener('click', () => {
    if (toggle.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      return;
    }
    menu.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close navigation');
    menu.querySelector('a').focus();
  });
  menu.addEventListener('click', event => {
    if (event.target.closest('a')) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') closeMenu(true);
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target) && !toggle.contains(event.target)) closeMenu();
  });
  media.addEventListener('change', () => closeMenu());

  let pending = false;
  function updateScroll() {
    pending = false;
    const available = document.documentElement.scrollHeight - innerHeight;
    const progress = available > 0 ? Math.min(1, Math.max(0, scrollY / available)) : 0;
    header.style.setProperty('--scroll-progress', progress);
    header.classList.toggle('is-scrolled', scrollY > 12);
  }
  function requestUpdate() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(updateScroll);
    }
  }
  addEventListener('scroll', requestUpdate, {passive:true});
  addEventListener('resize', requestUpdate);
  updateScroll();
})();
