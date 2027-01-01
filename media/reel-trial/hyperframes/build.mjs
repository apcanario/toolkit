// Writes index.html from ../timeline.json, so both engines read the same numbers.
import { readFileSync, writeFileSync } from 'node:fs';
const t = JSON.parse(readFileSync(new URL('../timeline.json', import.meta.url)));
const s = f => +(f / t.fps).toFixed(5);
const half = t.crossfade / 2;
let html = '', tl = '';
t.scenes.forEach((c, i) => {
  const first = i === 0, last = i === t.scenes.length - 1;
  const start = first ? 0 : c.from - half, end = last ? t.frames : c.to + half;
  const words = c.lines.map(([cls, text]) => `<div class="${cls}">${text}</div>`).join('');
  const media = c.kind === 'clip'
    ? `<video id="v${i}" class="clip" src="${c.src}" data-start="${s(start)}" data-duration="${s(end - start)}" data-media-start="${c.clipStart}" data-track-index="${i}" muted playsinline></video>`
    : `<div class="phone" id="p${i}"><img src="${c.src}" alt=""></div>`;
  html += `  <div class="layer ${c.kind === 'shot' ? 'lagoon' : ''}" id="l${i}" style="opacity:${first ? 1 : 0}">${media}
    <div class="words ${c.kind === 'shot' ? 'top' : 'middle'}" id="w${i}" style="opacity:${first ? 1 : 0}">${words}</div></div>\n`;
  if (!first) {
    tl += `tl.fromTo('#l${i}',{opacity:0},{opacity:1,duration:${s(t.crossfade)},ease:'none',immediateRender:false},${s(start)});\n`;
    tl += `tl.fromTo('#w${i}',{opacity:0},{opacity:1,duration:${s(t.textFade)},ease:'none',immediateRender:false},${s(c.from)});\n`;
  }
  if (!last) tl += `tl.fromTo('#w${i}',{opacity:1},{opacity:0,duration:${s(t.textFade)},ease:'none',immediateRender:false},${s(c.to - t.textFade)});\n`;
  if (c.kind === 'shot') tl += `tl.fromTo('#p${i}',{scale:1},{scale:${1 + t.drift},duration:${s(end - start)},ease:'none',immediateRender:false},${s(start)});\n`;
});
writeFileSync(new URL('./index.html', import.meta.url), `<!doctype html>
<!-- Written by build.mjs from ../timeline.json. Do not edit. -->
<html lang="en"><head><meta charset="utf-8"><link rel="stylesheet" href="look.css">
<style>body{width:${t.width}px;height:${t.height}px;overflow:hidden;background:#000}#root{position:relative;width:${t.width}px;height:${t.height}px}</style>
<script src="material/gsap.min.js"></script></head><body>
<div id="root" data-composition-id="root" data-width="${t.width}" data-height="${t.height}" data-start="0" data-duration="${s(t.frames)}">
${html}</div>
<script>
const tl = gsap.timeline({paused:true});
${tl}tl.set({}, {}, ${s(t.frames)});
window.__timelines = window.__timelines || {}; window.__timelines.root = tl;
</script></body></html>
`);
