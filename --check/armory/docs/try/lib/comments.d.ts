// Made by ui/types.mjs from parts/comments.json. Do not edit.
import type { OneOf } from './core.js';
/** {does, ...}. "send": {text}, a new comment. "answer": {text, value}, to the comment with this value. "change": {text, value}. "remove": {value}. Set e.detail.until to the promise of your write: until it ends the words stay in the field, and nothing goes away. It gives back the id of the new comment: without one the app cannot tell a later change of it. When it breaks or gives false, the words are still there and failed says so. With no promise it counts as done. "open" and "close": {form, value}, before a field under a comment opens or closes. preventDefault() stops each of them, and then your code does it */
export type CommentsDetail = OneOf<
  | { does: 'send', text: string }
  | { does: 'answer' | 'change', text: string, value: string }
  | { does: 'remove', value: string }
  | { does: 'open' | 'close', form: 'answer' | 'change', value: string }
> & { until?: PromiseLike<unknown> };
declare module './core.js' {
  interface Parts { 'comments': { element: HTMLElement, detail: CommentsDetail } }
}
export {};
