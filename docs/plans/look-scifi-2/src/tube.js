// Direction 2: a small worn tube with one beam. Everything is a line in space: near is bright, far is dim.
'use strict';
LOOKS.tube = (() => {
  const NIGHT = { on: '#ffb52e', hi: '#ffe7ad', red: '#ff5a36', soft: .5, faint: .26, glow: 1, back: '#0b0703', fill: .16 };
  const DAY = { on: '#1d2412', hi: '#0b0f05', red: '#93200a', soft: .62, faint: .34, glow: 0, back: '#c5caa8', fill: .14 };
  let P = NIGHT, C, J = 0, T;
  // our own letters: strokes on a grid of 4 by 6, corners cut
  const F = { A: '06 02 20 42 46;04 44', B: '00 30 41 42 33 03;33 44 45 36 06 00', C: '41 30 10 01 05 16 36 45', D: '00 30 42 44 36 06 00', E: '40 00 06 46;03 33', F: '40 00 06;03 33', G: '41 30 10 01 05 16 36 45 43 23', H: '00 06;40 46;03 43', I: '20 26;10 30;16 36', J: '40 45 36 16 05', K: '00 06;40 03 46', L: '00 06 46', M: '06 00 23 40 46', N: '06 00 46 40', O: '10 30 41 45 36 16 05 01 10', P: '06 00 30 41 42 33 03', Q: '10 30 41 45 36 16 05 01 10;24 46', R: '06 00 30 41 42 33 03;23 46', S: '41 30 10 01 02 13 33 44 45 36 16 05', T: '00 40;20 26', U: '00 05 16 36 45 40', V: '00 03 26 43 40', W: '00 06 23 46 40', X: '00 46;40 06', Y: '00 23 40;23 26', Z: '00 40 06 46',
    0: '10 30 41 45 36 16 05 01 10', 1: '11 20 26;06 46', 2: '01 10 30 41 42 05 06 46', 3: '01 10 30 41 42 33 44 45 36 16 05;13 33', 4: '36 30 04 44', 5: '40 00 03 33 44 45 36 06', 6: '40 20 02 05 16 36 45 44 33 03', 7: '00 40 41 16', 8: '10 30 41 42 33 13 02 01 10;13 04 05 16 36 45 44 33', 9: '43 13 02 01 10 30 41 44 26 06', '.': '25 26', ':': '21 22;24 25', '-': '03 33', '−': '03 33', '+': '03 43;21 25', '/': '06 40', b: '10 16 34 33 13', '?': '01 10 30 41 42 23 24;25 26', '!': '20 24;25 26', "'": '20 21', ',': '25 16', '&': '46 02 11 20 31 04 05 16 26 44' };
  const G = {}; for (const k in F) G[k] = F[k].split(';').map(s => s.split(' ').map(p => [+p[0], +p[1]]));
  const wd = (s, h) => (s.length * 6 - 2) * h / 6 * .92;
  // the beam: a line, its corners a little brighter, its light only where it is bright
  const nz = i => { const v = Math.sin((i + 1) * 127.1 + J * 311.7) * 43758.5; return v - Math.floor(v) - .5; };
  function beam(lines, col = P.on, w = 2, a = 1, dots = true) { const c = C, j = S.motion ? .5 : 0, d = nz(lines.length) * j; c.beginPath(); for (const l of lines) l.forEach((q, i) => i ? c.lineTo(q[0] + d, q[1] + d * .6) : c.moveTo(q[0] + d, q[1] + d * .6)); c.strokeStyle = col;
    if (P.glow && a > .45) { c.lineJoin = c.lineCap = 'round'; for (const [m, k] of [[13, .035], [7, .06], [3, .16]]) { c.globalAlpha = a * k; c.lineWidth = w + m; c.stroke(); } c.lineJoin = 'miter'; c.lineCap = 'butt'; } c.globalAlpha = a; c.lineWidth = w; c.stroke();
    if (dots && a > .3) { c.fillStyle = P.glow ? P.hi : col; c.globalAlpha = Math.min(1, a * 1.1); const r = w * .75; for (const l of lines) for (const q of l) c.fillRect(q[0] + d - r, q[1] + d * .6 - r, r * 2, r * 2); } }
  function text(s, x, y, h, o = {}) { s = o.keep ? s : s.toUpperCase(); const k = h / 6, w = k * .92, W = wd(s, h); if (o.al === 'right') x -= W; if (o.al === 'center') x -= W / 2; const L = []; [...s].forEach((ch, i) => { for (const l of G[ch] || []) L.push(l.map(p => [x + (i * 6 + p[0]) * w, y + (p[1] - 6) * k])); }); beam(L, o.col || P.on, o.w || Math.max(1.5, h / 9), o.a ?? 1, h > 20 && !o.flat); return W; }
  const box = (x, y, w, h, n = 0) => n ? [[x + n, y], [x + w - n, y], [x + w, y + n], [x + w, y + h - n], [x + w - n, y + h], [x + n, y + h], [x, y + h - n], [x, y + n], [x + n, y]] : [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]];
  const solid = (pts, col, a) => { C.fillStyle = col; C.globalAlpha = a; C.beginPath(); pts.forEach(p => C.lineTo(p[0], p[1])); C.fill(); };
  const poly = (cx, cy, r, n, a0 = 0, a1 = TAU, ky = 1) => Array.from({ length: n + 1 }, (_, i) => { const g = a0 + (a1 - a0) * i / n; return [cx + r * Math.cos(g), cy + r * Math.sin(g) * ky]; });
  const lerp2 = (a, b, f) => a.map((p, i) => [mix(p[0], b[i][0], f), mix(p[1], b[i][1], f)]);
  function start(c, t) { C = c; T = t; J = Math.floor(clock * 12); c.globalAlpha = 1; c.clearRect(0, 0, t.w, t.h); c.lineCap = 'butt'; c.lineJoin = 'miter'; c.miterLimit = 2; const b = clock - t.born; t.flick = S.motion && b < .5 ? [0, .9, .25, 1, .5, 1][Math.floor(b * 12)] : 1; c.save(); }
  const end = c => c.restore();
  const far = z => clamp(1.15 - z, .16, 1); // 32 steps would be true to the tube; the eye does not see them
  const A0 = Math.PI * .75, SW = Math.PI * 1.5, blink = r => !S.motion || (clock * r) % 1 < .6;
  const aim = (x, y, w, h, n, g = 0, col = P.red) => beam([[[x - g, y + n - g], [x - g, y - g], [x + n - g, y - g]], [[x + w - n + g, y - g], [x + w + g, y - g], [x + w + g, y + n - g]], [[x + w + g, y + h - n + g], [x + w + g, y + h + g], [x + w - n + g, y + h + g]], [[x + n - g, y + h + g], [x - g, y + h + g], [x - g, y + h - n + g]]], col, 2.6);
  // the pan as a hull of wire
  const HULL = (W, h) => { const s = W / 374, t = .5, st = Math.sin(t), ct = Math.cos(t), f = 720; return { s, p: (x, y, z) => { const Y = y * ct - z * st, Z = y * st + z * ct, k = f / (f - Z); return [W / 2 + x * k * s, h / 2 + 14 + Y * k * s]; } }; };
  const dome = r => 70 * Math.sqrt(Math.max(0, 1 - (r / 182) ** 2));
  const FIELD = NOTES.map((n, i) => { if (!i) return { x: 0, y: 0, r: 42 }; const g = Math.PI / 2 - [-1, 1, -3, 3, -5, 5, -7, 7][i - 1] * Math.PI / 8; return { x: 122 * Math.cos(g), y: 122 * Math.sin(g), r: mix(37, 33, (i - 1) / 7) }; });

  const draw = {
    dial(c, t) {
      start(c, t); const W = t.w, cx = W / 2, cy = 184, f = (t.a.tempo - 40) / 160, u = t.up(0, 900), pr = t.press[0], R = 142;
      // the shaft: one ring comes past on each beat
      const ph = S.beat % 1, N = 16; const rad = z => 46 + 74 / (1 + z * 1.5); const L = []; for (let i = 0; i < 6; i++) { const z = i + 1 - ph, r = rad(z), a = far(z / 6.5); if (r > 120 || u < i / 6) continue; beam([poly(cx, cy, r, N, 0, TAU)], P.on, mix(1, 2.6, a * a), a * (i ? .8 : ph), false); }
      for (let i = 0; i < N; i++) { const g = TAU * i / N; L.push([[cx + 58 * Math.cos(g), cy + 58 * Math.sin(g)], [cx + 120 * Math.cos(g), cy + 120 * Math.sin(g)]]); } beam(L, P.on, 1, P.faint, false); beam([poly(cx, cy, 120, N)], P.on, 2, .95);
      solid(poly(cx, cy, 57, N), P.back, 1);
      // the scale: one block is five beats per minute
      const n = 32, on = f * n, step = SW / n; for (let i = 0; i < n * u; i++) { const g = A0 + step * i, q = (r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)], b = [q(R - 11, g + .018), q(R + 5, g + .018), q(R + 5, g + step - .018), q(R - 11, g + step - .018)]; const k = clamp(on * t.up(300, 1000) - i); if (k > 0) { const e = [b[0], b[1], q(R + 5, mix(g + .018, g + step - .018, k)), q(R - 11, mix(g + .018, g + step - .018, k))]; solid(e, P.on, 1); if (P.glow) { C.strokeStyle = P.on; C.globalAlpha = .16; C.lineWidth = 7; C.stroke(); } } if (k < 1) beam([[b[0], b[3]]], P.on, 1.4, P.soft, false); }
      for (const v of [40, 80, 120, 160, 200]) { const g = A0 + SW * (v - 40) / 160, x = cx + 165 * Math.cos(g), y = cy + 165 * Math.sin(g); beam([[[cx + 146 * Math.cos(g), cy + 146 * Math.sin(g)], [cx + 153 * Math.cos(g), cy + 153 * Math.sin(g)]]], P.on, 2, 1, false); if (v !== 120) text(String(v), x + (v === 80 ? -4 : v === 160 ? 4 : 0), y + 5 + (v === 40 || v === 200 ? 4 : 0), 10, { al: 'center', w: 1.5 }); else text('120', x, y - 1, 10, { al: 'center', w: 1.5 }); }
      const v = A0 + SW * f * t.up(300, 1000), q = (r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)]; beam([[q(124, v), q(152, v)], [q(152, v), q(163, v - .06), q(163, v + .06), q(152, v)]], P.red, 3);
      text(String(Math.round(mix(40, t.a.tempo, t.up(300, 900)))), cx, cy + 14, 36, { al: 'center', col: P.hi, w: 4 }); text('BPM', cx, cy + 34, 10, { al: 'center', w: 1.5 });
      text('Tempo', 18, 32, 14, { w: 2 }); text(`${Math.round(D.beatMs)} ms`, 18, t.h - 20, 14, { w: 2 }); text('Beat', 18, t.h - 42, 10, { w: 1.5 }); text(`${D.bar.toFixed(2)} s`, W - 18, t.h - 20, 14, { al: 'right', w: 2 }); text('Bar', W - 18, t.h - 42, 10, { al: 'right', w: 1.5 });
      if (pr || t.focus === 0) aim(14, 12, W - 28, t.h - 24, 22, 0); end(c);
    },
    buttons(c, t) {
      start(c, t); const W = t.w, x1 = W - 124, run = S.run >= 0, g = run ? clamp((S.beat - S.run) / 16) : 0, pr = t.press[0], u = t.up(0, 700), out = box(12, 14, x1 - 12, 168), w = 150 - pr * 10, h = 60 - pr * 6, X = 12 + (x1 - 12) / 2, Y = 98, inn = box(X - w / 2, Y - h / 2, w, h);
      // the road leads to the main button; when it runs, a frame comes past on each beat
      const ph = run ? S.beat % 1 : S.motion ? (S.beat / 4) % 1 : 0; for (let i = 0; i < 5; i++) { const z = (i + 1 - ph) / 5, k = clamp(1 - 1 / (1 + z * 3.2) * 1.3 + .3) * u; beam([lerp2(out, inn, clamp(k))], run ? P.red : P.on, mix(2.4, 1, z), far(z) * .8, false); } beam([0, 1, 2, 3].map(i => [out[i], [mix(out[i][0], inn[i][0], u), mix(out[i][1], inn[i][1], u)]]), run ? P.red : P.on, 1.4, P.soft, false);
      const col = run ? P.red : P.on; solid(inn, P.back, 1); solid(inn, col, run ? .2 : 1); beam([inn], col, 3); if (P.glow && !run) { C.strokeStyle = col; C.globalAlpha = .13; C.lineWidth = 16; C.stroke(); }
      if (run) { solid(box(X - w / 2, Y - h / 2, w * g, h), P.red, .45); text('Stop', X, Y + 2, 24, { al: 'center', col: P.hi, w: 3.4 }); text(`Bar ${Math.min(4, Math.floor(g * 4) + 1)} of 4`, X, Y + 21, 10, { al: 'center', col: P.hi, w: 1.6 }); } else { const G0 = P.glow; P = { ...P, glow: 0 }; text('Start', X, Y + 6, 24, { al: 'center', col: P.back, w: 3.8, flat: 1 }); text(`4 bars ${(D.bar * 4).toFixed(1)} s`, X, Y + 21, 9, { al: 'center', col: P.back, w: 1.6 }); P = { ...P, glow: G0 }; }
      const x = W - 112, off = !D.lit && !S.undo, p1 = t.press[1]; beam([box(x + p1 * 4, 62 + p1 * 4, 98 - p1 * 8, 72 - p1 * 8, 9)], p1 ? P.red : P.on, 2, off ? .45 : 1); text(S.undo ? 'Undo' : 'Clear', x + 49, 101, 15, { al: 'center', w: 2.2, a: off ? .6 : 1, col: P.hi }); text(`${D.lit} steps`, x + 49, 120, 9, { al: 'center', w: 1.5, a: off ? .7 : 1 });
      if (t.focus === 0) aim(X - w / 2 - 8, Y - h / 2 - 8, w + 16, h + 16, 16); if (t.focus === 1) aim(x - 5, 57, 108, 82, 14); end(c);
    },
    // two doors: shut is off, open is on
    switches(c, t, dt) {
      start(c, t); ['motion', 'sound'].forEach((k, i) => { const W = t.w / 2, x = 18 + i * W, y = 38, w = 66, h = 56, f = 'sw' + i; t[f] = !S.motion ? +S[k] : mix(t[f] ?? 0, +S[k], 1 - Math.exp(-dt * 14)); const o = t[f], hw = w / 2, d = hw * (1 - o * .8), pr = t.press[i];
        for (const s of [0, 1]) { const a = s ? x + w - d : x, b = a + d; beam([box(a, y, d, h)], P.on, 1.6, mix(.9, .7, o), false); beam([[[a, y], [b, y + h]], [[b, y], [a, y + h]]], P.on, 1, mix(.7, .3, o), false); }
        if (o > .3) { const m = (o - .3) / .7, X = x + hw, Y = y + h / 2; solid([[X, Y - 19 * m], [X + 15 * m, Y], [X, Y + 19 * m], [X - 15 * m, Y]], P.on, 1); if (P.glow) { C.strokeStyle = P.on; C.globalAlpha = .18; C.lineWidth = 10; C.stroke(); } }
        beam([box(x, y, w, h)], pr ? P.red : P.on, 2.6); text(k, x + w + 13, y + 24, 14, { w: 2, col: P.hi }); text(S[k] ? 'On' : 'Off', x + w + 13, y + 49, 12, { w: 1.8 }); if (t.focus === i) aim(x - 8, y - 9, W - 18, h + 18, 13); }); end(c);
    },
    // a fence that comes nearer: one post is two decibels
    slider(c, t) {
      start(c, t); const W = t.w, f = (t.a.level + 48) / 54, x0 = 22, x1 = W - 22, Y = 122, n = 27, u = t.up(0, 800), X = k => mix(x0, x1, k), H0 = k => mix(5, 46, k ** 1.4), a = X(f * t.up(200, 900)), pr = t.press[0], loud = S.level > 0;
      beam([[[x0, Y], [x1, Y]], Array.from({ length: 14 }, (_, i) => [X(i / 13), Y - H0(i / 13)])], P.on, 1, P.soft, false); const on = [], off = [], red = []; for (let i = 0; i <= n * u; i++) { const k = i / n, q = [[X(k), Y], [X(k), Y - H0(k)]]; (X(k) <= a + 1 ? k > 24.2 / 27 ? red : on : off).push(q); } beam(off, P.on, 1.4, P.soft, false); beam(on, P.on, 5, 1, false); if (red.length) beam(red, P.red, 5, 1, false);
      for (const v of [-48, -36, -24, -12, 0]) { const x = X((v + 48) / 54); beam([[[x, Y + 4], [x, Y + 10]]], P.on, 1.6, 1, false); text(String(v), clamp(x, 32, W - 30), Y + 26, 9, { al: 'center', w: 1.5 }); }
      const col = pr ? P.red : P.hi, top = Y - H0(f) - 8, g = pr * 3; beam([[[a, Y + 4], [a, top]], [[a - 11 - g, top - 11], [a, top], [a + 11 + g, top - 11], [a - 11 - g, top - 11]], [[a - 9, Y + 12 + g], [a, Y + 3], [a + 9, Y + 12 + g]]], col, 2.8);
      text('Level', 18, 32, 14, { w: 2 }); text((S.level > 0 ? '+' : '') + Math.round(t.a.level) + ' dB', W - 18, 36, 20, { al: 'right', w: 3, col: loud ? P.red : P.hi }); if (t.focus === 0) aim(12, 46, W - 24, 84, 14); end(c);
    },
    tabs(c, t, dt) {
      start(c, t); const W = t.w, w3 = (W - 32) / 3, w = S.motion ? ease(clamp(t.since(t.turned) / .4)) * t.up(200, 700) : 1, pl = D.plan(), py = 88, ph = t.h - py - 14; t.tab = S.motion ? mix(t.tab ?? S.tab, S.tab, 1 - Math.exp(-dt * 16)) : S.tab;
      ['Day', 'Week', 'Year'].forEach((n, i) => { const on = i === S.tab, x = 16 + i * w3 + 5, g = on ? 0 : 5, b = box(x + g, 16 + g, w3 - 10 - g * 2, 42 - g * 2); if (on) solid(b, P.on, 1); beam([b], t.press[i] ? P.red : P.on, on ? 3 : 1.6, on ? 1 : .8); const q = P; if (on) P = { ...P, glow: 0 }; text(n, x + w3 / 2 - 5, 43, on ? 14 : 12, { al: 'center', w: on ? 2.6 : 1.8, col: on ? P.back : P.on, flat: 1 }); P = q; });
      // the open tab throws its light on the plan below
      const a = 16 + t.tab * w3 + 5, b = a + w3 - 10; beam([[[a, 60], [14, py]], [[b, 60], [W - 14, py]]], P.on, 1.4, .8, false); solid([[a, 60], [b, 60], [W - 14, py], [14, py]], P.on, P.fill * .6); beam([box(14, py, W - 28, ph)], P.on, 2);
      // a globe that turns until now is in front
      const nw = W < 356, X = nw ? 82 : 98, Y = py + ph / 2 - 10, R = nw ? 52 : 56, rx = nw ? 156 : 184, tl = -.42, spin = -pl.at * TAU + (1 - w) * 2, pt = (lo, la) => { const x = R * Math.cos(la) * Math.sin(lo), y = -R * Math.sin(la), z = R * Math.cos(la) * Math.cos(lo); return [X + x, Y + y * Math.cos(tl) - z * Math.sin(tl), y * Math.sin(tl) + z * Math.cos(tl)]; }; const near = [], back = []; const add = q => { let l = null, s = 0; for (const p of q) { const f = p[2] >= -1; if (!l || f !== s) { if (l) l.push(p); l = [p]; s = f; (f ? near : back).push(l); } else l.push(p); } };
      for (let i = 0; i < Math.min(12, pl.parts); i++) { const lo = TAU * i / Math.min(12, pl.parts) + spin; add(Array.from({ length: 11 }, (_, j) => pt(lo, -Math.PI / 2 + Math.PI * j / 10))); } for (const la of [-.9, -.45, 0, .45, .9]) add(Array.from({ length: 25 }, (_, j) => pt(TAU * j / 24, la))); beam(back, P.on, 1, .22, false); beam(near, P.on, 1.4, .75, false); beam([poly(X, Y, R, 28)], P.on, 2.2, 1, false);
      const now = Array.from({ length: 11 }, (_, j) => pt(pl.at * TAU + spin, -Math.PI / 2 + Math.PI * j / 10)); beam([now], P.hi, 3.4, 1, false);
      pl.marks.forEach((m, i) => { const q = pt(m * TAU + spin, .1), nx = i === pl.next; if (q[2] < 0 && !nx) return; const s = nx ? 6 : 4; solid(box(q[0] - s, q[1] - s, s * 2, s * 2), nx ? P.red : P.hi, q[2] < 0 ? .5 : 1); });
      text(pl.now, X, py + ph - 10, 11, { al: 'center', w: 1.9, col: P.hi });
      pl.rows.forEach((r, i) => { const y = py + 44 + i * 40, nx = i === pl.next, col = nx ? P.red : P.on; if (w * 3 < i) return; text(r[0], rx, y, 12, { w: 1.9, col }); text(r[1], W - 28, y, 12, { al: 'right', w: 1.9, col: nx ? P.red : P.hi }); beam([[[rx, y + 10], [W - 28, y + 10]]], col, 1.2, nx ? 1 : P.soft, false); if (nx && blink(1)) beam([[[rx - 14, y - 11], [rx - 7, y - 5], [rx - 14, y + 1]]], P.red, 2.4, 1, false); });
      if (t.focus >= 0) aim(16 + t.focus * w3 + 1, 12, w3 - 2, 50, 11); end(c);
    },
    input(c, t) {
      start(c, t); const W = t.w, i0 = t.ctl[0], f = document.activeElement === i0, cw = (W - 44) / 14, x = 22, y = 84, s = S.name, n = s.length, at = f ? i0.selectionStart ?? n : n; text('Name', 18, 32, 14, { w: 2 }); text(`${n} of 14`, W - 18, 31, 11, { al: 'right', w: 1.7, col: n >= 14 ? P.red : P.on });
      const u = [], e = []; for (let i = 0; i < 14; i++) (i < n ? u : e).push([[x + i * cw + 2, 98], [x + (i + 1) * cw - 3, 98]]); beam(u, P.on, 3.4, 1, false); beam(e, P.on, 1.4, P.soft, false); if (f || blink(1)) { solid(box(x + Math.min(at, 13) * cw + 1, y - 26, cw - 4, 34), f ? P.red : P.on, f ? .9 : .55); }
      const fresh = clamp(1 - t.since(t.typed) * 4); [...s].forEach((k, i) => text(k, x + i * cw + 2 + (cw - 18) / 2, y, 22, { w: i === n - 1 ? 3 + fresh * 3 : 3, col: P.hi })); if (f) aim(12, 48, W - 24, 58, 13); end(c);
    },
    // forty minutes of water: one line across is one minute
    card(c, t) {
      start(c, t); const W = t.w, pl = D.played(), u = t.up(0, 900), hz = 78, bt = 184, tm = S.motion ? clock : 0, pt = (i, j) => { const z = j / 9, k = 1 / (1 + z * 2.1), x = W / 2 + (i / 40 - .5) * (W + 130) * k * 1.0, h = 5.5 * Math.sin(i * .42 + tm * 1.5 + j * .8) + 4 * Math.sin(i * .19 - tm * 1.05 + j * 1.3); return [x, hz + (bt - hz) * (k - .3226) / .6774 + h * k]; };
      c.save(); c.beginPath(); c.rect(10, 60, W - 20, 128); c.clip(); for (let j = 9; j >= 0; j--) { if (j > 9 * u) continue; beam([Array.from({ length: 41 }, (_, i) => pt(i, j))], P.on, mix(2, 1, j / 9), far(j / 9) * .85, false); }
      const m = pl.min; for (const past of [0, 1]) beam(Array.from({ length: 41 }, (_, i) => i).filter(i => (i <= m) == past).map(i => Array.from({ length: 10 }, (_, j) => pt(i, j))), P.on, past ? 2.4 : 1, past ? .95 : .3, false); c.restore();
      const a = pt(m, 9), b = pt(m, 4.5); beam([[[b[0], b[1]], [b[0], 62], [b[0] + 58, 62]]], P.red, 2.4); 
      text(S.name || 'No name', 18, 36, 19, { w: 2.8, col: P.hi }); text('Handpan and rain', 18, 56, 9.5, { w: 1.5 }); text(pl.text, b[0] + 64, 68, 13, { w: 2.1, col: P.red }); text('of 40 min', W - 18, 35, 10, { al: 'right', w: 1.6 }); end(c);
    },
    pan(c, t) {
      start(c, t); const W = t.w, h = t.h, { p } = HULL(W, h), u = t.up(0, 1000), wave = (x, y) => { let z = 0; if (S.motion) for (let i = 0; i < 9; i++) { const e = clock - S.hit[i]; if (e > 2.2) continue; const d = Math.hypot(x - FIELD[i].x, y - FIELD[i].y), g = d - e * 210; z += 26 * Math.exp(-e * 1.6) * Math.cos(g / 17) * Math.exp(-((g / 48) ** 2)); } return z; }, P3 = (x, y, up = 0) => p(x, y, dome(Math.hypot(x, y)) + wave(x, y) + up);
      const M = 32, rings = [58, 84, 124, 158, 176]; rings.forEach((r, k) => { if (k / 5 > u) return; beam([Array.from({ length: M + 1 }, (_, i) => P3(r * Math.cos(TAU * i / M), r * Math.sin(TAU * i / M)))], P.on, k === 4 ? 2.6 : 1.1, k === 4 ? 1 : .42, false); }); const ribs = []; for (let i = 0; i < M; i++) { const g = TAU * i / M; ribs.push(Array.from({ length: 7 }, (_, j) => { const r = mix(58, 176, j / 6 * u); return P3(r * Math.cos(g), r * Math.sin(g)); })); } beam(ribs, P.on, 1, .3, false);
      const low = Array.from({ length: 17 }, (_, i) => { const g = Math.PI * i / 16; return p(176 * Math.cos(g), 176 * Math.sin(g), -26); }); beam([low], P.on, 1.4, .6, false); beam(Array.from({ length: 9 }, (_, i) => { const g = Math.PI * i / 8, x = 176 * Math.cos(g), y = 176 * Math.sin(g); return [p(x, y, 0), p(x, y, -26)]; }), P.on, 1.2, .5, false);
      NOTES.forEach((n, i) => { const F0 = FIELD[i], e = clock - S.hit[i], k = S.motion ? Math.exp(-e * 2.2) : e < .3 ? 1 : 0, zz = dome(Math.hypot(F0.x, F0.y)) + 9 + k * 12, m = p(F0.x * (i ? .97 : 1), F0.y * (i ? .97 : 1), zz), o = Array.from({ length: 9 }, (_, j) => p(F0.x * (i ? .97 : 1) + F0.r * Math.cos(TAU * (j + .5) / 8), F0.y * (i ? .97 : 1) + F0.r * Math.sin(TAU * (j + .5) / 8), zz)); if (t.up(300 + i * 70, 500 + i * 70) < .5) return; solid(o, P.back, 1); if (k > .03) solid(o, P.red, k); beam([o], k > .15 ? P.red : P.on, 2.2 + k * 2, 1); const base = Array.from({ length: 9 }, (_, j) => P3(F0.x + F0.r * Math.cos(TAU * (j + .5) / 8), F0.y + F0.r * Math.sin(TAU * (j + .5) / 8))); beam([0, 1, 2, 3].map(j => [o[j], base[j]]), P.on, 1.2, .7, false);
        const z = i ? 17 : 24, fl = n[0].length > 1, w = wd(n[0][0], z), x = m[0] - w / 2 - 6 - (fl ? 3 : 0), y = m[1] + z / 2 - 4; text(n[0][0], x, y, z, { w: z / 7, col: P.hi, flat: 1 }); text(String(n[1]), x + w + (fl ? 8 : 5), y + 3, z * .55, { w: 1.6, col: P.hi }); if (fl) text('b', x + w + 2, y - z * .55, 9, { w: 1.5, keep: 1, col: P.hi }); text(n[2].toFixed(0), m[0], m[1] + (i ? 18 : 25), 7.5, { al: 'center', w: 1.35 }); if (t.focus === i) aim(m[0] - F0.r - 4, m[1] - F0.r * .85 - 2, F0.r * 2 + 8, F0.r * 1.7 + 6, 11); });
      text('D Kurd', 18, 32, 14, { w: 2 }); text(NOTES[S.last][2].toFixed(1) + ' Hz', W - 18, 32, 14, { al: 'right', w: 2.1, col: clock - S.hit[S.last] < .6 ? P.red : P.hi }); end(c);
    },
    // the far end of the shaft is where the finger is
    pad(c, t) {
      start(c, t); const W = t.w, [x, y, w, h] = t.p.zone, u = t.up(0, 800), px = x + w * t.a.x, py = y + h * (1 - t.a.y), lk = t.since(t.locked), hot = t.drag || lk < .7, bw = 25, bh = 19, out = box(x, y, w, h), inn = box(clamp(px, x + bw, x + w - bw) - bw, clamp(py, y + bh, y + h - bh) - bh, bw * 2, bh * 2), ph = S.motion ? S.beat / 2 % 1 : 0;
      for (let i = 0; i < 6; i++) { const z = (i + 1 - ph) / 6, k = clamp(1 - (1 / (1 + z * 4) - .2) / .8) * u; beam([lerp2(out, inn, k)], P.on, mix(2.2, 1, z), far(z) * .75, false); } const rl = []; for (let e = 0; e < 4; e++) for (const g of [0, 1 / 3, 2 / 3]) rl.push([[mix(out[e][0], out[e + 1][0], g), mix(out[e][1], out[e + 1][1], g)], [mix(inn[e][0], inn[e + 1][0], g), mix(inn[e][1], inn[e + 1][1], g)]]); beam(rl, P.on, 1.1, .5, false); beam([out], P.on, 2.6);
      solid(inn, P.back, 1); const col = hot ? P.red : P.hi; if (!(lk < .7 && Math.floor(lk * 10) % 2)) beam([inn], col, 3); beam([[[px - 7, py], [px + 7, py]], [[px, py - 7], [px, py + 7]]], col, 2.4, 1, false);
      beam([[[px, y + h + 4], [px, y + h + 13]], [[px - 6, y + h + 13], [px, y + h + 5], [px + 6, y + h + 13]], [[x + w + 4, py], [x + w + 13, py - 6], [x + w + 13, py + 6], [x + w + 4, py]]], P.red, 2.4, 1, false);
      const tk = []; for (let i = 0; i <= 22; i++) tk.push([[x + w * i / 22, y + h + 4], [x + w * i / 22, y + h + (i % 3 ? 7 : 10)]]); for (let i = 0; i <= 12; i++) tk.push([[x + w + 4, y + h * i / 12], [x + w + (i % 3 ? 7 : 10), y + h * i / 12]]); beam(tk, P.on, 1.3, .7, false); for (const [f, s] of [[100, '100'], [1000, '1k'], [10000, '10k']]) text(s, x + w * Math.log2(f / 80) / 7.32, y + h + 29, 9, { al: 'center', w: 1.5 });
      const z = D.hzText(); text('Filter', 18, 32, 14, { w: 2 }); text(z.join(' '), W - 18, 32, 15, { al: 'right', w: 2.3, col: P.hi }); text('Q' + D.q.toFixed(1), W / 2 - 4, 32, 11, { al: 'center', w: 1.7 }); if (t.focus === 0) aim(x - 6, y - 6, w + 12, h + 12, 18); end(c);
    },
    // a flat plate is silent, a block that stands sounds
    steps(c, t) {
      start(c, t); const W = t.w, g = GRID(W), st = D.step, fr = S.beat * 2 % 1, u = t.up(0, 900); VOICES.forEach((v, r) => { const y = g.y(r); text(v, 18, y - 9, 11, { w: 1.8 });
        beam(Array.from({ length: 9 }, (_, i) => [[g.x + i * g.w, y + g.h], [g.x + i * g.w + 9, y + g.h - 13]]), P.on, 1, .5, false); beam([[[g.x, y + g.h], [g.x + g.w * 8 * u, y + g.h]], [[g.x + 9, y + g.h - 13], [g.x + 9 + (g.w * 8 - 9) * u, y + g.h - 13]]], P.on, 1.4, .7, false);
        for (let i = 7; i >= 0; i--) { if (i / 8 > u) continue; const on = S.steps[r][i], now = S.motion && i === st, k = now ? 1 - fr : 0, tp = clamp(1 - t.since(t.at[r * 8 + i] ?? -99) * 4), x = g.x + i * g.w + 5, w = g.w - 14, d = 8, H0 = on ? 30 + k * 6 - tp * 8 : 0, b = y + g.h - 3; const col = now && on ? P.red : P.on;
          if (on) { const A = [x, b], B = [x + w, b], C1 = [x + w, b - H0], D1 = [x, b - H0], dx = d * .75, dy = d; solid([A, B, C1, D1], P.back, 1); solid([D1, C1, [C1[0] + dx, C1[1] - dy], [D1[0] + dx, D1[1] - dy]], P.back, 1); solid([B, [B[0] + dx, B[1] - dy], [C1[0] + dx, C1[1] - dy], C1], P.back, 1); solid([A, B, C1, D1], col, 1); solid([D1, C1, [C1[0] + dx, C1[1] - dy], [D1[0] + dx, D1[1] - dy]], col, .42); solid([B, [B[0] + dx, B[1] - dy], [C1[0] + dx, C1[1] - dy], C1], col, .2); beam([[A, B, C1, D1, A], [D1, [D1[0] + dx, D1[1] - dy], [C1[0] + dx, C1[1] - dy], C1], [[C1[0] + dx, C1[1] - dy], [B[0] + dx, B[1] - dy], B]], col, 1.8); }
          else beam([[[x + 3, b - 1], [x + w, b - 1], [x + w + 5, b - 8], [x + 8, b - 8], [x + 3, b - 1]]], now ? P.red : P.on, now ? 2 : 1.2, now ? 1 : .7, false); if (t.focus === r * 8 + i) aim(g.x + i * g.w + 1, y - 2, g.w - 2, g.h + 4, 9); } });
      const X = g.x + g.w * (S.beat * 2 % 8); beam([[[X, 22], [X, g.y(2) + g.h + 10]]], P.red, 2, .9, false); beam([[[X - 7, 14], [X + 7, 14], [X, 23], [X - 7, 14]]], P.red, 2.6, 1, false); for (let i = 0; i < 4; i++) text(String(i + 1), g.x + g.w * (i * 2) + g.w / 2, t.h - 24, 11, { al: 'center', w: 1.8, col: Math.floor(S.beat % 4) === i ? P.hi : P.on }); end(c);
    },
  };
  const GRID = W => { const w = Math.min(46, (W - (W > 360 ? 12 : 0)) / 8); return { x: (W - w * 8) / 2, w, h: 54, y: r => 54 + r * 100 }; };
  const place = {
    dial: W => ({ ctl: [[W / 2 - 150, 34, 300, 300]], zone: [W / 2 - 150, 34, 300, 300] }), buttons: W => ({ ctl: [[12, 14, W - 136, 168], [W - 114, 58, 102, 80]] }), switches: W => ({ ctl: [[6, 20, W / 2 - 10, 92], [W / 2 + 4, 20, W / 2 - 10, 92]] }), slider: W => ({ ctl: [[22 - 13, 66, W - 18, 60]] }),
    tabs: W => { const w = (W - 32) / 3; return { ctl: [0, 1, 2].map(i => [16 + i * w, 12, w, 50]) }; }, input: W => ({ ctl: [[14, 48, W - 28, 56]] }), card: () => ({}),
    pan: (W, h) => { const { p, s } = HULL(W, h); return { ctl: FIELD.map(f => { const m = p(f.x, f.y, dome(Math.hypot(f.x, f.y)) + 7), r = f.r * s; return [m[0] - r, m[1] - r * .92, r * 2, r * 1.84]; }) }; },
    pad: W => ({ zone: [18, 48, W - 54, 228], ctl: [[18, 48, W - 54, 228]] }), steps: W => { const g = GRID(W), o = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) o.push([g.x + i * g.w, g.y(r), g.w, g.h]); return { ctl: o }; },
  };
  for (const k in draw) { const d = draw[k]; draw[k] = (c, t, dt) => { d(c, t, dt); if (t.flick < 1) { c.globalCompositeOperation = 'destination-out'; c.globalAlpha = 1 - t.flick; c.fillRect(0, 0, t.w, t.h); c.globalCompositeOperation = 'source-over'; } }; }
  return { name: 'Tube', rest: 12, dpr: 3, draw, place, mode: m => { P = m === 'day' ? DAY : NIGHT; } };
})();
