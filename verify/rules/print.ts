// print: the page printed to A4 (page.pdf, print media) has at least one page and at most `printPages`.
import type { Check } from '../config.ts';

export const check: Check = async (page, o) => {
  await page.emulateMedia({ media: 'print' });
  try {
    const pdf = (await page.pdf({ format: 'A4', printBackground: true })).toString('latin1');
    const pages = (pdf.match(/\/Type\s*\/Page(?!s)/g) ?? []).length;
    const findings = pages < 1 ? ['the page prints to nothing'] :
      pages > o.t.printPages ? [`the page prints to ${pages} A4 pages, over ${o.t.printPages}`] : [];
    return { findings, examined: 1 };
  } finally { await page.emulateMedia({ media: null }); }
};
