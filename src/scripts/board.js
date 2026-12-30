import { $, el, calm, state, save, fresh, tone, good } from './shared.js';

/* Board */
const narrow = matchMedia('(max-width: 640px)');
const left = () => 24 - state.punched.length;
const mechanics = JSON.parse($('holes').dataset.mechanics);

function face(w, h) {
  const r = Math.min(h * .25, w * .17), ey = h * .3, my = h * .56, mw = w * .8, mh = h * .38, x0 = (w - mw) / 2;
  const eye = x => `<circle cx="${x}" cy="${ey}" r="${r}" fill="#fff"/><g class="pupil"><circle cx="${x}" cy="${ey}" r="${r * .5}" fill="#2b0f3a"/><circle cx="${x + r * .17}" cy="${ey - r * .17}" r="${r * .14}" fill="#fff"/></g>`;
  const teeth = Array.from({ length: 7 }, (_, i) => `<path d="M${x0 + mw * i / 7 + .025} ${my}h${mw / 7 - .05}v${mh * .3}q0 ${mh * .1}-${mh * .1} ${mh * .1}h-${mw / 7 - .05 - mh * .2}q-${mh * .1} 0-${mh * .1}-${mh * .1}z" fill="#fff"/>`).join('');
  return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><defs><clipPath id="mouth"><path d="M${x0} ${my}h${mw}c0 ${mh * 1.3}-${mw} ${mh * 1.3}-${mw} 0z"/></clipPath></defs>
    <rect width="${w}" height="${h}" rx=".25" fill="#ff5c96"/>${eye(w * .32)}${eye(w * .68)}
    <g clip-path="url(#mouth)"><rect width="${w}" height="${h}" fill="#2b0f3a"/><ellipse cx="${w / 2}" cy="${my + mh}" rx="${mw * .27}" ry="${mh * .38}" fill="#d3203c"/>${teeth}</g></svg>`;
}

function drawBoard() {
  const cols = narrow.matches ? 4 : 8, rows = 24 / cols, w = cols + .5, h = 1 + (rows - 1) * .92;
  const at = i => [(i % cols) + .5 + (Math.floor(i / cols) % 2) * .5, .5 + Math.floor(i / cols) * .92];
  const cuts = state.order.map((_, i) => { const [x, y] = at(i); return `M${x - .4} ${y}a.4 .4 0 1 0 .8 0a.4 .4 0 1 0-.8 0z`; }).join('');
  const holes = $('holes');
  holes.style.setProperty('--w', w);
  holes.style.setProperty('--h', h);
  holes.innerHTML = face(w, h) + `<div class="front"><svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path fill="#ffcf1f" fill-rule="evenodd" d="M-.1-.1h${w + .2}v${h + .2}h-${w + .2}z${cuts}"/></svg></div>`;
  const front = holes.lastElementChild;
  state.order.forEach((n, i) => {
    const [x, y] = at(i), b = el('button', { type: 'button', className: 'hole' });
    b.style.cssText = `left:${x / w * 100}%;top:${y / h * 100}%;--c:var(--${['red', 'blue', 'green'][(i % cols + Math.floor(i / cols)) % 3]})`;
    b.append(el('span', { className: 'cover', textContent: i + 1 }));
    b.onclick = () => punch(i, b);
    front.append(b);
    label(i, b);
  });
  holes.classList.toggle('done', !left());
}
function label(i, b) {
  const open = state.punched.includes(i), m = mechanics[state.order[i] - 1];
  b.classList.toggle('open', open);
  b.setAttribute('aria-label', open ? `Hole ${i + 1}, open: ${m.name}` : `Punch hole ${i + 1}`);
}

function punch(i, b) {
  const m = mechanics[state.order[i] - 1];
  if (!state.punched.includes(i)) {
    state.punched.push(i);
    save();
    label(i, b);
    tone(150, .1, 'square', .1);
    setTimeout(tone, 60, 420 + state.punched.length * 22, .16);
    navigator.vibrate?.(12);
    if (!calm) for (let k = 0; k < 7; k++) {
      const bit = el('i', { className: 'bit' }), a = k / 7 * Math.PI * 2 + Math.random();
      bit.style.clipPath = `polygon(${10 + Math.random() * 30}% 0, 100% ${Math.random() * 45}%, ${60 + Math.random() * 40}% 100%, 0 ${50 + Math.random() * 40}%)`;
      b.append(bit);
      bit.animate([{ transform: `translate(${Math.cos(a) * 55}%, ${Math.sin(a) * 55}%)` }, { transform: `translate(${Math.cos(a) * 210}%, ${Math.sin(a) * 160 + 190}%) rotate(${Math.random() * 500 - 250}deg)`, opacity: 0 }], { duration: 620, easing: 'cubic-bezier(.2,.7,.5,1)' }).onfinish = () => bit.remove();
    }
    if (!left()) { $('holes').classList.add('done'); setTimeout(good, 500); }
    verdict();
  }
  print(el('p', { className: 'big', textContent: m.name }), el('p', { textContent: m.line }), el('a', { href: m.href, textContent: `Read mechanic ${m.n}` }));
}

function print(...kids) {
  const n = left(), s = $('slip');
  const count = n ? el('p', { className: 'count', textContent: n === 1 ? 'One hole left.' : `${n} holes to go.` })
    : el('p', { className: 'count' }, 'All 24. You could not leave it alone. ', el('a', { href: '#you', textContent: 'See what kept you' }));
  s.replaceChildren(...kids, count);
  s.classList.remove('new'); void s.offsetWidth; s.classList.add('new');
}
function greet() {
  const m = mechanics[state.last - 1];
  if (!left()) print(el('p', { className: 'big', textContent: 'Hello again' }), el('p', { textContent: 'You cleared this board. A new one is waiting at the bottom of the page.' }));
  else if (m) print(el('p', { className: 'big', textContent: 'You left something open' }), el('p', { textContent: `Last time you stopped at “${m.name}”.` }), el('a', { href: m.href, textContent: 'Pick up there' }));
  else print(el('p', { className: 'big', textContent: 'Go on, punch one' }), el('p', { textContent: 'There is a mechanic under every hole, and one picture under all of them. The first two are on us.' }));
}

addEventListener('pointermove', e => {
  if (calm) return;
  const box = $('holes').getBoundingClientRect();
  if (box.bottom < 0) return;
  const x = Math.max(-1, Math.min(1, (e.clientX - box.left) / box.width * 2 - 1)), y = Math.max(-1, Math.min(1, (e.clientY - box.top) / box.height * 2 - 1));
  document.querySelectorAll('.pupil').forEach(p => p.setAttribute('transform', `translate(${x * .25} ${y * .22})`));
}, { passive: true });

/* Personal readout */
const names = {
  hits: ['hits', 'the hit button. That is feedback that means something', 1], chests: ['chests', 'the chests. That is bad luck insurance and a surprise', 6],
  timing: ['timing tries', 'the timing game. That is instant retry, helped by near misses', 8], goals: ['work presses', 'the three bars. Those are overlapping goals', 11],
  stamps: ['stamps', 'the stamp cards. That is a head start', 12], days: ['days', 'the streak calendar. That is a streak that forgives', 17],
  floors: ['floors', 'the dungeon. That is betting what you earned', 23],
};
function verdict() {
  const own = Math.max(0, state.punched.length - 2), minutes = Math.floor(state.seconds / 60);
  const top = Object.entries(state.plays).filter(([k]) => names[k]).sort((a, b) => b[1] - a[1])[0], v = $('verdict');
  if (own < 3 && !top) v.textContent = 'Nothing yet. Punch a few holes or play with the toys on the mechanic pages, then come back and see which mechanic worked on you.';
  else if (top && top[1] > own) v.replaceChildren(`Mostly ${names[top[0]][1]}, `, el('a', { href: mechanics[names[top[0]][2] - 1].href, textContent: `mechanic ${names[top[0]][2]}` }), '.');
  else v.replaceChildren(`Mostly the board. You opened ${own} ${own === 1 ? 'hole' : 'holes'} to see what was underneath. That is `, el('a', { href: mechanics[3].href, textContent: 'uncertain success' }), ' and ', el('a', { href: mechanics[12].href, textContent: 'an unfinished set' }), '.');
  $('stats').replaceChildren(...[[minutes || '<1', minutes === 1 ? 'minute here' : 'minutes here'], [own, 'holes punched'], ...Object.entries(state.plays).filter(([k]) => names[k]).map(([k, n]) => [n, names[k][0]])]
    .map(([n, t]) => el('div', {}, el('dt', { textContent: t }), el('dd', { textContent: n }))));
}
setInterval(() => { if (!document.hidden && state.seconds % 10 === 0) verdict(); }, 1000);
$('reset').onclick = () => {
  Object.assign(state, fresh(), { sound: state.sound, punched: [9, 14] });
  save(); drawBoard(); greet(); verdict();
  $('board').scrollIntoView();
};


drawBoard(); greet(); verdict();
narrow.addEventListener('change', drawBoard);
