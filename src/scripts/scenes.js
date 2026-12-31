// Animated pictures for the mechanics that have no toy. Each scene draws itself for a moment t (0 to 1) in a 320 x 180 box.
// `still` is the moment shown before JavaScript starts and to people who prefer reduced motion.
const Y = '#ffc21a', P = '#ff8ec4', G = '#17b67e', W = '#ffffff', R = '#ff4f2e', B = '#a9e4ff', D = '#160f0c', M = '#7d665c';

const clamp = x => Math.max(0, Math.min(1, x));
const lin = (t, a, b) => clamp((t - a) / (b - a));
const go = (t, a, b) => 1 - (1 - lin(t, a, b)) ** 3; // eased from 0 to 1 between a and b
const mix = (a, b, k) => a + (b - a) * k;
const wave = (t, times) => Math.sin(t * Math.PI * 2 * times);
const f = n => +n.toFixed(2);

const circle = (x, y, r, fill, more = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(Math.max(0, r))}" fill="${fill}" ${more}/>`;
const box = (x, y, w, h, fill, r = 4, more = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(Math.max(0, w))}" height="${f(Math.max(0, h))}" rx="${r}" fill="${fill}" ${more}/>`;
const path = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const line = (d, colour, width = 3, more = '') => path(d, 'none', `stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}`);
const text = (x, y, s, size = 16, fill = W, anchor = 'middle') => `<text x="${f(x)}" y="${f(y)}" font-size="${size}" fill="${fill}" text-anchor="${anchor}">${s}</text>`;
const at = (x, y, inner, scale = 1, turn = 0, opacity = 1) => opacity <= 0 || scale <= 0 ? '' : `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(turn)}) scale(${f(scale)})" opacity="${f(opacity)}">${inner}</g>`;

// The face from under the board. Stands on (x, y). mood: -1 sad to 1 happy. look: -1 left to 1 right.
const guy = (x, y, { mood = 1, look = 0, scale = 1, opacity = 1, turn = 0 } = {}) => at(x, y,
  box(-20, -36, 40, 36, P, 11) + circle(-8, -23, 7, W) + circle(8, -23, 7, W) + circle(-8 + look * 3, -23, 3.4, D) + circle(8 + look * 3, -23, 3.4, D)
  + line(`M-8 ${f(-10 - mood * 1.5)}q8 ${f(mood * 8)} 16 0`, D, 3), scale, turn, opacity);
const floor = (y = 150) => box(0, y, 320, 180 - y, D, 0);
const coin = (r = 9) => circle(0, 0, r, Y) + circle(0, 0, r * .6, '#e0a800');
const crown = path('M-16 10L-19-9L-8 0L0-14L8 0L19-9L16 10z', Y) + circle(0, 4, 3, R);
const rays = (x, y, r, t, colour = Y) => at(x, y, Array.from({ length: 10 }, (_, i) => line(`M0 ${-r}V${-r - 9}`, colour, 4, `transform="rotate(${i * 36})"`)).join(''), 1, t * 180);
const tick = (x, y, colour = D, s = 1) => at(x, y, line('M-6 0l4 5l8-10', colour, 4), s);
const cross = (x, y, colour = W, s = 1) => at(x, y, line('M-5-5l10 10M5-5l-10 10', colour, 4), s);

