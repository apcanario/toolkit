export const states = {
  start: async () => {},
  counted: async (page, run) => { await page.click("#more"); await run(600); },
};
