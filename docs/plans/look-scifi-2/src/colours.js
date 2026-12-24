// Rings in red and blue: three balances, one drawing. Yellow is only ever a warning, with a sign and a word.
'use strict';
{ const night = { soft: .46, faint: .2, glow: .2, blend: 'lighter', warn: '#ffd23f' }, day = { soft: .6, faint: .32, glow: 0, blend: 'multiply', ink: '#ffffff', warn: '#7a5200', sign: '#ffc814', hi: '#061026', lens: '#07122b' };
  const B = '#3d8fff', R = '#ff4655', b = '#0a50c8', r = '#c20e27';
  LOOKS.B = RING({ ...night, ink: '#02050d', hi: '#f4f8ff', on: B, text: '#b9d6ff', val: B, state: R, live: R, beat: R, focus: '#f4f8ff', light: '#1558b0' },
    { ...day, on: b, text: '#16386f', val: b, state: r, live: r, beat: r, focus: '#061026', pale: '#ff9aa4' });
  LOOKS.C = RING({ ...night, ink: '#0b0204', hi: '#fff5f5', on: '#ff4f5e', text: '#ffc4c8', val: '#429aff', state: '#429aff', live: '#b9e0ff', beat: '#fff5f5', focus: '#fff5f5', light: '#a01226' },
    { ...day, hi: '#1a0408', lens: '#25060d', on: r, text: '#7c1020', val: b, state: b, live: '#062e80', beat: '#1a0408', focus: '#1a0408', pale: '#a8cdff' });
  LOOKS.A = RING({ ...night, ink: '#04050a', hi: '#ffffff', on: '#a9bfdd', text: '#cfdcee', val: '#358aff', state: '#358aff', live: '#9fd2ff', run: '#ff4055', beat: '#ff4055', focus: '#ffffff', light: '#27405f' },
    { ...day, on: '#41587a', text: '#2a3c58', val: '#0a50c8', state: '#0a50c8', live: '#052f86', run: '#c20e27', beat: '#c20e27', focus: '#061026', pale: '#9cc6ff' }); }
