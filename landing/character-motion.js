/* Keep the SVG as the source of truth; the image remains a fallback without JS. */
(async () => {
  const image = document.querySelector('img.hero-character');
  const hero = image?.closest('.face-hero');
  if (!hero) return;

  const response = await fetch(image.currentSrc || image.src);
  if (!response.ok) return;
  const documentSvg = new DOMParser().parseFromString(await response.text(), 'image/svg+xml');
  if (documentSvg.querySelector('parsererror')) return;
  const artwork = document.importNode(documentSvg.documentElement, true);
  const parts = ['back-hair', 'crown', 'face', 'front-bangs', 'left-face-locks',
    'right-face-locks', 'eyes', 'cheeks', 'rainbow-note'].map(id => artwork.querySelector(`#${id}`));
  if (parts.some(part => !part)) return;

  // A shadow root isolates the drawing's gradient IDs and blink styles.
  const host = document.createElement('span');
  host.className = image.className;
  const shadow = host.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = `
    :host { display: block; }
    svg { display: block; width: 100%; height: 100%; overflow: visible; }
    :host([data-motion-paused]) .blinking-eye { animation-play-state: paused; }
  `;
  shadow.append(style, artwork);
  image.replaceWith(host);

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = matchMedia('(any-hover: hover) and (any-pointer: fine)');
  let inView = true;
  let paused = document.documentElement.classList.contains('motion-paused');
  let x = 0, y = 0, targetX = 0, targetY = 0, frame = 0, previous = 0;
  const clamp = value => Math.max(-1, Math.min(1, value));
  const disabled = () => reduced.matches || !pointer.matches || paused || document.hidden || !inView;

  function paint() {
    // Rotate around the neck; clothing and hands retain their original position.
    const transform = `translate(${(x * 4).toFixed(3)} ${(y * 6).toFixed(3)}) rotate(${(x * 2.2).toFixed(3)} 440 535)`;
    for (const part of parts) part.setAttribute('transform', transform);
  }

  function tick(now) {
    const dt = previous ? Math.min(now - previous, 50) : 16;
    previous = now;
    const ease = 1 - Math.exp(-dt / 110);
    x += (targetX - x) * ease;
    y += (targetY - y) * ease;
    if (Math.abs(targetX - x) + Math.abs(targetY - y) < .001) {
      x = targetX; y = targetY;
      frame = 0; previous = 0;
      paint();
      return;
    }
    paint();
    frame = requestAnimationFrame(tick);
  }

  function move(nextX, nextY) {
    targetX = nextX; targetY = nextY;
    if (!frame) frame = requestAnimationFrame(tick);
  }

  function syncMotion() {
    host.toggleAttribute('data-motion-paused', paused || document.hidden || !inView);
    if (disabled()) {
      cancelAnimationFrame(frame);
      frame = 0; previous = 0;
      x = y = targetX = targetY = 0;
      paint();
    }
  }

  hero.addEventListener('pointermove', event => {
    if (disabled() || event.pointerType === 'touch') return;
    const rect = host.getBoundingClientRect();
    move(clamp((event.clientX - rect.left - rect.width / 2) / (innerWidth * .42)),
      clamp((event.clientY - rect.top - rect.height / 2) / (innerHeight * .65)));
  }, { passive: true });
  hero.addEventListener('pointerleave', () => move(0, 0));
  window.addEventListener('blur', () => move(0, 0));
  window.addEventListener('resize', () => move(0, 0), { passive: true });
  document.addEventListener('site-motion-change', event => {
    paused = event.detail.paused;
    syncMotion();
  });
  document.addEventListener('visibilitychange', syncMotion);
  reduced.addEventListener('change', syncMotion);
  pointer.addEventListener('change', syncMotion);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncMotion();
  }).observe(hero);
  syncMotion();
})().catch(() => {
  // Keep the original animated image when enhancement cannot be loaded.
});
