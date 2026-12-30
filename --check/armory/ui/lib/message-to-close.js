// Message to close: a message that stands in the page, near the thing it is about, until a person closes it or it is no longer so.
// The part is the place: it is in the page from the start, so what comes into it is heard, and it takes no room while it is empty. The app takes `hidden` away from the message, and writes it again.
// Read on 2026-12-28: https://www.w3.org/WAI/ARIA/apg/patterns/alert/ and https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html . The rule: parts/message-to-close.json.
import { define, give, named } from './core.js';
import { goOn, listens, tidy } from './message.js';

const PART = 'message-to-close';
function sync(el, root) {
  const message = named(el, 'message');
  give(el, 'role', 'status');
  if (!message) return;
  tidy(message, root);
  goOn(el, message, root); // the app took it away while the focus was in it
}
define(PART, { sync, on: listens(PART, (el, message) => { message.hidden = true; sync(el, el.getRootNode()); }) });
