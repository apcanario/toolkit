// Plural: the words of the app for a number. No part of its own: ui/take.py brings it with act-on-many and count.
/** data-none for 0, data-one, data-few and so on for the forms that the language of the page has, data-text for the rest; {count} is the number, in the digits of that language.
 *  key: one of more words at the same element: with "moved" they are data-moved for the rest, and data-moved-one, data-moved-few and so on. */
export function wordsFor(el, count, key = '') {
  const own = el.closest('[lang]')?.getAttribute('lang') || document.documentElement.lang || undefined;
  let form, digits;
  try { form = new Intl.PluralRules(own).select(count); digits = count.toLocaleString(own); } catch { form = 'other'; digits = String(count); } // a language that the browser cannot read
  if (key) return (el.dataset[key + form[0].toUpperCase() + form.slice(1)] ?? el.dataset[key])?.replaceAll('{count}', digits);
  return (count ? el.dataset[form] ?? el.dataset.text : el.dataset.none)?.replaceAll('{count}', digits);
}
