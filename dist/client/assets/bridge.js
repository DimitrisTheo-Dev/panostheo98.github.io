// Hero illustration: samples drawn from Gaussian noise travel along Brownian bridges to a ring
// around the portrait, the transport problem a Schrödinger bridge solves. It plays once, then
// rests on its final frame. Reduced motion, a hidden tab or a hero out of view draws that frame
// at once.
(() => {
  const root = document.querySelector('.bridge');
  const frame = document.querySelector('.profile-frame');
  const trails = root?.querySelector('.bridge-trails');
  const heads = root?.querySelector('.bridge-heads');
  if (!frame || !trails?.getContext || !heads) return;

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const STEPS = 72;
  const KNOTS = 9;
  const DURATION = 2600;
  let paths = [];
  let width = 0;
  let height = 0;
  let animation = 0;
  let finished = false;

  // Seeded so every visit settles on the same composition.
  function random(seed) {
    return () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function normal(next) {
    let u = 0;
    while (!u) u = next();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * next());
  }

  function easeInOut(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function build() {
    const box = root.getBoundingClientRect();
    const portrait = frame.getBoundingClientRect();
    width = box.width;
    height = box.height;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    for (const canvas of [trails, heads]) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.getContext('2d').setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    const cx = portrait.left + portrait.width / 2 - box.left;
    const cy = portrait.top + portrait.height / 2 - box.top;
    const rx = portrait.width / 2 + Math.max(28, portrait.width * 0.16);
    const ry = portrait.height / 2 + Math.max(26, portrait.height * 0.1);
    // The noise starts below and to the left of the portrait, so its paths cross open space.
    const sx = cx - rx * 1.2;
    const sy = cy + ry * 0.55;
    const spread = rx * 0.42;
    const count = portrait.width < 300 ? 480 : 720;
    const next = random(1729);
    const wiggle = rx * 0.055;

    paths = [];
    for (let i = 0; i < count; i += 1) {
      const x0 = sx + normal(next) * spread;
      const y0 = sy + normal(next) * spread;
      const angle = next() * Math.PI * 2;
      const scatter = 1 + normal(next) * 0.025;
      const x1 = cx + Math.cos(angle) * rx * scatter;
      const y1 = cy + Math.sin(angle) * ry * scatter;
      // A random walk minus its own drift is a Brownian bridge: it starts and ends at zero.
      // A few knots with smooth interpolation keep each path a clean curve.
      const wx = new Float32Array(KNOTS + 1);
      const wy = new Float32Array(KNOTS + 1);
      for (let k = 1; k <= KNOTS; k += 1) {
        wx[k] = wx[k - 1] + normal(next);
        wy[k] = wy[k - 1] + normal(next);
      }
      const points = new Float32Array((STEPS + 1) * 2);
      for (let s = 0; s <= STEPS; s += 1) {
        const t = s / STEPS;
        const knot = Math.min(Math.floor(t * KNOTS), KNOTS - 1);
        const local = t * KNOTS - knot;
        const blend = local * local * (3 - 2 * local);
        const bx = wx[knot] + (wx[knot + 1] - wx[knot]) * blend - t * wx[KNOTS];
        const by = wy[knot] + (wy[knot + 1] - wy[knot]) * blend - t * wy[KNOTS];
        points[s * 2] = (1 - t) * x0 + t * x1 + wiggle * bx;
        points[s * 2 + 1] = (1 - t) * y0 + t * y1 + wiggle * by;
      }
      paths.push({ points, size: next() < 0.12 ? 1.3 : 0.8 });
    }
  }

  function drawTrails(fromStep, toStep) {
    const context = trails.getContext('2d');
    context.globalCompositeOperation = 'lighter';
    context.lineWidth = 0.6;
    context.strokeStyle = 'rgba(252, 196, 120, 0.09)';
    context.beginPath();
    for (const { points } of paths) {
      context.moveTo(points[fromStep * 2], points[fromStep * 2 + 1]);
      for (let s = fromStep + 1; s <= toStep; s += 1) context.lineTo(points[s * 2], points[s * 2 + 1]);
    }
    context.stroke();
  }

  function drawHeads(progress) {
    const context = heads.getContext('2d');
    context.clearRect(0, 0, width, height);
    const position = progress * STEPS;
    const step = Math.min(Math.floor(position), STEPS - 1);
    const local = position - step;
    // Noise reads as cool and faint; the settled ring reads as warm light.
    const warmth = progress;
    const red = Math.round(214 + 41 * warmth);
    const green = Math.round(222 - 6 * warmth);
    const blue = Math.round(235 - 75 * warmth);
    context.globalCompositeOperation = 'lighter';
    context.fillStyle = `rgba(${red}, ${green}, ${blue}, ${0.35 + 0.55 * warmth})`;
    context.beginPath();
    for (const { points, size } of paths) {
      const x = points[step * 2] + (points[step * 2 + 2] - points[step * 2]) * local;
      const y = points[step * 2 + 1] + (points[step * 2 + 3] - points[step * 2 + 1]) * local;
      context.moveTo(x + size, y);
      context.arc(x, y, size, 0, Math.PI * 2);
    }
    context.fill();
  }

  function drawFinal() {
    cancelAnimationFrame(animation);
    trails.getContext('2d').clearRect(0, 0, width, height);
    drawTrails(0, STEPS);
    drawHeads(1);
    finished = true;
    root.dataset.state = 'settled';
  }

  function play() {
    trails.getContext('2d').clearRect(0, 0, width, height);
    let drawn = 0;
    let start = 0;
    root.dataset.state = 'playing';
    const tick = now => {
      if (!start) start = now;
      const elapsed = Math.min(1, (now - start) / DURATION);
      const progress = easeInOut(elapsed);
      const reached = Math.floor(progress * STEPS);
      if (reached > drawn) {
        drawTrails(drawn, reached);
        drawn = reached;
      }
      drawHeads(progress);
      if (elapsed < 1) animation = requestAnimationFrame(tick);
      else drawFinal();
    };
    animation = requestAnimationFrame(tick);
  }

  function heroInView() {
    const box = frame.getBoundingClientRect();
    return box.bottom > 0 && box.top < innerHeight;
  }

  function start() {
    build();
    if (reduceMotion.matches || document.hidden || !heroInView()) drawFinal();
    else play();

    let resizeTimer = 0;
    let lastWidth = innerWidth;
    window.addEventListener('resize', () => {
      // Mobile browsers resize on scroll as their toolbars move; only width changes the layout.
      if (innerWidth === lastWidth) return;
      lastWidth = innerWidth;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        build();
        drawFinal();
      }, 120);
    });
    reduceMotion.addEventListener('change', () => {
      if (reduceMotion.matches && !finished) drawFinal();
    });
  }

  // Wait for the fonts so the portrait has reached its final position before measuring it.
  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  Promise.race([fontsReady, new Promise(resolve => setTimeout(resolve, 600))]).then(start);
})();
