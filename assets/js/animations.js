(() => {
  const root = document.documentElement;
  const hero = document.querySelector('.hero');
  const canvas = document.querySelector('.neural-canvas');
  const context = canvas?.getContext('2d');
  const pointer = matchMedia('(hover: hover) and (pointer: fine)');
  const gsap = window.gsap;
  const scrollTrigger = window.ScrollTrigger;
  let animationContext;
  let frame = 0;
  let lastDraw = 0;
  let heroVisible = false;

  const points = [
    [.04,.27],[.07,.62],[.15,.42],[.17,.77],[.24,.22],[.27,.66],[.34,.48],[.39,.8],
    [.49,.57],[.58,.38],[.64,.75],[.68,.22],[.73,.49],[.79,.7],[.83,.28],[.9,.58],[.96,.2],[.97,.77]
  ];
  const links = [[0,1],[0,2],[1,2],[1,3],[2,4],[2,5],[3,5],[4,6],[5,6],[5,7],
    [6,8],[7,8],[8,9],[8,10],[9,11],[9,12],[10,12],[10,13],[11,14],[12,14],
    [12,15],[13,15],[13,17],[14,16],[15,16],[15,17]];
  const reduceMotion = () => root.dataset.motion === 'reduce';

  function resizeCanvas() {
    if (!canvas || !context) return;
    const ratio = Math.min(devicePixelRatio, 1.5);
    const { width, height } = canvas.getBoundingClientRect();
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
  }
  function render(time) {
    frame = 0;
    if (!heroVisible || document.hidden || reduceMotion()) return;
    if (time - lastDraw >= 32) {
      lastDraw = time;
      const w = canvas.width;
      const h = canvas.height;
      context.clearRect(0, 0, w, h);
      const plotted = points.map(([x,y], index) => [x*w+Math.sin(time*.00045+index)*6, y*h+Math.cos(time*.0006+index)*9]);
      const stroke = context.createLinearGradient(0, 0, w, 0);
      stroke.addColorStop(0, '#4db39f24');
      stroke.addColorStop(.48, '#3b75af29');
      stroke.addColorStop(1, '#7f73b64a');
      context.strokeStyle = stroke;
      context.beginPath();
      for (const [first, second] of links) {
        context.moveTo(...plotted[first]);
        context.lineTo(...plotted[second]);
      }
      context.stroke();
      for (const [index, [x,y]] of plotted.entries()) {
        context.beginPath();
        context.arc(x, y, 1.25, 0, Math.PI * 2);
        context.fillStyle = index % 3 === 0 ? '#60dec27a' : '#9b9ced6e';
        context.fill();
      }
    }
    frame = requestAnimationFrame(render);
  }
  function updateCanvas() {
    const run = context && heroVisible && !document.hidden && !reduceMotion();
    if (run && !frame) frame = requestAnimationFrame(render);
    if (!run && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    if (canvas) canvas.hidden = reduceMotion();
  }

  function resetPointer() {
    hero?.querySelector('.hero-drawing')?.style.removeProperty('--parallax-x');
    hero?.querySelector('.hero-drawing')?.style.removeProperty('--parallax-y');
    hero?.querySelectorAll('.hero-actions .button').forEach(button => {
      button.style.removeProperty('--magnet-x');
      button.style.removeProperty('--magnet-y');
    });
  }
  function updateMotion(event) {
    animationContext?.revert();
    resetPointer();
    updateCanvas();
    if (reduceMotion() || !gsap || !scrollTrigger) return;
    gsap.registerPlugin(scrollTrigger);
    animationContext = gsap.context(() => {
      if (!event && hero) {
        gsap.from('[data-hero-reveal]', { y:12, duration:.65, stagger:.065, ease:'power2.out' });
      }
      gsap.utils.toArray('[data-reveal]').forEach(node => {
        if (node.getBoundingClientRect().top < innerHeight + 32) return;
        gsap.from(node, {
          y:22, duration:.56, ease:'power2.out',
          scrollTrigger:{ trigger:node, start:'top 94%', once:true }
        });
      });
    });
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        entry.target.classList.toggle('motion-active', entry.isIntersecting);
        if (entry.target === hero) {
          heroVisible = entry.isIntersecting;
          updateCanvas();
        }
      }
    });
    document.querySelectorAll('.hero, .site-footer').forEach(node => observer.observe(node));
  }
  if (canvas && context) {
    const canvasObserver = new ResizeObserver(resizeCanvas);
    canvasObserver.observe(hero);
    document.addEventListener('visibilitychange', updateCanvas);
  }
  hero?.addEventListener('pointermove', event => {
    if (reduceMotion() || !pointer.matches || event.pointerType !== 'mouse') return;
    const graphic = hero.querySelector('.hero-drawing');
    graphic.style.setProperty('--parallax-x', ((event.clientX / innerWidth - .5)*15) + 'px');
    graphic.style.setProperty('--parallax-y', ((event.clientY / innerHeight - .5)*11) + 'px');
    const button = event.target.closest('.hero-actions .button');
    if (!button) return;
    const box = button.getBoundingClientRect();
    button.style.setProperty('--magnet-x', ((event.clientX - box.x - box.width / 2) * .075) + 'px');
    button.style.setProperty('--magnet-y', ((event.clientY - box.y - box.height / 2) * .12) + 'px');
  }, {passive:true});
  hero?.addEventListener('pointerleave', resetPointer);
  hero?.querySelectorAll('.hero-actions .button').forEach(button => button.addEventListener('pointerleave', resetPointer));
  document.addEventListener('softiot:motion', updateMotion);
  updateMotion();
})();
