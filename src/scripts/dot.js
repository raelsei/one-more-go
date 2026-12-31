// The hero: a full stop that will not stop. Drawn on a canvas, standing with its feet on (0, 0), one unit wide.
const INK = '#160f0c';
export function drawDot(c, { run = 0, vy = 0, alive = true, squash = 0, plain = false, shield = 0, legs = INK } = {}) {
  const stretch = plain ? 0 : Math.max(-.18, Math.min(.18, vy * .014)) - squash * .3, w = 1 - stretch, h = 1 + stretch, air = Math.abs(vy) > .5;
  c.lineCap = 'round'; c.lineWidth = .13; c.strokeStyle = legs;
  for (const side of [0, Math.PI]) {
    const a = air ? (side ? .7 : -.5) : Math.sin(run + side) * .8, lift = air ? .1 : Math.max(0, Math.cos(run + side)) * .16;
    const fx = Math.sin(a) * .34 + .04, fy = -lift;
    c.beginPath(); c.moveTo(side ? .14 : -.14, -.42); c.lineTo(fx, fy - .06); c.stroke();
    c.beginPath(); c.moveTo(fx, fy - .06); c.lineTo(fx + .15, fy - .06); c.stroke();
  }
  c.save(); c.translate(0, -.36); c.scale(w, h);
  c.fillStyle = plain ? INK : '#fff'; c.strokeStyle = INK; c.lineWidth = .12;
  c.beginPath(); c.arc(0, -.42, .44, 0, 7); c.fill(); c.stroke();
  c.fillStyle = plain ? '#fff' : INK;
  for (const x of [.06, .28]) {
    c.beginPath();
    if (alive) { c.ellipse(x, -.48, .055, .1, 0, 0, 7); c.fill(); }
    else { c.strokeStyle = c.fillStyle; c.lineWidth = .06; c.moveTo(x - .07, -.55); c.lineTo(x + .07, -.41); c.moveTo(x + .07, -.55); c.lineTo(x - .07, -.41); c.stroke(); }
  }
  c.restore();
  if (shield) { c.strokeStyle = INK; c.lineWidth = .06; c.setLineDash([.2, .14]); c.beginPath(); c.arc(0, -.72, .78, run * .1, run * .1 + 7); c.stroke(); c.setLineDash([]); }
}
