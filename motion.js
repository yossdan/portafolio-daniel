(() => {
  'use strict';
  const { gsap, ScrollTrigger } = window;
  if (!gsap || !ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
    // This line describes the program's workflow, not actual transaction data.
    const track = document.querySelector('.mds-recorrido');
    if (track) gsap.fromTo(track.querySelector('.mds-recorrido-linea span'),
      { scaleX: 0 },
      { scaleX: 1, ease: 'none', scrollTrigger: {
        id: 'mds-process', trigger: track, start: 'clamp(top 80%)',
        end: 'clamp(top 40%)', scrub: .35
      }});
    document.querySelectorAll('.proyecto .galeria').forEach((gallery) => {
      gsap.from(gallery, {
        y: 26, opacity: .65, duration: .7, ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: gallery, start: 'clamp(top 90%)', once: true }
      });
    });
    const hero = document.querySelector('.hero-visual');
    if (hero) gsap.to(hero, {
      y: -22, ease: 'none', scrollTrigger: {
        trigger: '.presentacion', start: 'top top', end: 'bottom top', scrub: .5
      }
    });
  });
  let refreshFrame;
  const refresh = () => {
    cancelAnimationFrame(refreshFrame);
    refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());
  };
  // Switching MDS tabs changes the position of the projects below it.
  const content = document.querySelector('.mds-content');
  if (content && 'ResizeObserver' in window) new ResizeObserver(refresh).observe(content);
  document.fonts?.ready.then(refresh);
  window.addEventListener('load', refresh, { once: true });
})();
