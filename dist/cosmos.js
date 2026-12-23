(() => {
  'use strict';
  const canvas = document.getElementById('space-particles');
  const context = canvas?.getContext('2d', { alpha: true });
  const progress = document.querySelector('.space-progress');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(pointer: fine)');
  const emeraldTheme = document.body.dataset?.spaceTheme === 'emerald';
  const artNodes = [...document.querySelectorAll('.hero-visual, .mission-art')];
  let width = innerWidth, height = innerHeight, pageHeight = 1, scrollPosition = scrollY;
  let stars = [], frame = 0, layoutFrame = 0, lastPaint = 0, lastTick = 0, elapsed = 0;
  let pointerX = 0, pointerY = 0, smoothX = 0, smoothY = 0;
  let activeArt = new Set();
  const compact = () => width <= 760;

  function makeStars() {
    const count = Math.min(compact() ? 92 : 200, Math.max(70, Math.round(width * height / 6500)));
    stars = Array.from({ length: count }, (_, index) => ({
      x: Math.random(), y: Math.random(), depth: .3 + Math.random() * .9,
      radius: .45 + Math.random() * 1.05, phase: Math.random() * Math.PI * 2,
      speed: .75 + Math.random() * 2, glow: index % 9 === 0,
      tint: index % 4 === 0 ? (emeraldTheme ? '175,255,226' : '185,255,215') : (emeraldTheme ? '22,218,171' : '30,224,105')
    }));
  }
  function measure() {
    width = innerWidth;
    height = innerHeight;
    pageHeight = Math.max(1, document.documentElement.scrollHeight - height);
    if (context) {
      const ratio = Math.min(devicePixelRatio || 1, compact() ? 1.5 : 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      makeStars();
    }
    updateScroll();
  }
  function updateScroll() {
    layoutFrame = 0;
    scrollPosition = scrollY;
    if (progress) progress.style.transform = `scaleX(${Math.min(1, Math.max(0, scrollPosition / pageHeight))})`;
    if (reducedMotion.matches) return;
    for (const node of activeArt) {
      const rectangle = node.getBoundingClientRect();
      const center = rectangle.top + rectangle.height / 2;
      const travel = Math.max(-1, Math.min(1, (center - height / 2) / height));
      node.style.setProperty('--space-shift', `${(-travel * (compact() ? 13 : 27)).toFixed(2)}px`);
    }
  }
  function queueScroll() {
    if (!layoutFrame) layoutFrame = requestAnimationFrame(updateScroll);
  }
  function draw(time) {
    frame = 0;
    if (document.hidden || reducedMotion.matches || !context) return;
    const interval = compact() ? 1000 / 30 : 1000 / 40;
    if (time - lastPaint >= interval) {
      const delta = lastTick ? Math.min((time - lastTick) / 1000, .08) : 0;
      lastTick = time;
      lastPaint = time;
      elapsed += delta;
      smoothX += (pointerX - smoothX) * .035;
      smoothY += (pointerY - smoothY) * .035;
      context.clearRect(0, 0, width, height);
      const haze = context.createRadialGradient(width * .82 + smoothX * 16, height * .25, 0, width * .82, height * .25, Math.max(width, height) * .65);
      haze.addColorStop(0, emeraldTheme ? 'rgba(4,94,75,.065)' : 'rgba(7,85,39,.065)');
      haze.addColorStop(1, 'rgba(0,0,0,0)');
      context.fillStyle = haze;
      context.fillRect(0, 0, width, height);
      for (const star of stars) {
        star.x = (star.x + delta * star.speed * .28 / width) % 1;
        star.y = (star.y - delta * star.speed / height + 1) % 1;
        const x = (star.x * width + smoothX * 18 * star.depth + width) % width;
        const y = (star.y * height - scrollPosition * .025 * star.depth + smoothY * 12 * star.depth + height * 50) % height;
        const brightness = (.58 + Math.sin(elapsed * .65 + star.phase) * .24) * (.5 + star.depth * .5);
        const radius = star.radius * star.depth;
        if (star.glow) {
          const glow = context.createRadialGradient(x, y, 0, x, y, radius * 6);
          glow.addColorStop(0, `rgba(${star.tint},${brightness * .32})`);
          glow.addColorStop(1, `rgba(${star.tint},0)`);
          context.fillStyle = glow;
          context.fillRect(x - radius * 6, y - radius * 6, radius * 12, radius * 12);
        }
        context.beginPath();
        context.arc(x, y, radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(${star.tint},${brightness})`;
        context.fill();
      }
      const cometPhase = (elapsed + 5) % 19;
      if (cometPhase < 1.1) {
        const t = cometPhase / 1.1;
        const x = width * (.45 + t * .35), y = height * (.09 + t * .15);
        const opacity = Math.sin(t * Math.PI) * .25;
        const length = compact() ? 55 : 105;
        const trail = context.createLinearGradient(x - length, y - length * .35, x, y);
        trail.addColorStop(0, emeraldTheme ? 'rgba(29,221,171,0)' : 'rgba(29,221,101,0)');
        trail.addColorStop(1, emeraldTheme ? `rgba(158,255,224,${opacity})` : `rgba(158,255,193,${opacity})`);
        context.beginPath();context.moveTo(x - length, y - length * .35);context.lineTo(x, y);
        context.strokeStyle = trail;context.lineWidth = .8;context.stroke();
      }
    }
    frame = requestAnimationFrame(draw);
  }
  function resume() {
    document.body.classList.toggle('motion-paused', document.hidden || reducedMotion.matches);
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    lastTick = 0;
    if (!document.hidden && !reducedMotion.matches && context) frame = requestAnimationFrame(draw);
  }

  if ('IntersectionObserver' in window) {
    const revealSelector = [
      '.hero-heading > *', '.hero-body > p', '.hero-body > .hero-price', '.hero-body > .cta-group', '.hero-benefits',
      '.section-intro > *', '.discovery-text > p', '.questions > div', '.manifesto-inner > .eyebrow', '.manifesto-inner > h2',
      '.audience-title > *', '.audience-six > article', '.build-statement .wrap > .eyebrow', '.build-statement .wrap > h2',
      '.statement-grid > *', '.missions-heading > div > *', '.missions-heading > p', '.mission-copy > *',
      '.deliverables-heading > *', '.deliverables-list > article', '.before-after-section h2', '.before-panel', '.after-panel',
      '.execution > div:first-child > *', '.execution-path > div', '.mentor-copy > *', '.offer-copy > *', '.offer-card',
      '.guarantee > div:last-child > *', '.faq > div:first-child > *', '.faq-list details', '.final-inner > *',
      '.thank-you-main [data-reveal]', '.partners-page [data-reveal]', '.premium-page [data-reveal]'
    ].join(',');
    const targets = [...document.querySelectorAll(revealSelector)];
    const revealObserver = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    }, { threshold: .08, rootMargin: '0px 0px -18px 0px' });
    if (!reducedMotion.matches) for (const target of targets) {
      const index = [...target.parentElement.children].indexOf(target);
      target.style.setProperty('--reveal-delay', `${Math.min(index, 3) * 65}ms`);
      target.classList.add('reveal-ready');
      revealObserver.observe(target);
    }
    const artObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) activeArt.add(entry.target);
        else activeArt.delete(entry.target);
      }
      queueScroll();
    }, { rootMargin: '120px 0px' });
    artNodes.forEach((node, index) => {
      node.style.setProperty('--float-delay', `${index * -1.35}s`);
      node.style.setProperty('--float-duration', `${8 + index * .45}s`);
      artObserver.observe(node);
    });
    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches) {
        targets.forEach(node => node.classList.add('is-visible'));
        revealObserver.disconnect();
      }
    });
  }
  if (finePointer.matches) {
    window.addEventListener('pointermove', event => {
      pointerX = event.clientX / width - .5;
      pointerY = event.clientY / height - .5;
    }, { passive: true });
    artNodes.forEach(node => {
      node.addEventListener('pointermove', event => {
        if (reducedMotion.matches) return;
        const rectangle = node.getBoundingClientRect();
        node.style.setProperty('--tilt-y', `${((event.clientX - rectangle.left) / rectangle.width - .5) * 3}deg`);
        node.style.setProperty('--tilt-x', `${((event.clientY - rectangle.top) / rectangle.height - .5) * -2.5}deg`);
      }, { passive: true });
      node.addEventListener('pointerleave', () => {
        node.style.setProperty('--tilt-x', '0deg');node.style.setProperty('--tilt-y', '0deg');
      });
    });
  }
  window.addEventListener('scroll', queueScroll, { passive: true });
  window.addEventListener('resize', measure, { passive: true });
  document.addEventListener('visibilitychange', resume);
  reducedMotion.addEventListener('change', resume);
  if ('ResizeObserver' in window) new ResizeObserver(() => {
    pageHeight = Math.max(1, document.documentElement.scrollHeight - height);
  }).observe(document.body);
  if (context) document.body.classList.add('cosmos-enabled');
  measure();
  resume();
})();
