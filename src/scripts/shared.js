// Shared by every page: what the visitor did (kept in this browser only), sound, and a small element helper.
export const $ = id => document.getElementById(id);
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const el = (tag, attrs = {}, ...kids) => {
  const node = Object.assign(document.createElement(tag), attrs);
  node.append(...kids);
  return node;
};
export const pct = n => `${n}%`;

const KEY = 'one-more-go-2';
export const fresh = () => ({ on: [], rounds: 0, best: 0, gold: 0, won: false, seconds: 0, plays: {}, sound: true });
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (Array.isArray(s?.on) && s.plays) return { ...fresh(), ...s };
  } catch {}
  return fresh();
}
export const state = load();
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} };
export const play = toy => { state.plays[toy] = (state.plays[toy] || 0) + 1; save(); };

/* Sound */
let ctx;
export function tone(freq, length = .12, type = 'triangle', volume = .12, to = freq) {
  if (!state.sound) return;
  ctx ||= new AudioContext();
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(to, t + length);
  g.gain.setValueAtTime(volume, t);
  g.gain.exponentialRampToValueAtTime(.001, t + length);
  o.connect(g).connect(ctx.destination);
  o.start(t); o.stop(t + length);
}
export const good = () => [523, 659, 784].forEach((f, i) => setTimeout(tone, i * 70, f, .2));
const showSound = () => { $('sound').textContent = state.sound ? 'Sound on' : 'Sound off'; $('sound').setAttribute('aria-pressed', state.sound); };
$('sound').onclick = () => { state.sound = !state.sound; save(); showSound(); tone(660); };
showSound();

setInterval(() => { if (!document.hidden && ++state.seconds % 5 === 0) save(); }, 1000);
