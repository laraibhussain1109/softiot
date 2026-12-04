(() => {
  const root = document.documentElement;
  const panel = document.querySelector('#display-preferences');
  const toggle = document.querySelector('.preferences-toggle');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  function read(key) {
    try { return localStorage.getItem('softiot-' + key); }
    catch { return null; }
  }
  function write(key, value) {
    try { localStorage.setItem('softiot-' + key, value); }
    catch { /* Preferences continue to work for the current page. */ }
  }

  const themeBox = panel.querySelector('[name="dark-theme"]');
  const textBox = panel.querySelector('[name="large-text"]');
  const motionBox = panel.querySelector('[name="reduce-motion"]');
  themeBox.checked = read('theme') === 'dark';
  textBox.checked = read('text') === 'large';
  motionBox.checked = read('motion') === 'reduce';
  root.dataset.theme = themeBox.checked ? 'dark' : 'light';
  root.dataset.text = textBox.checked ? 'large' : 'normal';

  function applyMotion() {
    const reduce = motion.matches || motionBox.checked;
    root.dataset.motion = reduce ? 'reduce' : 'full';
    root.classList.toggle('motion-enabled', !reduce);
    motionBox.disabled = motion.matches;
    motionBox.checked = motion.matches || read('motion') === 'reduce' || (!motionBox.disabled && motionBox.checked);
    document.dispatchEvent(new CustomEvent('softiot:motion', { detail: { reduce } }));
  }
  motion.addEventListener('change', () => {
    motionBox.checked = read('motion') === 'reduce';
    applyMotion();
  });
  themeBox.addEventListener('change', () => {
    root.dataset.theme = themeBox.checked ? 'dark' : 'light';
    write('theme', root.dataset.theme);
  });
  textBox.addEventListener('change', () => {
    root.dataset.text = textBox.checked ? 'large' : 'normal';
    write('text', root.dataset.text);
  });
  motionBox.addEventListener('change', () => {
    write('motion', motionBox.checked ? 'reduce' : 'full');
    applyMotion();
  });

  function setPanel(open, restoreFocus = false) {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (restoreFocus) toggle.focus();
  }
  toggle.hidden = false;
  toggle.addEventListener('click', () => setPanel(panel.hidden));
  document.addEventListener('click', event => {
    if (!event.target.closest('.preferences')) setPanel(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) setPanel(false, true);
  });
  applyMotion();
})();