export const scenes = {
  2: { seconds: 7, still: .45, caption: 'A locked door asks a better question than a page of instructions.', draw(t) {
    const walk = go(t, 0, .35), key = go(t, .45, .6), open = go(t, .62, .78), inside = go(t, .8, .95);
    return floor() + box(214, 56, 66, 94, D, 6) + box(219, 61, 56, 89, Y, 4)
      + at(247, 112, text(0, 0, '?', 40, D), inside * (1 + .06 * wave(t, 6)))
      + box(219, 61, 56 * (1 - open), 89, G, 4) + (open < .5 ? circle(228, 108, 4, D) : '')
      + at(247, 38, text(0, 0, '?', 34, Y), 1 - open, 6 * wave(t, 4))
      + at(mix(160, 228, key), mix(20, 108, key), circle(0, 0, 6, W) + circle(0, 0, 2.5, D) + line('M6 0h13v5M14 0v4', W, 3), 1, 0, key > 0 && open < .3 ? 1 : 0)
      + guy(mix(30, 150, walk) + inside * 20, 150 - Math.abs(wave(walk, 3)) * 7 * (walk < 1), { look: 1, mood: mix(.1, 1, open) });
  } },

  3: { seconds: 5, still: .52, caption: 'The jump came just after the ledge. With forgiving controls it counts. Without them you fall.', draw(t) {
    const run = lin(t, 0, .32), late = lin(t, .32, .4), jump = lin(t, .4, .72);
    const x = jump ? mix(158, 262, jump) : mix(30, 158, clamp(run * .85 + late * .15)), y = jump ? 112 - Math.sin(jump * Math.PI) * 62 : 112 + late * 5 * (jump === 0);
    return box(0, 112, 140, 68, D, 0) + box(232, 112, 88, 68, D, 0) + box(140, 112, 3, 14, Y, 0)
      + (t > .4 ? guy(mix(158, 184, jump), 117 + jump ** 2 * 120, { mood: -1, opacity: .4, turn: jump * 60 }) : '')
      + guy(x, y, { look: 1, mood: t > .7 ? 1 : .3 })
      + at(160, 50, text(0, 0, '+100 ms', 17, Y), go(t, .34, .42), 0, 1 - go(t, .75, .85));
  } },

  4: { seconds: 9, still: .2, caption: 'The round stays open until the last moment, then settles at once.', draw(t) {
    const second = t >= .5, u = (t % .5) * 2, side = second ? 1 : -1, fall = lin(u, .7, .84) ** 2;
    const x = 160 + wave(u, 2.5) * 34 * (1 - fall) + side * 92 * fall, y = 66 + ((x - 160) / 92) ** 2 * 54;
    const done = go(u, .84, .92);
    return path('M20 180Q84 172 100 110Q130 78 160 78Q190 78 220 110Q236 172 300 180z', D)
      + box(18, 130, 92, 30, done && !second ? R : M, 8) + text(64, 151, 'LOSE', 17) + box(210, 130, 92, 30, done && second ? G : M, 8) + text(256, 151, 'WIN', 17)
      + (done && second ? rays(x, y - 2, 18, u) : '') + circle(x, y, 12, Y) + circle(x + Math.cos(x / 9) * 6, y + Math.sin(x / 9) * 6, 3, D)
      + box(60, 18, 200, 8, D, 4) + box(60, 18, 200 * lin(u, 0, .84), 8, W, 4);
  } },

  5: { seconds: 7, still: .85, caption: 'Coins, a potion, then the one that changes the game. None of them is empty.', draw(t) {
    const potion = box(-4, -14, 8, 8, W, 2) + circle(0, 0, 9, B);
    return floor() + [[60, .06, coin()], [160, .32, potion], [260, .6, crown]].map(([x, start, prize], i) => {
      const shake = t > start - .1 && t < start ? wave(t, 60) * (i === 2 ? 4 : 2) : 0, open = go(t, start, start + .08), up = go(t, start + .02, start + .16);
      return at(x + shake, 150, box(-28, -28, 56, 28, i === 2 ? R : G, 4) + box(-5, -30, 10, 12, Y, 2)) + at(x - 28 + shake, 122, box(0, -15, 56, 16, i === 2 ? '#b8233f' : '#15a084', 6), 1, open * -105)
        + (i === 2 && up ? rays(x, 78, 26 * up, t) : '') + at(x, mix(124, 78, up), prize, up * (i === 2 ? 1.5 : 1.2));
    }).join('');
  } },

  7: { seconds: 7, still: .4, caption: 'Six percent short, and you can see it. So you go again.', draw(t) {
    const again = t > .55, fill = again ? go(t, .6, .82) : go(t, .02, .28) * .94, won = again && fill > .995;
    const press = t > .5 && t < .56;
    return (won ? rays(276, 66, 16, t) : '') + box(40, 54, 236, 24, D, 12) + box(40, 54, 236 * fill, 24, won ? G : P, 12) + line('M276 44v44', Y, 4)
      + at(40 + 236 * fill, 38, text(0, 0, `${Math.round(fill * 100)}%`, 20, W), 1) + (again && !won ? line(`M${40 + 236 * .94} 50v32`, W, 2, 'stroke-dasharray="3 5"') : '')
      + at(160, 128, box(-54, -18, 108, 36, Y, 10) + text(0, 7, won ? 'Done!' : 'Again', 19, D), press ? .9 : 1 + (t > .3 && t < .5 ? .05 * wave(t, 12) : 0));
  } },

  9: { seconds: 8, still: .7, caption: 'Nine wins in ten keep people going. Loss after loss sends them home.', draw(t) {
    const row = (y, label, wins, stop) => {
      const n = Math.min(stop, Math.floor(lin(t, .04, .8) * 10.99));
      return text(24, y - 26, label, 17, W, 'start') + Array.from({ length: 10 }, (_, i) => circle(32 + i * 20, y, 8, i < n ? (wins.includes(i) ? G : R) : D)).join('');
    };
    const gone = go(t, .46, .7);
    return row(62, 'Easy', [0, 1, 2, 3, 5, 6, 7, 8, 9], 10) + row(146, 'Hard', [1], 5)
      + guy(268, 78 - Math.abs(wave(t, 6)) * 8, { mood: 1, look: -1 }) + guy(268 + gone * 80, 162, { mood: mix(.4, -1, lin(t, .05, .4)), look: gone ? 1 : -1 });
  } },

  10: { seconds: 8, still: .62, caption: 'After two losses, the next round is quietly easier.', draw(t) {
    const rounds = [0, 0, 1, 0, 1], now = Math.min(5, Math.floor(lin(t, .05, .85) * 5.99)), last = now ? rounds[now - 1] : 1;
    return rounds.map((win, i) => { const s = go(t, .05 + (i + .85) * .8 / 5.99, .1 + (i + .95) * .8 / 5.99), x = 48 + i * 56;
      return box(x - 21, 26, 42, 42, D, 10) + at(x, 47, box(-21, -21, 42, 42, win ? G : R, 10) + (win ? tick(0, 0, D, 1.4) : cross(0, 0, W, 1.4)), s); }).join('')
      + at(160, 92, text(0, 0, 'easier', 16, Y), go(t, .3, .36)) + floor(158) + guy(160, 158 - (last && now ? Math.abs(wave(t, 8)) * 8 : 0), { mood: last ? 1 : now > 1 && !rounds[now - 2] ? -1 : -.4 });
  } },

  13: { seconds: 7, still: .6, caption: 'Five of six. The empty place is the loudest thing on the shelf.', draw(t) {
    const shapes = [circle(0, 0, 17, Y), box(-16, -16, 32, 32, G, 5), path('M0-19L19 15H-19z', P), path('M0-20L6-6L20-6L9 4L13 19L0 10L-13 19L-9 4L-20-6L-6-6z', B), path('M0-20L18 0L0 20L-18 0z', R), path('M0 17C-32-4-14-26 0-10C14-26 32-4 0 17z', Y)];
    const order = [0, 1, 2, 3, 5, 4], all = go(t, .8, .88);
    return shapes.map((shape, i) => { const x = 70 + (i % 3) * 90, y = 48 + Math.floor(i / 3) * 84, k = order.indexOf(i), start = k === 5 ? .76 : .04 + k * .08, s = go(t, start, start + .07);
      const itch = i === 4 && t > .48 && t < .76 ? wave(t, 34) * 3 : 0;
      return box(x - 32 + itch, y - 32, 64, 64, all ? '#5d2f7c' : D, 12, i === 4 && itch ? `stroke="${Y}" stroke-width="3"` : '') + at(x, y, shape, s * (1 + all * .12 * Math.abs(wave(t, 5)))); }).join('');
  } },

  14: { seconds: 8, still: .3, caption: 'Put something in the oven before they leave. They come back to see it.', draw(t) {
    const leave = go(t, .18, .32), back = go(t, .62, .76), ready = go(t, .78, .86), baked = lin(t, .1, .74), night = go(t, .3, .4) * (1 - go(t, .52, .62));
    const loaf = `rgb(${f(mix(255, 214, baked))},${f(mix(236, 138, baked))},${f(mix(200, 52, baked))})`;
    const bread = path('M-22 8v-10q0-14 22-14t22 14v10z', loaf) + line('M-9-9l5 8M3-10l5 8', D, 2);
    return box(0, 0, 320, 150, '#1a0826', 0, `opacity="${f(night * .75)}"`) + at(250, mix(60, 34, night), circle(0, 0, 13, W) + circle(6, -4, 11, '#2a1238'), night) + floor()
      + box(40, 58, 100, 92, M, 8) + box(52, 88, 76, 50, D, 6) + box(52, 88, 76, 50, '#ff9a3d', 6, `opacity="${ready ? 0 : .35 + .1 * wave(t, 10)}"`)
      + circle(90, 73, 9, D) + line(`M90 73L${f(90 + 7 * Math.sin(baked * 6.28))} ${f(73 - 7 * Math.cos(baked * 6.28))}`, Y, 3)
      + (ready ? rays(90, 34, 26 * ready, t) : '') + at(90, mix(124, 36, ready), bread, 1 + ready * .15)
      + guy(190 + leave * 170 - back * 170, 150, { look: leave && !back ? 1 : -1, mood: ready ? 1 : .4 });
  } },

  15: { seconds: 9, still: .2, caption: 'Night fills the shelves. Day pays for the next night.', draw(t) {
    const night = go(t, .4, .5) * (1 - go(t, .9, 1)), a = t * Math.PI * 2 - Math.PI * .35, x = mix(105, 215, night), move = night > .05 && night < .95;
    const item = night > .5 ? path('M0-9L9 0L0 10L-9 0z', B) : coin(8), lift = u => at(x, 92 - (u % 1) * 34, item, 1, 0, 1 - (u % 1));
    return box(0, 0, 320, 150, '#74b9ff', 0, `opacity="${f(1 - night)}"`) + at(160 + Math.sin(a) * 120, 120 - Math.cos(a) * 92, circle(0, 0, 15, Y))
      + at(160 - Math.sin(a) * 120, 120 + Math.cos(a) * 92, circle(0, 0, 13, W) + circle(-4, 2, 3, B)) + floor()
      + box(18, 92, 62, 58, W, 3) + path('M12 74h74l6 20h-86z', R) + path('M36 74h13v20h-15zM61 74h13l4 20h-14z', W) + box(28, 108, 28, 20, D, 3)
      + path('M238 150q0-74 36-74t40 74z', M) + path('M254 150q0-46 21-46t23 46z', D)
      + (move ? '' : lift(t * 12)) + guy(x, 150 - (move ? Math.abs(wave(t, 14)) * 6 : 0), { look: night > .5 ? 1 : -1 });
  } },

  16: { seconds: 8, still: .9, caption: 'Pick one of three. Pieces that multiply make a wild run.', draw(t) {
    const picks = [['+10', 1, G], ['×3', 0, P], ['×20', 2, R]], totals = [0, 10, 30, 600], step = Math.min(2, Math.floor(t / .28)), u = lin(t, step * .28, step * .28 + .28);
    const done = picks.filter((_, i) => t > i * .28 + .24).length, size = [30, 34, 42, 66][done];
    const card = (label, colour, dim) => box(-27, -34, 54, 68, colour, 8, dim ? 'opacity=".55"' : '') + text(0, 8, label, 21, colour === M ? W : D);
    const deal = t < .84 ? [0, 1, 2].map(i => { const mine = picks[step][1] === i, fly = mine ? go(u, .55, .85) : 0, x = 70 + i * 90;
      return at(mix(x, 62 + step * 34, fly), mix(56, 142, fly), card(mine ? picks[step][0] : ['+2', '+5', '+1'][i], mine ? picks[step][2] : M, !mine && u > .5), go(u, i * .06, .25 + i * .06) * mix(1, .5, fly), 0, mine ? 1 : 1 - go(u, .6, .8)); }).join('') : '';
    return (done === 3 ? rays(160, 58, 66, t) : '') + deal + picks.slice(0, done).map((p, i) => at(62 + i * 34, 142, card(p[0], p[2]), .5)).join('')
      + (done === 3 ? at(160, 80, text(0, 0, '600', size, Y), 1 + .05 * wave(t, 8)) : text(280, 153, totals[done], size, Y, 'end'));
  } },

  18: { seconds: 7, still: .55, caption: 'Three small jobs. No wondering what to do.', draw(t) {
    const jobs = ['Bring copper', 'Try the net', 'Visit the mill'], all = go(t, .74, .82);
    return at(118, 92, box(-92, -74, 184, 148, W, 8) + box(-92, -74, 184, 24, R, 8) + box(-92, -58, 184, 10, W, 0)
      + jobs.map((job, i) => { const y = -28 + i * 40, k = go(t, .12 + i * .2, .2 + i * .2); return box(-78, y - 12, 24, 24, k ? G : '#e6dcec', 6) + tick(-66, y, D, k * 1.1) + text(-44, y + 6, job, 16, D, 'start'); }).join(''), 1, -3)
      + floor(166) + guy(266, 166 - (all ? Math.abs(wave(t, 9)) * 12 : 0), { look: -1, mood: mix(.2, 1, lin(t, .1, .6)) });
  } },

  19: { seconds: 8, still: .97, caption: 'Every reset starts at zero and climbs faster than the last.', draw(t) {
    const runs = [[0, .4, 24, 124, 46, M], [.43, .68, 132, 206, 82, P], [.71, .88, 214, 292, 128, Y]];
    return line('M16 154h288', D, 5) + runs.map(([a, b, x0, x1, top, colour]) => { const k = lin(t, a, b); if (!k) return '';
      const pts = Array.from({ length: 25 }, (_, i) => i / 24 * k).map(p => `${f(mix(x0, x1, p))} ${f(150 - (Math.exp(p * 3) - 1) / (Math.E ** 3 - 1) * top)}`);
      const [x, y] = pts.at(-1).split(' ').map(Number);
      return line('M' + pts.join('L'), colour, 6) + (k < 1 ? circle(x, y, 8, W) : circle(x, y, 6, colour)); }).join('')
      + (t > .88 ? rays(292, 22, 12, t) : '') + [[.4, 128], [.68, 210]].map(([a, x]) => at(x, 172, text(0, 0, 'reset', 14, W), go(t, a, a + .05))).join('');
  } },

  20: { seconds: 8, still: .75, caption: 'One is about the game. The other is about their iron.', draw(t) {
    const a = go(t, .04, .14), away = go(t, .28, .4), b = go(t, .46, .56), tap = t > .74 && t < .79, open = go(t, .8, .9), buzz = (t > .04 && t < .1) || (t > .46 && t < .52) ? wave(t, 70) * 2 : 0;
    const note = (label, bg, ink) => box(-78, -19, 156, 38, bg, 10) + text(0, 6, label, 16, ink);
    return at(160 + buzz, 90, box(-92, -82, 184, 190, D, 20) + box(-84, -74, 168, 190, open ? '#ff9a3d' : M, 14) + text(0, -40, '9:41', 24, W)
      + at(away * -230, 4, note('We miss you', '#cdbbd8', D), a, 0, 1 - away) + at(0, 4, note('Your iron is ready', Y, D), b * (tap ? .92 : 1), 0, 1 - go(t, .78, .82))
      + (open ? rays(0, 26, 40 * open, t, Y) + at(0, 28, path('M-34 14L-24-12H24L34 14z', B) + path('M-24-12h48l3 8h-54z', W), open) : ''));
  } },

  21: { seconds: 8, still: .75, caption: 'Any one of them helps. Together they hold.', draw(t) {
    const near = go(t, .3, .6) * (1 - go(t, .92, 1)), d = mix(100, 46, near);
    return [['Skill', Y, 0], ['Freedom', G, 1], ['Connection', B, 2]].map(([name, colour, i]) => { const dx = [-1, 1, 0][i] * d, dy = i === 2 ? mix(42, 36, near) : -26, s = go(t, i * .08, .12 + i * .08);
      return at(160 + dx, 88 + dy, circle(0, 0, 46, colour, 'opacity=".85"') + text([-6, 6, 0][i], [-14, -14, 22][i], name, [15, 14, 12.5][i], D), s); }).join('')
      + guy(160, 108, { mood: mix(-.6, 1, near), scale: mix(.8, 1.05, near) + near * .03 * wave(t, 8) });
  } },

  22: { seconds: 7, still: .9, caption: 'A bit crooked, and yours.', draw(t) {
    const s = i => go(t, .06 + i * .13, .14 + i * .13), drop = i => mix(-60, 0, s(i)), done = go(t, .74, .82);
    const part = (i, inner) => s(i) ? at(0, drop(i), inner) : '';
    return floor() + at(130, 150, part(0, box(-46, -58, 92, 58, W, 3)) + part(1, path('M-58-54L2-102L56-60z', R)) + part(2, box(-12, -34, 24, 34, G, 3) + circle(6, -16, 2.5, D)) + part(3, box(20, -46, 17, 17, B, 2) + box(-37, -44, 17, 17, B, 2))
      + part(4, line('M2-102v-26', W, 4) + path(`M4-128q14 ${f(-5 + 4 * wave(t, 6))} 30 0v17q-16 ${f(5 - 4 * wave(t, 6))}-30 0z`, Y) + text(19, -114, 'ME', 12, D)), 1, -3.5)
      + guy(246, 150 - (done ? Math.abs(wave(t, 8)) * 9 : 0), { look: -1, mood: mix(.2, 1, done) })
      + (done ? at(246, 96 - done * 10, path('M0 11C-22-3-10-18 0-7C10-18 22-3 0 11z', P), done * 1.1) : '');
  } },

  24: { seconds: 8, still: .8, caption: 'The content runs out. The links stay.', draw(t) {
    const friends = [[70, 74], [250, 74], [92, 158], [228, 158]], left = 1 - lin(t, .05, .75);
    return text(24, 26, 'Content', 15, W, 'start') + box(98, 13, 198, 14, D, 7) + box(98, 13, 198 * left, 14, left > .3 ? Y : R, 7)
      + friends.map(([x, y], i) => { const k = go(t, .14 + i * .14, .24 + i * .14); return k ? line(`M160 104L${f(mix(160, x, k))} ${f(mix(104, y - 16, k))}`, G, 4 + Math.abs(wave(t + i * .1, 3)) * 2) : ''; }).join('')
      + friends.map(([x, y], i) => { const k = go(t, .16 + i * .14, .26 + i * .14); return guy(x, y - Math.abs(wave(t + i * .13, 5)) * 5, { scale: k * .8, look: x < 160 ? 1 : -1 }); }).join('')
      + guy(160, 124, { mood: mix(-.3, 1, lin(t, .15, .5)), scale: 1.1, look: wave(t, 2) });
  } },
};
