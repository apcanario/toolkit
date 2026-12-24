// Direction 1: one centre, thin rings at different depths. A ring is a value, a tick is a step, a bracket is the focus.
'use strict';
// on: what is at rest. val: a value. live: under the hand, or running. state: a thing that is on. beat: the clock. warn: too much, always with a sign and a word
const RING = (NIGHT, DAY) => {
  const TX = .3, TY = -.27; // every ring lies in one plane
  let P = NIGHT;
  const FACE = '"Look Saira", "Saira", "DIN Alternate", sans-serif', A0 = Math.PI * .75, SW = Math.PI * 1.5;
  // ---- drawing ----
  const pen = (c, col, a, w) => { c.strokeStyle = col; c.globalAlpha = a; c.lineWidth = w; };
  const seg = (c, p, pts) => { c.beginPath(); pts.forEach((q, i) => { const s = p(...q); i ? c.lineTo(s[0], s[1]) : c.moveTo(s[0], s[1]); }); c.stroke(); };
  function eye(cx, cy, tx, ty) { const f = 760, sx = Math.sin(tx), kx = Math.cos(tx), sy = Math.sin(ty), ky = Math.cos(ty);
    return (x, y, z = 0) => { const X = x * ky + z * sy, Z = z * ky - x * sy, Y = y * kx - Z * sx, W = y * sx + Z * kx, k = f / (f - W); return [cx + X * k, cy + Y * k, k]; }; }
  function arc(c, p, r, a, b, z = 0) { if (b <= a) return; const n = Math.max(2, Math.ceil((b - a) * r / 5)); c.beginPath(); for (let i = 0; i <= n; i++) { const g = a + (b - a) * i / n, s = p(r * Math.cos(g), r * Math.sin(g), z); i ? c.lineTo(s[0], s[1]) : c.moveTo(s[0], s[1]); } c.stroke(); }
  function band(c, p, r0, r1, a, b, z = 0) { if (b <= a) return; const n = Math.max(2, Math.ceil((b - a) * r1 / 6)); c.beginPath(); for (let i = 0; i <= n; i++) { const g = a + (b - a) * i / n; c.lineTo(...p(r1 * Math.cos(g), r1 * Math.sin(g), z).slice(0, 2)); } for (let i = n; i >= 0; i--) { const g = a + (b - a) * i / n; c.lineTo(...p(r0 * Math.cos(g), r0 * Math.sin(g), z).slice(0, 2)); } c.closePath(); c.fill(); }
  const spoke = (c, p, g, r0, r1, z = 0) => { const a = p(r0 * Math.cos(g), r0 * Math.sin(g), z), b = p(r1 * Math.cos(g), r1 * Math.sin(g), z); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); };
  function word(c, s, x, y, size, o = {}) { c.font = `${o.w || 500} ${size}px ${FACE}`; c.letterSpacing = (o.sp ?? (size < 16 ? 1.1 : 0)) + 'px'; c.textAlign = o.al || 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = o.col || P.text; c.globalAlpha = o.a ?? 1;
    if (o.al === 'center') x += (o.sp ?? (size < 16 ? 1.1 : 0)) / 2; c.fillText(o.keep ? s : s.toUpperCase(), x, y); const w = c.measureText(o.keep ? s : s.toUpperCase()).width; c.letterSpacing = '0px'; return w; }
  // what stands in a ring lies in its plane
  const lie = (c, o, [a, b], fn) => { c.save(); c.translate(o[0], o[1]); c.transform(Math.cos(b), Math.sin(b) * Math.sin(a), 0, Math.cos(a), 0, 0); fn(); c.restore(); };
  // a line from a point on a ring to its words: a dot, an elbow, a level line
  function lead(c, from, bend, to, u, col = P.on) { if (u <= 0) return; pen(c, col, P.soft + .25, 1); const d1 = Math.hypot(bend[0] - from[0], bend[1] - from[1]), d2 = Math.abs(to - bend[0]), g = u * (d1 + d2); c.beginPath(); c.moveTo(...from);
    const f = clamp(g / d1); c.lineTo(mix(from[0], bend[0], f), mix(from[1], bend[1], f)); if (g > d1) c.lineTo(mix(bend[0], to, (g - d1) / d2), bend[1]); c.stroke(); c.fillStyle = col; c.globalAlpha = 1; c.beginPath(); c.arc(...from, 2.2, 0, TAU); c.fill(); }
  // four corners that hold what has the focus
  function hold(c, x, y, w, h, n, u = 1, col = P.focus) { const g = (1 - u) * 14; x -= g; y -= g; w += g * 2; h += g * 2; pen(c, col, u, 2); c.beginPath(); for (const [a, b, dx, dy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) { c.moveTo(a + dx * n, b); c.lineTo(a, b); c.lineTo(a, b + dy * n); } c.stroke(); }
  function begin(c, t) { c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, t.w, t.h); c.globalCompositeOperation = P.blend; c.lineCap = 'butt'; c.lineJoin = 'round'; }
  // the set of rings leans, and leans a little more to the finger
  function lean(t, tx, ty, dt) { if ('buttons switches input'.includes(t.kind)) { tx *= .45; ty *= .45; } // a small ring stands nearly straight
    const s = S.motion ? 1 : 0, wx = tx + s * .035 * Math.sin(clock * .5 + 1), wy = ty + s * .06 * Math.sin(clock * .37) + (t.nudge || 0); return [wx, wy]; }
  const beatUp = (n, at) => { const d = (S.beat * n - at) % 1; return S.motion ? Math.max(0, 1 - d * 1.6) : 0; };
  const spark = (c, x, y, r, a, col) => { if (!P.glow) { if (P.lens) return; c.fillStyle = P.ink; c.globalAlpha = Math.min(.42, a + .12); c.beginPath(); c.arc(x, y, r > 100 ? r : r * .62, 0, TAU); c.fill(); return; } const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'transparent'); c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  const halo = (c, col, w, k, path) => { if (P.glow) for (const [m, a] of [[3, .15], [8, .08], [15, .04]]) { pen(c, col, a * k, w + m); path(); } };
  const lens = (c, p, r, z) => { if (!P.lens) return; const m = c.globalCompositeOperation; c.globalCompositeOperation = 'source-over'; c.fillStyle = P.lens; c.globalAlpha = 1; c.beginPath(); for (let i = 0; i < 60; i++) c.lineTo(...p(r * Math.cos(TAU * i / 60), r * Math.sin(TAU * i / 60), z).slice(0, 2)); c.fill(); c.globalCompositeOperation = m; }, IN = () => P.lens ? '#ffffff' : P.hi;
  function heavy(c, p, r, w, a, b, z, col = P.val) { halo(c, col, w, 1, () => arc(c, p, r, a, b, z)); pen(c, col, 1, w); arc(c, p, r, a, b, z); }
  // words that run along a ring
  function curve(c, p, s, r, mid, size, col, a) { c.font = `600 ${size}px ${FACE}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.globalAlpha = a; const up = Math.sin(mid) < .3, sp = 1.6, ws = [...s].map(k => c.measureText(k).width + sp), all = ws.reduce((x, y) => x + y, 0); let g = mid - (up ? 1 : -1) * all / 2 / r; [...s].forEach((k, i) => { const h = (up ? 1 : -1) * ws[i] / r, q = p(r * Math.cos(g + h / 2), r * Math.sin(g + h / 2), 0); c.save(); c.translate(q[0], q[1]); c.rotate(g + h / 2 + (up ? Math.PI / 2 : -Math.PI / 2)); c.fillText(k, 0, 0); c.restore(); g += h; }); return all / r; }
  const PACE = [[40, 60, 'LARGO'], [60, 76, 'ADAGIO'], [76, 108, 'ANDANTE'], [108, 120, 'MOD.'], [120, 168, 'ALLEGRO'], [168, 200, 'PRESTO']];

  // a warning has its own sign and its word, not only its colour
  function sign(c, x, y, s) { const m = c.globalCompositeOperation; c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.fillStyle = P.sign || P.warn; c.beginPath(); c.moveTo(x + 9, y - 14); c.lineTo(x + 19, y + 3); c.lineTo(x - 1, y + 3); c.closePath(); c.fill(); if (P.lens) { pen(c, P.hi, 1, 1.4); c.stroke(); } c.fillStyle = '#100c00'; c.fillRect(x + 8, y - 8, 2, 6); c.fillRect(x + 8, y - 1, 2, 2); c.globalCompositeOperation = m; word(c, s, x + 25, y + 2, 15, { col: P.warn, w: 600 }); }

  const draw = {
    dial(c, t, dt) {
      begin(c, t); const W = t.w, cx = W / 2, cy = 188, f = (t.a.tempo - 40) / 160, u = t.up(0, 900), v = A0 + SW * f * t.up(300, 1000), pr = t.press[0], now = t.a.tempo;
      t.nudge = mix(t.nudge || 0, t.drag ? clamp((t.dir || 0) * 6, -.35, .35) : 0, .12); if (t.drag) t.dir *= .9;
      const [tx, ty] = lean(t, TX, TY, dt), sp = t.up(100, 1100) * (.5 + pr * .4), p = eye(cx, cy, tx, ty), z = k => k * sp, up = -Math.PI / 2;
      spark(c, cx, cy, 130, .3 + pr * .2, P.light);
      // the names of the tempo: six pieces of one ring, each as long as its range
      for (const [a, b, name] of PACE) { const g0 = A0 + SW * (a - 40) / 160 + .018, g1 = A0 + SW * (b - 40) / 160 - .018, on = now >= a && now < b + (b === 200), m = (g0 + g1) / 2; if (g0 > A0 + SW * u) continue; if (on) { const h = (name.length * 9.6 + 12) / 172 / 2; pen(c, P.on, .9, 1.4); arc(c, p, 172, g0, m - h); arc(c, p, 172, m + h, g1); curve(c, p, name, 172, m, 12, P.hi, u); } else { pen(c, P.on, P.soft, 1); arc(c, p, 172, g0, g1); } }
      // the scale: one tick is two beats per minute
      const n = Math.round(80 * u); pen(c, P.on, .6, 1); c.beginPath(); for (let i = 0; i <= n; i++) if (i % 10) spoke(c, p, A0 + SW * i / 80, 136, i % 5 ? 141 : 144); c.stroke();
      pen(c, P.hi, .95, 1.6); c.beginPath(); for (let i = 0; i <= n; i += 10) spoke(c, p, A0 + SW * i / 80, 136, 147); c.stroke();
      for (let i = 0; i <= n; i += 10) { const g = A0 + SW * i / 80, q = p(157 * Math.cos(g), 157 * Math.sin(g)), near = Math.abs(i / 80 - f) < .045; lie(c, q, [tx, ty], () => word(c, String(40 + i * 2), 0, 4, 11.5, { al: 'center', sp: 0, a: near ? 0 : 1 })); }
      // the value: the only heavy line, one bar for each tick that it has passed
      pen(c, P.on, .55, 1); arc(c, p, 116, A0, A0 + SW * u, z(20));
      halo(c, P.val, 10, 1.1, () => arc(c, p, 124, A0, v, z(20))); c.fillStyle = P.val; for (let i = 0; i < 80 * f; i++) { const g = A0 + SW * i / 80, e = Math.min(v, g + SW / 80 - .014); if (e > g && g < v) { c.globalAlpha = .55 + .45 * i / (80 * f); band(c, p, 119, 129, g, e, z(20)); } }
      // one turn is one bar, and the four beats of it
      const bar = (S.beat / 4) % 1; for (let i = 0; i < 4; i++) { const g = up + TAU * i / 4, b = Math.floor(S.beat % 4) === i ? beatUp(1, 0) : 0; if (b > .02) { pen(c, P.beat, b, 3); arc(c, p, 104, g + .05, g + (TAU / 4 - .05) * u, z(50)); } } pen(c, P.beat, 1, 3); arc(c, p, 98, up, up + TAU * bar * u, z(50));
      lens(c, p, 79, z(80));
      // sixteen steps, the bright one walks
      const st = Math.floor(S.beat * 4) % 16; for (let i = 0; i < 16 * u; i++) { const g = up + TAU * i / 16; c.fillStyle = i === st ? P.beat : P.on; c.globalAlpha = i === st ? 1 : i % 4 ? .3 : .65; band(c, p, 84, i === st ? 92 : 89, g + .03, g + TAU / 16 - .03, z(80)); }
      // the pointer
      const m = [[131, 0], [146, -.045], [146, .045]].map(([r, d]) => p(r * Math.cos(v + d), r * Math.sin(v + d), z(20))); c.globalCompositeOperation = 'source-over'; c.fillStyle = pr ? P.live : P.hi; c.globalAlpha = u; c.beginPath(); m.forEach(q => c.lineTo(q[0], q[1])); c.fill(); c.globalCompositeOperation = P.blend;
      pen(c, pr ? P.live : P.hi, u, 1.6); c.beginPath(); spoke(c, p, v, 110, 132, z(20)); c.stroke();
      const o = p(0, 0, z(100)), big = Math.round(mix(40, now, t.up(300, 1000))); c.globalCompositeOperation = P.lens ? 'source-over' : P.blend; lie(c, o, [tx, ty], () => { word(c, String(big), 0, 24, 78, { al: 'center', w: P.lens ? 300 : 250, col: IN(), sp: -1.5, a: t.up(250, 500) }); word(c, 'bpm', 0, 45, 13, { al: 'center', col: P.lens ? '#ffffff' : P.text }); }); c.globalCompositeOperation = P.blend;
      // each line goes from its ring to its number
      const k = t.up(700, 1150), at = (r, g, zz) => p(r * Math.cos(g), r * Math.sin(g), z(zz)).slice(0, 2);
      word(c, 'Tempo', 14, 30, 19, { col: P.hi, sp: .6 });
      const tag = (from, x, al, y, a, b) => { const e = x + (al === 'right' ? -44 : 44); lead(c, from, [e, y], x, k); word(c, a, x, y - 6, 11, { a: k, al }); word(c, b, x, y + 18, 17, { a: k, col: P.hi, keep: 1, al, sp: .2 }); };
      tag(at(98, 1.92, 50), 14, 'left', 342, 'Beat', Math.round(D.beatMs) + ' ms'); tag(at(98, 1.22, 50), W - 14, 'right', 342, 'Bar', D.bar.toFixed(2) + ' s');
      if (t.focus === 0) hold(c, cx - 180, 4, 360, t.h - 8, 18);
    },
    buttons(c, t, dt) {
      begin(c, t); const pr = t.press, u = t.up(0, 700), run = S.run >= 0, g = run ? clamp((S.beat - S.run) / 16) : 0, X = 88, Y = 98, [tx, ty] = lean(t, TX, TY, dt), p = eye(X, Y, tx, ty);
      const push = 1 - pr[0], z = 14 * push * u, GO = P.run || P.live, col = run ? GO : P.state;
      pen(c, P.on, P.faint, 1); arc(c, p, 78, 0, TAU * u, -12 * push);
      for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + TAU * i / 16, gap = i % 4 === 0 ? .06 : .025, on = i < g * 16; pen(c, on ? GO : run ? P.on : P.state, on ? 1 : run ? .35 : .9, on || !run ? 6 : 2); arc(c, p, 62, a + gap, a + TAU / 16 * u - .025, 0); }
      if (!run || g > 0) halo(c, col, 6, 1 + pr[0], () => arc(c, p, 62, -Math.PI / 2, -Math.PI / 2 + TAU * (run ? g : u), 0));
      pen(c, col, .8, 1.2); arc(c, p, 48, 0, TAU * u, z); 
      const o = p(0, 0, z); spark(c, o[0], o[1], 60, .3 + pr[0] * .6, P.light); lens(c, p, 47, z); c.globalCompositeOperation = P.lens ? 'source-over' : P.blend;
      c.fillStyle = pr[0] ? P.lens ? P.pale : P.live : IN(); lie(c, o, [tx, ty], () => { c.globalAlpha = u; c.beginPath(); if (run) c.rect(-11, -11, 22, 22); else { c.moveTo(-11, -17); c.lineTo(19, 0); c.lineTo(-11, 17); } c.fill(); }); c.globalCompositeOperation = P.blend;
      if (pr[0]) { pen(c, P.hi, pr[0] * .7, 1.5); arc(c, p, 62 + (1 - pr[0]) * 40, 0, TAU, 0); }
      const k = t.up(350, 800), W = t.w, s = p(78 * Math.cos(-.7), 78 * Math.sin(-.7), -12 * push); lead(c, s.slice(0, 2), [s[0] + 22, 54], W - 14, k, run ? GO : P.on);
      word(c, run ? 'Stop' : 'Start', s[0] + 30, 44, 32, { w: 400, col: P.hi, a: k, sp: 1 }); word(c, run ? `Bar ${Math.min(4, Math.floor(g * 4) + 1)} of 4` : `4 bars   ${(D.bar * 4).toFixed(1)} s`, s[0] + 30, 74, 13, { a: k, col: run ? GO : P.text });
      // the second button: one hair ring
      const x = s[0] + 52, y = 138, off = !D.lit && !S.undo, q = eye(x, y, tx, ty), d = clamp(D.lit / 24); pen(c, P.on, off ? .3 : .85, 1.3); arc(c, q, 22 - pr[1] * 4, 0, TAU * u, 0); pen(c, P.hi, off ? .3 : 1, 1.8); const e = 6; lie(c, [x, y], [tx, ty], () => { c.beginPath(); if (S.undo) { c.arc(0, 0, 7, -2.6, 1.8); c.moveTo(-10.5, -8); c.lineTo(-5.5, -3.5); c.lineTo(-11, .5); } else { c.moveTo(-e, -e); c.lineTo(e, e); c.moveTo(e, -e); c.lineTo(-e, e); } c.stroke(); });
      if (pr[1]) { pen(c, P.hi, pr[1], 1.2); arc(c, q, 22 + (1 - pr[1]) * 18, 0, TAU, 0); }
      lead(c, [x + 22, y], [x + 28, y], W - 14, k); word(c, S.undo ? 'Undo' : 'Clear', x + 36, y - 8, 17, { w: 400, col: P.hi, a: k, sp: .8 }); word(c, S.undo ? 'the steps' : D.lit + ' steps', x + 36, y + 18, 11.5, { a: k });
      if (t.focus === 0) hold(c, 4, 12, 168, 172, 14); if (t.focus === 1) hold(c, x - 32, y - 32, W - x + 22, 64, 10);
    },
    switches(c, t, dt) {
      begin(c, t); ['motion', 'sound'].forEach((k, i) => { const W = t.w / 2, x = 50 + i * W, y = 66, f = 'sw' + i; t[f] = !S.motion ? +S[k] : mix(t[f] ?? 0, +S[k], 1 - Math.exp(-dt * 16)); const o = t[f], u = t.up(i * 120, 600 + i * 120), pr = t.press[i], [tx, ty] = lean(t, TX, TY, dt), p = eye(x, y, tx, ty);
        // two halves: apart is off, closed round a core is on
        const half = mix(.95, Math.PI / 2 - .1, o) * u, turn = mix(Math.PI / 2, 0, o) + .5 + pr * .4; pen(c, P.on, P.faint, 1); arc(c, p, 40, 0, TAU * u, -8);
        for (const v of [0, Math.PI]) { const a = turn + Math.PI / 2 + v; if (o > .1) halo(c, P.state, 5, o, () => arc(c, p, 28, a - half, a + half, 0)); pen(c, o > .5 ? P.state : P.on, mix(.75, 1, o), mix(2, 5.5, o)); arc(c, p, 28, a - half, a + half, 0); }
        const m = p(0, 0, 8); if (o > .02) { spark(c, m[0], m[1], 34, o * .6, P.state); c.fillStyle = P.lens ? P.state : P.hi; c.globalAlpha = 1; lie(c, m, [tx, ty], () => { c.beginPath(); c.arc(0, 0, 10 * o, 0, TAU); c.fill(); }); }
        pen(c, P.on, .8, 1.2); arc(c, p, 14, 0, TAU, 8);
        const a = t.up(300, 700); lead(c, [x + 40, y], [x + 46, y], (i + 1) * W - 14, a); word(c, k, x + 50, y - 9, 17, { w: 400, col: P.hi, a, sp: .8 }); word(c, S[k] ? 'On' : 'Off', x + 50, y + 21, 13, { a, col: S[k] ? P.hi : P.text });
        if (t.focus === i) hold(c, i * W + 4, 10, W - 8, 112, 12); });
    },
    // a slider is a short piece of a very large ring
    slider(c, t, dt) {
      begin(c, t); const W = t.w, R = 430, cx = W / 2, top = 84, u = t.up(0, 800), f = (t.a.level + 48) / 54, x0 = 28, x1 = W - 28, Y = (x, r = 0) => top + R - Math.sqrt((R + r) ** 2 - (x - cx) ** 2), X = k => mix(x0, x1, k), pr = t.press[0];
      const line = (a, b, r, w, col, al) => { if (b <= a) return; pen(c, col, al, w); c.beginPath(); for (let i = 0; i <= 40; i++) { const x = mix(a, b, i / 40); i ? c.lineTo(x, Y(x, r)) : c.moveTo(x, Y(x, r)); } c.stroke(); };
      const rad = (x, r0, r1) => { const k = (x - cx) / R; c.moveTo(x + k * r0, Y(x, 0) - r0 * Math.sqrt(1 - k * k)); c.lineTo(x + k * r1, Y(x, 0) - r1 * Math.sqrt(1 - k * k)); };
      pen(c, P.on, P.soft, 1); c.beginPath(); for (let i = 0; i <= 54 * u; i++) if (i % 6) rad(X(i / 54), -16, -21); c.stroke(); pen(c, P.hi, .95, 1.5); c.beginPath(); for (let i = 0; i <= 54 * u; i += 6) rad(X(i / 54), -15, -26); c.stroke();
      for (let i = 0; i <= 54 * u; i += 12) { const x = X(i / 54), k = (x - cx) / R; word(c, String(i - 48).replace('-', '−'), x - k * 40, Y(x) + 42, 11, { al: 'center', sp: 0 }); }
      const a = mix(x0, x1, f * t.up(200, 900)), warm = S.level > 0; line(x0, mix(x0, x1, u), 6, 1, P.on, P.soft); line(x0, mix(x0, x1, u), -6, 1, P.on, P.soft); if (P.glow) for (const [m, k] of [[3, .15], [8, .08], [15, .04]]) line(x0, a, 0, 6 + m, P.val, k); for (let i = 0; i < f * 54; i++) line(X(i / 54) + .7, Math.min(a, X((i + 1) / 54) - .7), 0, 7, P.val, .55 + .45 * i / (f * 54)); const z0 = X(48 / 54); if (a > z0) line(z0, a, 0, 7, P.warn, 1);
      for (let i = 0; i < 6; i++) line(X((48 + i) / 54) + 1, X((48.55 + i) / 54), 12, 4, P.warn, u); // the last 6 dB are too loud
      line(x0, mix(x0, x1, u), 14, 1, P.on, P.faint); line(x0, mix(x0, x1, u), 22, 1, P.on, P.faint * .7);
      const y = Y(a), r = 19 + pr * 5; c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.fillStyle = P.ink; c.beginPath(); c.arc(a, y, r - 1, 0, TAU); c.fill(); c.globalCompositeOperation = P.blend; pen(c, pr ? P.live : P.hi, 1, 2.2); for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(a, y, r, i * TAU / 4 + .25 + pr * .8, (i + 1) * TAU / 4 - .25 + pr * .8); c.stroke(); } c.fillStyle = pr ? P.live : P.hi; c.beginPath(); c.arc(a, y, 4, 0, TAU); c.fill();
      const right = a > W * .56, k = t.up(500, 1000), tx = right ? -1 : 1, by = 44, bx = a + tx * (y - r - by) * .7; pen(c, warm ? P.warn : P.on, .9, 1.1); c.beginPath(); c.moveTo(a, y - r); c.lineTo(bx, by); c.lineTo(mix(bx, bx + tx * 116, k), by); c.stroke();
      word(c, (S.level > 0 ? '+' : S.level < 0 ? '−' : '') + Math.abs(Math.round(t.a.level)) + ' dB', bx + tx * 8, by - 9, 28, { w: 300, al: right ? 'right' : 'left', col: P.hi, a: k, keep: 1 }); word(c, 'Level', right ? 14 : W - 14, 30, 19, { col: P.hi, al: right ? 'left' : 'right', sp: .6 }); if (warm) sign(c, 15, 60, 'Loud');
      if (t.focus === 0) hold(c, 6, 56, W - 12, 100, 14);
    },
    tabs(c, t, dt) {
      begin(c, t); const W = t.w, u = t.up(0, 700), s = clamp(t.since(t.turned) / .45), w = S.motion ? ease(s) : 1, R = 560, cx = W / 2, Y = (x, r) => 46 - R + Math.sqrt((R + r) ** 2 - (x - cx) ** 2);
      t.tab = S.motion ? mix(t.tab ?? S.tab, S.tab, 1 - Math.exp(-dt * 18)) : S.tab; const w3 = (W - 28) / 3;
      ['Day', 'Week', 'Year'].forEach((n, i) => { const a = 14 + i * w3 + 4, b = a + w3 - 8, on = clamp(1 - Math.abs(t.tab - i)); const run = (r, wd, al, col) => { pen(c, col, al, wd); c.beginPath(); for (let k = 0; k <= 14; k++) { const x = mix(a, mix(a, b, u), k / 14); k ? c.lineTo(x, Y(x, r)) : c.moveTo(x, Y(x, r)); } c.stroke(); };
        run(-28, 1, P.soft, P.on); if (on > .02) { if (P.glow) for (const [m, k] of [[3, .15], [8, .08], [15, .04]]) run(12, 6 + m, k * on, P.on); run(12, 2 + on * 4, on, P.on); } run(12, 1.2, .8, P.on); word(c, n, (a + b) / 2, Y((a + b) / 2, 0) - 1, 19, { al: 'center', w: on > .5 ? 550 : 350, col: on > .5 ? P.hi : P.text, sp: 1 });
        if (t.press[i]) { run(12, 9, t.press[i] * .6, P.hi); } });
      // one ring is one day, one week or one year; the hand is now
      const pl = D.plan(), X = 98, V = 172, [tx, ty] = lean(t, TX, TY, dt), p = eye(X, V, tx, ty), z = 14 * w, A = -Math.PI / 2, from = [14 + (t.tab + .5) * w3, Y(14 + (t.tab + .5) * w3, 12)], turn = (1 - w) * 1.2;
      pen(c, P.on, .75, 1.1); c.beginPath(); c.moveTo(...from); const el = p(0, -78, 0); c.lineTo(from[0], 78); c.lineTo(el[0] + (from[0] > el[0] ? 12 : from[0] < el[0] ? -12 : 0), 78); c.lineTo(el[0], el[1]); c.stroke();
      pen(c, P.on, P.soft, 1); c.beginPath(); for (let i = 0; i < pl.parts; i++) spoke(c, p, A + TAU * i / pl.parts + turn, i % pl.big ? 72 : 66, 78, 0); c.stroke(); pen(c, P.on, P.soft, 1); arc(c, p, 78, A, A + TAU * w, 0); heavy(c, p, 60, 6, A, A + TAU * pl.at * w, z);
      pl.marks.forEach((m, i) => { const q = p(78 * Math.cos(A + TAU * m), 78 * Math.sin(A + TAU * m), 0), nx = i === pl.next; c.globalAlpha = w; c.fillStyle = nx ? P.beat2 || P.live : P.hi; c.beginPath(); c.arc(q[0], q[1], nx ? 5 : 3.4, 0, TAU); c.fill(); if (nx) { pen(c, P.live, w, 1.4); c.beginPath(); c.arc(q[0], q[1], 9, 0, TAU); c.stroke(); } });
      pen(c, P.hi, 1, 1.6); c.beginPath(); spoke(c, p, A + TAU * pl.at * w, 52, 84, z); c.stroke(); const o = p(0, 0, z * 1.6); lie(c, o, [tx, ty], () => { word(c, pl.now, 0, 6, S.tab === 2 ? 30 : 26, { al: 'center', w: 300, col: P.hi, sp: 0 }); word(c, pl.unit, 0, 22, 11, { al: 'center' }); });
      pl.rows.forEach((r, i) => { const y = 128 + i * 42, k = clamp(w * 1.6 - i * .2) * t.up(500, 900), nx = i === pl.next, x = 204, col = nx ? P.live : P.on; pen(c, col, nx ? 1 : P.soft, 1); c.beginPath(); c.moveTo(x, y + 10); c.lineTo(mix(x, W - 14, k), y + 10); c.stroke(); word(c, r[0], x, y + 2, 15, { col: nx ? P.live : P.text, a: k, sp: .4 }); word(c, r[1], W - 14, y + 2, 17, { al: 'right', w: 400, col: nx ? P.beat2 || P.live : P.hi, a: k, keep: 1, sp: .2 }); });
      if (t.focus >= 0) hold(c, 14 + t.focus * w3 + 2, 12, w3 - 4, 50, 10);
    },
    input(c, t, dt) {
      begin(c, t); const W = t.w, u = t.up(0, 700), f = document.activeElement === t.ctl[0], n = S.name.length, X = 40, Y = 66, le = lean(t, TX, TY, dt), q = eye(X, Y, ...le), full = n >= 14, col = full ? P.live : P.on, x0 = 92, x1 = W - 14; t.foc = S.motion ? mix(t.foc ?? 0, +f, 1 - Math.exp(-dt * 18)) : +f;
      for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + TAU * i / 14, on = i < n, h = on && i === n - 1 ? clamp(1 - t.since(t.typed) * 3) : 0; pen(c, h > 0 ? P.hi : col, on ? 1 : P.soft, on ? 4.5 + h * 6 : 1.2); arc(c, q, 26, a + .06, a + (TAU / 14 - .06) * u, 0); } pen(c, f ? P.live : P.on, .8, 1); c.beginPath(); for (let i = 0; i < 4; i++) spoke(c, q, i * TAU / 4, 32, 41); c.stroke(); c.fillStyle = f ? P.live : P.hi; c.globalAlpha = 1; lie(c, [X, Y], le, () => { c.beginPath(); c.arc(0, 0, 5, 0, TAU); c.fill(); });
      const k = t.up(250, 750), b = q(41, 0); word(c, 'Name', x0 + 2, 27, 13, { a: k }); hold(c, x0 - 6 + t.foc * 2, 37 + t.foc * 2, x1 - x0 + 6 - t.foc * 4, 58 - t.foc * 4, 13, 1, f ? P.live : P.on); lead(c, b.slice(0, 2), [x0 - 8, Y], x0 - 7, k, f ? P.live : P.on);
    },
    card(c, t, dt) {
      begin(c, t); const W = t.w, pl = D.played(), u = t.up(0, 800), X = W - 92, Y = 100, le = lean(t, TX, TY, dt), p = eye(X, Y, ...le), A = -Math.PI / 2; pen(c, P.on, P.faint, 1); arc(c, p, 84, A, A + TAU * u, -12);
      for (let i = 0; i < 40 * u; i++) { const a = A + TAU * i / 40, on = i < Math.floor(pl.min), now = i === Math.floor(pl.min); pen(c, now ? P.live : P.on, on || now ? 1 : P.soft, on || now ? 4.5 : 1.2); c.beginPath(); spoke(c, p, a + .04, on || now ? 58 : 64, 72, 0); c.stroke(); }
      const b = pl.s % 60 / 60; pen(c, P.hi, .9, 1.6); arc(c, p, 48, A, A + TAU * b * u, 12); pen(c, P.on, P.soft, 1); arc(c, p, 48, A, A + TAU * u, 12); halo(c, P.on, 12, .8, () => arc(c, p, 65, A, A + TAU * pl.min / 40 * u, 0)); const o = p(0, 0, 18); lie(c, o, le, () => word(c, pl.text, 0, 9, 26, { al: 'center', w: 300, col: P.hi, sp: 0 }));
      const k = t.up(400, 900), s = p(84 * Math.cos(-2.5), 84 * Math.sin(-2.5), -12); word(c, S.name || 'No name', 14, 48, 27, { w: 350, col: P.hi, a: k, keep: 1 }); lead(c, s.slice(0, 2), [s[0] - 8, 60], 14, k); word(c, 'Handpan and rain', 14, 84, 15, { keep: 1, sp: .2, a: k }); 
      const e = p(72 * Math.cos(2.5), 72 * Math.sin(2.5), 0); lead(c, e.slice(0, 2), [e[0] - 14, 148], 14, k); word(c, pl.left + ' min', 14, 138, 21, { w: 350, col: P.hi, a: k, keep: 1 }); word(c, 'to the end, of 40', 14, 168, 13, { a: k, keep: 1, sp: .3 });
    },
    pan(c, t, dt) {
      begin(c, t); const W = t.w, cx = W / 2, cy = t.h / 2 + 10, [tx, ty] = lean(t, TX, TY, dt), p = eye(cx, cy, tx, ty), u = t.up(0, 900), dome = r => 56 * (1 - (r / 178) ** 2) * u;
      if (P.glow) spark(c, cx, cy - 10, 130, .22, P.light); else if (!P.lens) spark(c, ...p(0, 0, 0).slice(0, 2), 168, 0, '#fff');
      pen(c, P.on, .7, 1); arc(c, p, 169, 0, TAU * u, 0); 
      const at = PANAT(cx, cy, W); pen(c, P.on, .5, 1); c.beginPath(); for (let i = 1; i < 9; i++) { const a = p(...at[0].q), b = p(...at[i].q), d = Math.hypot(b[0] - a[0], b[1] - a[1]); c.moveTo(mix(a[0], b[0], at[0].r / d), mix(a[1], b[1], at[0].r / d)); c.lineTo(mix(b[0], a[0], at[i].r / d), mix(b[1], a[1], at[i].r / d)); } c.stroke(); // each note hangs on the low one
      // the edge is a ruler of pitch: one long tick for each half tone of two octaves, the mark is the last note
      const semi = f => 12 * Math.log2(f / 146.83), sg = k => -Math.PI / 2 + TAU * k / 24; for (let k = 0; k < 24 * u; k++) { const on = NOTES.some(n => Math.round(semi(n[2])) === k); pen(c, on ? P.hi : P.on, on ? 1 : P.soft, on ? 2.4 : 1); c.beginPath(); spoke(c, p, sg(k), on ? 158 : 163, 168); c.stroke(); } t.pt = S.motion ? mix(t.pt ?? 0, semi(NOTES[S.last][2]), 1 - Math.exp(-dt * 14)) : semi(NOTES[S.last][2]); heavy(c, p, 173.5, 4, sg(0), sg(t.pt) + .03, 0);
      NOTES.forEach((n, i) => { const m = at[i], h = clock - S.hit[i], e = S.motion ? Math.exp(-h * 1.9) : h < .3 ? 1 : 0, o = p(...m.q), q = (x, y, z) => p(m.q[0] + x, m.q[1] + y, m.q[2] + z), k = t.up(200 + i * 60, 600 + i * 60), mine = i === S.last;
        for (let w = 0; w < 3; w++) { const r = m.r + (h * 95 - w * 13); if (e > .03 && r > m.r) { pen(c, P.live, e * (.8 - w * .2), 1.6); arc(c, q, r, 0, TAU, 0); } }
        if (e > .02) { spark(c, o[0], o[1], m.r * 1.5, e, P.live2 || P.light); } if (e > .02) halo(c, P.live, 5, e * 1.6, () => arc(c, q, m.r, 0, TAU, 0)); pen(c, e > .12 ? P.live : P.on, mix(.85, 1, e), 1.2 + e * 5); arc(c, q, m.r, 0, TAU * k, 0); if (mine && e < .3) for (const g of [0, 1, 2, 3]) { const a = g * TAU / 4 + .25; heavy(c, q, m.r, 4, a, a + (TAU / 4 - .5) * k, 0, P.state); }
        // the three partials of the note, 1, 2 and 3 times the pitch, as long as they sound
        if (e > .03) for (let j = 0; j < 3; j++) { pen(c, P.live, mix(P.soft, 1, e), 1 + e * 1.6); const a = -Math.PI / 2 + j * TAU / 3; arc(c, q, m.r - 7, a + .12, a + (TAU / 3 - .12) * Math.exp(-h * (1 + j) * .8) * (S.motion ? 1 : .8), 8); }
        const full = P.lens && mine; if (full) { lens(c, q, m.r - 4, 0); c.globalCompositeOperation = 'source-over'; } lie(c, o, [tx, ty], () => { if (full) { const h0 = P; P = { ...P, hi: '#ffffff', text: '#ffffff' }; note(c, n, 0, i ? -4 : -5, i ? 21 : 29, k); word(c, n[2].toFixed(0), 0, i ? 17 : 23, 11.5, { al: 'center', sp: 0, a: k }); P = h0; c.globalCompositeOperation = P.blend; return; } note(c, n, 0, i ? -4 : -5, i ? 21 : 29, k); word(c, n[2].toFixed(0), 0, i ? 17 : 23, 11.5, { al: 'center', sp: 0, a: k }); }); if (t.focus === i) hold(c, o[0] - m.r - 3, o[1] - m.r - 3, m.r * 2 + 6, m.r * 2 + 6, 10); });
      const l = S.last, h = clock - S.hit[l]; word(c, 'D Kurd', 14, 30, 19, { col: P.hi, sp: .6 }); const o = at[l], k = t.up(700, 1100); word(c, NOTES[l][2].toFixed(1) + ' Hz', W - 14, 30, 19, { al: 'right', w: 350, col: P.hi, a: k, keep: 1, sp: .2 });
    },
    pad(c, t, dt) {
      begin(c, t); const W = t.w, [x, y, w, h] = t.p.zone, u = t.up(0, 700), px = x + w * t.a.x, py = y + h * (1 - t.a.y), pr = t.drag ? 1 : 0, lk = clamp(1 - t.since(t.locked) * 2.2);
      const F = f => x + w * Math.log2(f / 80) / 7.32; pen(c, P.on, P.soft, 1); c.beginPath(); for (let i = 0; i <= 44; i++) { const X = x + w * i / 44; c.moveTo(X, y + h + 6); c.lineTo(X, y + h + (i % 6 ? 10 : 10)); } c.stroke();
      for (const [f, s] of [[100, '100'], [1000, '1 k'], [10000, '10 k']]) { pen(c, P.hi, .95, 1.5); c.beginPath(); c.moveTo(F(f), y + h + 5); c.lineTo(F(f), y + h + 16); c.stroke(); word(c, s, F(f), y + h + 30, 11.5, { al: 'center', keep: 1, sp: .2 }); }
      // the true curve of the filter
      const G = f => { const r = f / (80 * 2 ** (t.a.x * 7.32)), q = .5 * 2 ** (t.a.y * 4); return -10 * Math.log10((1 - r * r) ** 2 + (r / q) ** 2); }, gy = d => y + h * .5 - d * h / 54; c.beginPath(); for (let i = 0; i <= 90 * u; i++) { const X = x + w * i / 90, Y = Math.max(gy(G(80 * 2 ** (i / 90 * 7.32))), y - 4); if (Y > y + h) break; i ? c.lineTo(X, Y) : c.moveTo(X, Y); } halo(c, P.on, 3, .9, () => c.stroke()); pen(c, P.on, 1, 3); c.stroke();
      pen(c, P.on, .34, 1); c.beginPath(); for (let i = 0; i <= 44 * u; i++) { const Y = clamp(gy(G(80 * 2 ** (i / 44 * 7.32))), y - 4, y + h); c.moveTo(x + w * i / 44, Y + 5); c.lineTo(x + w * i / 44, y + h); } c.stroke(); // what gets through, six lines for each octave
      pen(c, P.on, P.soft, 1); c.setLineDash([2, 5]); c.beginPath(); c.moveTo(x, gy(0)); c.lineTo(x + w * u, gy(0)); c.stroke(); c.setLineDash([]); word(c, '0 dB', x + w + 6, gy(0) + 4, 11, { keep: 1, sp: 0 });
      // the cross goes to both rulers; round the finger one ring is the pitch and one ring is the Q
      const col = pr || lk > 0 ? P.live : P.hi, r = 22 - pr * 2, q = eye(px, py, ...lean(t, TX, TY, dt)), B = clamp(Math.min(py - 58, px - 14, W - px - 14, y + h + 6 - py), 24, 54) + pr * 3; c.save(); c.globalCompositeOperation = 'source-over'; c.fillStyle = P.ink; c.globalAlpha = .3; band(c, q, 0.1, B - 8, 0, TAU, 0); c.globalCompositeOperation = P.blend;
      pen(c, P.hi, .85, 1); c.beginPath(); c.moveTo(x, py); c.lineTo(px - B, py); c.moveTo(px + B, py); c.lineTo(x + w, py); c.moveTo(px, y - 4); c.lineTo(px, py - B); c.moveTo(px, py + B); c.lineTo(px, y + h + 16); c.stroke();
      pen(c, P.on, P.soft, 1); c.beginPath(); for (let i = 0; i <= 44; i++) spoke(c, q, A0 + SW * i / 44, B + 5, B + (i % 6 ? 8 : 12)); c.stroke(); pen(c, P.on, .7, 1); arc(c, q, B, A0, A0 + SW, 0); heavy(c, q, B, 5, A0, A0 + SW * t.a.x, 0, pr ? P.live : P.on);
      pen(c, P.on, .7, 1); arc(c, q, B - 12, 0, TAU, 8); const wide = mix(1.35, .12, t.a.y); for (const g of [-Math.PI / 2, Math.PI / 2]) { pen(c, col, 1, 4); arc(c, q, B - 12, g - wide, g + wide, 8); } // a narrow piece is a sharp filter
      pen(c, col, 1, 1.6); c.beginPath(); for (let i = 0; i < 4; i++) spoke(c, q, i * TAU / 4, 7, B * .32, 0); c.stroke(); c.fillStyle = col; c.globalAlpha = 1; c.beginPath(); c.arc(px, py, 3, 0, TAU); c.fill(); if (lk > 0) { pen(c, P.live, lk, 1.6); arc(c, q, B + (1 - lk) * 34, 0, TAU, 0); } c.restore();
      const z = D.hzText(), k = t.up(500, 900); word(c, 'Filter', 14, 30, 19, { col: P.hi, sp: .6 }); word(c, z.join(' '), W - 14, 30, 24, { al: 'right', w: 300, col: P.hi, a: k, keep: 1 }); word(c, 'Q ' + D.q.toFixed(1), W - 128, 30, 17, { al: 'right', w: 400, a: k, keep: 1 });
      if (t.focus === 0) hold(c, x - 6, y - 8, w + 26, h + 14, 16);
    },
    // the step grid is a clock: one turn is one bar, one ring is one voice
    steps(c, t, dt) {
      begin(c, t); const W = t.w, cx = W / 2, cy = t.h / 2, u = t.up(0, 900), le = [TX * .8, TY * .8], p = eye(cx, cy, ...le), st = D.step, fr = S.beat * 2 % 1;
      const G = STEPGEO(W); G.r.forEach((r, v) => { const m = 1; for (let i = 0; i < 8; i++) { const a = G.a(i) + 2.5 / r, b = G.a(i + 1) - 2.5 / r, on = S.steps[v][i], h = i === st && S.motion ? 1 - fr : 0, tp = clamp(1 - t.since(t.at[v * 8 + i] ?? -99) * 3), r0 = r - 17, r1 = r + 17, k = clamp(u * 9 - i);
          if (k <= 0) continue; if (on) { c.fillStyle = h > 0 ? P.beat : P.val; c.globalAlpha = .1 + h * .25; band(c, p, r0, r1, a, b); const nb = Math.round((b - a) * r / 5), sb = (b - a) / nb; for (let q = 0; q < nb; q++) { c.globalAlpha = .4 + .5 * q / nb + h * .3; band(c, p, r0 + 7, r1 - 6, a + sb * q, a + sb * (q + .58)); } c.globalAlpha = 1; band(c, p, r1 - 3 - h * 3, r1, a, b); if (h > 0) halo(c, P.beat, 9, h * 1.8, () => arc(c, p, r1 - 5, a, b)); } pen(c, on ? P.val : P.on, on ? .9 : P.soft, 1); arc(c, p, r1, a, b); arc(c, p, r0, a, b); if (h > 0) { pen(c, P.beat, h * .8, 1.6); arc(c, p, r1, a, b); arc(c, p, r0, a, b); }
          if (tp > 0) { pen(c, P.live, tp, 2.4); arc(c, p, r1 + (1 - tp) * 6, a, b); arc(c, p, r0 - (1 - tp) * 6, a, b); } if (t.focus === v * 8 + i) { pen(c, P.focus, 1, 2.6); arc(c, p, r1 + 2, a, b); arc(c, p, r0 - 2, a, b); c.beginPath(); spoke(c, p, a, r0 - 2, r1 + 2); spoke(c, p, b, r0 - 2, r1 + 2); c.stroke(); } }
        lie(c, p(0, -r), le, () => word(c, VOICES[v], 0, 5, v ? 13 : 11.5, { al: 'center', col: P.hi, sp: .5 })); });
      const o = G.a(0) + (G.a(8) - G.a(0)) * ((S.beat * 2 % 8) / 8); if (S.motion) { c.fillStyle = P.beat; for (let i = 0; i < 12; i++) { const e = o - i * .03; if (e - .03 < G.a(0)) break; c.globalAlpha = .13 * (1 - i / 12); band(c, p, 36, G.r[2] + 20, e - .03, e); } } /* the light that the hand leaves */ pen(c, P.beat, 1, 2.2); c.beginPath(); spoke(c, p, o, 36, G.r[2] + 22); c.stroke(); halo(c, P.beat, 2, 1, () => { c.beginPath(); spoke(c, p, o, 36, G.r[2] + 22); c.stroke(); });
      const b = Math.floor(S.beat % 4) + 1; pen(c, P.on, P.soft, 1); arc(c, p, 30, 0, TAU * u); lens(c, p, 30, 0); c.globalCompositeOperation = P.lens ? 'source-over' : P.blend; lie(c, [cx, cy], le, () => word(c, String(b), 0, 11, 32, { al: 'center', w: 300, col: IN(), sp: 0 })); c.globalCompositeOperation = P.blend;
    },
  };
  const PANAT = (cx, cy, W) => { const s = W / 374; return NOTES.map((n, i) => { if (!i) return { q: [0, 0, 40], r: 43 * s }; const g = Math.PI / 2 - [-1, 1, -3, 3, -5, 5, -7, 7][i - 1] * Math.PI / 8, r = 127 * s; return { q: [r * .95 * Math.cos(g), r * .95 * Math.sin(g), 16], r: mix(35, 29, (i - 1) / 7) * s }; }); };
  const STEPGEO = W => { const s = Math.min(1, W / 374), g = .72; return { r: [70 * s, 114 * s, 158 * s], a: i => -Math.PI / 2 + g / 2 + (TAU - g) * i / 8 }; };
  function note(c, n, x, y, size, a) { const s = n[0][0], fl = n[0].length > 1; c.font = `400 ${size}px ${FACE}`; const w = c.measureText(s).width, x0 = x - w / 2 - 3 - (fl ? 2 : 0); word(c, s, x0, y + size * .36, size, { w: 400, col: P.hi, sp: 0, a }); word(c, String(n[1]), x0 + w + (fl ? 6 : 1.5), y + size * .36 + 4, size * .56, { w: 500, col: P.text, sp: 0, a }); if (fl) { pen(c, P.hi, a, 1.5); const X = x0 + w + 2.5, Y = y - size * .62; c.beginPath(); c.moveTo(X, Y); c.lineTo(X, Y + 11); c.quadraticCurveTo(X + 7, Y + 6, X + 4, Y + 4.5); c.quadraticCurveTo(X + 1.5, Y + 4, X, Y + 6.5); c.stroke(); } }
  const place = {
    dial: (W, h) => ({ ctl: [[W / 2 - 150, 40, 300, 300]], zone: [W / 2 - 150, 40, 300, 300] }),
    buttons: W => ({ ctl: [[4, 12, 168, 172], [176, 104, W - 180, 70]] }),
    switches: W => ({ ctl: [[2, 8, W / 2 - 4, 116], [W / 2 + 2, 8, W / 2 - 4, 116]] }),
    slider: W => ({ ctl: [[28 - 14, 74, W - 28, 52]] }),
    tabs: W => { const w = (W - 28) / 3; return { ctl: [0, 1, 2].map(i => [14 + i * w, 12, w, 50]) }; },
    input: W => ({ ctl: [[92, 41, W - 110, 50]] }), card: () => ({}),
    pan: (W, h) => { const p = eye(W / 2, h / 2 + 10, TX, TY); return { ctl: PANAT(0, 0, W).map(m => { const o = p(...m.q), r = m.r + 4; return [o[0] - r, o[1] - r, r * 2, r * 2]; }) }; },
    pad: W => ({ zone: [16, 52, W - 52, 218], ctl: [[16, 52, W - 52, 218]] }),
    steps: (W, h) => { const G = STEPGEO(W), o = []; const p = eye(W / 2, h / 2, TX * .8, TY * .8); G.r.forEach(r => { for (let i = 0; i < 8; i++) { const g = (G.a(i) + G.a(i + 1)) / 2, m = p(r * Math.cos(g), r * Math.sin(g)); o.push([m[0] - 22, m[1] - 22, 44, 44]); } }); return { ctl: o }; },
  };
  return { name: 'Rings', rest: 30, H: { slider: 168, input: 116 }, dpr: 3, draw, place, mode: m => { P = m === 'day' ? DAY : NIGHT; } };
};
{ // the first colours of the rings
  const N = { hi: '#f2fdff', on: '#74dcff', text: '#a9def2', live: '#ffb13d', soft: .42, faint: .17, glow: .2, blend: 'lighter', ink: '#02060b', light: '#1384b8' }, D0 = { hi: '#f1fff4', on: '#93ffb9', text: '#d6ffe2', live: '#ffe680', soft: .6, faint: .3, glow: 0, blend: 'source-over', ink: '#10303f' };
  LOOKS.ring = RING({ ...N, val: N.on, state: N.on, beat: N.hi, warn: N.live, focus: N.live }, { ...D0, val: D0.hi, state: D0.on, beat: D0.hi, warn: D0.live, focus: D0.live });
}
