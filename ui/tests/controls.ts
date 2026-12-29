// Each control of the tiles of a form and of a desktop app: 44 px or more, and in its tile. Asked at each width of a page in each look and mode (swap-layout.spec.ts), and after each change of look in one page (board.spec.ts).
import type { Page } from '@playwright/test';
import { selector } from './each';

export const controls = (page: Page) => page.locator('#grid').evaluate((host, away) => {
  const root = host.shadowRoot!, bad: string[] = [];
  for (const cell of root.querySelectorAll('[data-board-plain] > [data-cell]')) {
    const c = cell.getBoundingClientRect();
    for (const e of cell.querySelectorAll('input, textarea, button, select')) {
      // the words of a checkbox are its place too; a table scrolls in its own box
      const r = (e.closest('label') ?? e).getBoundingClientRect();
      if (e.closest('table') || e.matches('[data-part="month"] > [data-el="input"][hidden]')) continue; // the value of a month is in an input that nobody sees: its days are the buttons
      // the buttons that move a bar come with a bar in the hand. The front check measures them there
      if (e.closest('[data-part="plan"] [data-el="tools"][hidden]')) continue;
      // what is in a closed box has no place, and so has a part that waits for its drawing in this look
      if (e.closest('[popover]:not(:popover-open), dialog:not([open])') || cell.hasAttribute('data-board-waits')) continue;
      // the value of a combobox: an input that nobody sees
      if (e.matches('[data-el="value"][hidden]')) continue;
      // the value of a pick in levels: an input that nobody sees and no key reaches. The button in the same field is measured
      if (e.matches('[data-part="pick-in-levels"] > [data-el="input"][aria-hidden="true"][tabindex="-1"]')) continue;
      // a tool with no room in the row is in the menu
      if (e.hasAttribute('data-away')) continue;
      // a place of the numbers that a narrow row, or a short list, does not need
      if (e.matches('[data-part="pagination"] [data-el="page"][hidden]')) continue;
      // the tag of an answer that is not picked
      if (e.closest('[data-part="tag-field"] [data-part="tag"][hidden]')) continue;
      // the field of a column stands in its cell while that is open, and else it waits beside the table
      if (e.closest('[data-part="cells-to-edit"] > [data-el="fields"][hidden]')) continue;
      // a value that is edited, or is not: the other half has no place; and a file that did not fail has no button to try it again
      if (e.closest('[data-part="edit-in-place"] [hidden], [data-part="upload"] [data-el="row"][hidden]') || e.matches('[data-part="upload"] [data-el="again"][hidden]')) continue;
      // the fields of the steps where one is not: one step is there at a time
      if (e.closest('[data-part="form-steps"] [data-el="page"][hidden]')) continue;
      // nothing here, and the button after a bad end: the work table shows them in their state
      if (e.closest('[data-part="work-table"] [hidden]')) continue;
      // the box that carries "all of the list", which nobody sees, and its button, which comes when the whole page is ticked
      if (e.matches('[data-el="entire"][hidden], [data-el="every"][hidden]')) continue;
      // the button for a first rule comes when there is none, and a test that asks for no value has no field
      if (e.matches('[data-part="filter-rules"] [hidden]')) continue;
      // the values that go with the form: an input that nobody sees
      if (e.matches('[data-part="two-lists"] > [data-el="value"][type="hidden"]')) continue;
      // the value of a text editor: a textarea that nobody sees; the area under it is what one writes in
      if (e.matches('[data-part="text-editor"] > [data-el="input"][aria-hidden="true"][tabindex="-1"]')) continue;
      // what is said about a write that is on its way or failed, and a list with nothing in it
      if (e.closest('[data-part="comments"] [hidden]')) continue;
      // the word "New" at a note that was seen, and the words for a list with none
      if (e.matches('[data-part="old-notes"] [hidden]')) continue;
      // the strip over the app shows one message at a time: the others wait
      if (e.closest('[data-part="app-message"] [data-el="message"][hidden]')) continue;
      // the button that closes the menu is there when it lies over the page
      if (e.matches('[data-part="side-nav"]:not([popover]) [data-el="close"]')) continue;
      // the four ways over a picture come when it is nearer. The front check measures them then
      if (e.closest('[data-part="compare"] > [data-el="foot"] > [data-el="moves"][hidden]')) continue;
      // what the file of a component says is not there until it is used (ui/each/), as long as it has no box
      if (e.matches(away) && !e.checkVisibility()) continue;
      if (r.height < 43.9 || r.width < 43.9) bad.push(`${(e as HTMLInputElement).id || e.textContent}: ${r.width} x ${r.height}`);
      if (r.left < c.left || r.right > c.right || r.top < c.top || r.bottom > c.bottom) bad.push(`${(e as HTMLInputElement).id || e.textContent}: out of its tile`);
    }
  }
  return bad;
}, selector('away'));
