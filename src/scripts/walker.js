// Lets the dot run over real headline words. Every element with data-walk gets one; its words must be in <span> elements.
import { drawDot } from './dot.js';
import { calm } from './shared.js';

const TOP = .32; // from the top of the line box to the top of the capitals, in font sizes
document.querySelectorAll('[data-walk]').forEach(head => {
  const words = [...head.querySelectorAll('span')], canvas = document.createElement('canvas'), c = canvas.getContext('2d');
  canvas.className = 'walker'; canvas.setAttribute('aria-hidden', 'true');
  head.append(canvas);
  const legs = getComputedStyle(head).color;
  let lines, size, W, H, seen = false, last = 0, i = 0, t = 0, frame = 0;
  const measure = () => {
    const box = head.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio), font = parseFloat(getComputedStyle(words[0]).fontSize);
    size = Math.max(26, font * .3); W = box.width + size * 2; H = box.height + size * 3;
    canvas.width = W * dpr; canvas.height = H * dpr; canvas.style.width = `${W}px`; canvas.style.height = `${H}px`; canvas.style.top = `${-size * 3}px`; canvas.style.left = `${-size}px`;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    lines = words.flatMap(w => [...w.getClientRects()].map(r => ({ x: r.left - box.left + size, w: r.width, y: r.top - box.top + size * 3 + (r.height - font) / 2 + font * (TOP - .125) })));
  };
  const draw = (x, y, more) => { c.clearRect(0, 0, W, H); c.save(); c.translate(x, y); c.scale(size, size); drawDot(c, { ...more, legs }); c.restore(); };
  const step = now => {
    frame = requestAnimationFrame(step);
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    const from = lines[i], to = lines[(i + 1) % lines.length], v = size * 4.2, run = Math.max(.15, (from.w - size * .7) / v), hop = .62;
    t += dt;
    if (t < run) return draw(from.x + size * .35 + v * t, from.y, { run: now / 55 });
    const k = (t - run) / hop, wrap = i === lines.length - 1;
    if (k >= 1) { t = 0; i = (i + 1) % lines.length; return; }
    const x0 = from.x + from.w - size * .35;
    if (wrap) return k < .5 ? draw(x0 + W * k, from.y - Math.sin(k * 3.14) * size * 2, { run: 0, vy: 6 }) : draw(to.x + size * .35, to.y - (1 - k) * 2 * size * 4, { vy: -9 });
    const x1 = to.x + size * .35, high = Math.max(size * 1.5, from.y - to.y + size * 1.2);
    draw(x0 + (x1 - x0) * k, from.y + (to.y - from.y) * k - Math.sin(k * Math.PI) * high, { vy: (1 - k * 2) * 11 });
  };
  const still = () => draw(lines[0].x + lines[0].w * .6, lines[0].y, {});
  document.fonts.ready.then(() => {
    measure(); still();
    new ResizeObserver(() => { measure(); if (calm) still(); }).observe(head);
    if (!calm) new IntersectionObserver(([e]) => { if (e.isIntersecting === seen) return; seen = e.isIntersecting; last = 0; cancelAnimationFrame(frame); if (seen) frame = requestAnimationFrame(step); }).observe(head);
  });
});
