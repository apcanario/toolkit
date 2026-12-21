// console: the page logs no error and throws no uncaught exception. A failed resource load is the images or the
// hosts rule's finding, not this one's.
import type { Check } from '../config.ts';

export const check: Check = async (_page, o) => ({ findings: [...o.events.console], examined: 1 });
