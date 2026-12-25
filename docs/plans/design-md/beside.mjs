// The browser half of beside.py: it reads the jobs from stdin.
import { existsSync, readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const jobs = JSON.parse(readFileSync(0, 'utf8')), here = process.env.VERIFY_CHROMIUM ?? '/opt/pw-browsers/chromium';
const browser = await chromium.launch(existsSync(here) ? { executablePath: here } : {});
const page = await browser.newPage({ viewport: { width: 390, height: 800 } });
let all = 0, other = 0;
for (const job of jobs) {
  const css = readFileSync(`${job.dir}/design/tokens.css`, 'utf8') + readFileSync(`${job.dir}/components.css`, 'utf8').replace(/@font-face\s*\{[^}]*\}/g, '');
  const markup = readFileSync(`${job.dir}/markup/${job.part}.html`, 'utf8');
  await page.setContent('<div id="host" style="transition:none!important;display:block;width:180px;height:220px"></div>');
  const found = await page.evaluate(({ css, markup, job }) => {
    const host = document.getElementById('host'), root = host.attachShadow({ mode: 'open' }), out = [];
    host.dataset.mode = job.mode;
    const spelled = (name, value) => {        // as the browser writes this value
      const probe = root.appendChild(document.createElement('div'));
      probe.style[name] = value;
      const said = getComputedStyle(probe)[name];
      probe.remove();
      return said;
    };
    const where = { backgroundColor: 'backgroundColor', textColor: 'color', rounded: 'borderTopLeftRadius', padding: 'paddingLeft', height: 'minHeight', typography: 'fontSize' };
    for (const [key, want] of Object.entries(job.want)) {
      let name = key === job.part ? job.part : key.slice(job.part.length + 1), state = {};
      for (const [el, word, attributes] of job.chosen) if (key === `${el === job.part ? el : `${job.part}-${el}`}-${word}`) [name, state] = [el, attributes];
      root.innerHTML = `<style>${css}\n*{transition:none!important;animation:none!important}</style>${markup}`;
      root.querySelectorAll('dialog').forEach(d => d.show());
      root.activeElement?.blur();
      const node = root.querySelector(`[data-el="${name}"]`);
      for (const [a, v] of Object.entries(state)) node.setAttribute(a, v);
      for (const [what, value] of Object.entries(want)) {
        const ref = /^\{(\w+)\.(?:(?:light|dark)\.)?(.+)\}$/.exec(value);
        out.push([key, what, value, getComputedStyle(node)[where[what]], spelled(where[what], ref ? job.tokens[ref[1]][ref[2]] : value)]);
      }
    }
    return out;
  }, { css, markup, job });
  for (const [key, what, value, is, should] of found) {
    all++;
    if (is !== should) { other++; console.log(`${job.look} ${key}.${what}: ${value} is ${should}, the browser has ${is}`); }
  }
}
console.log(`${all} values, ${other} differ`);
await browser.close();
process.exitCode = other || !all ? 1 : 0;
