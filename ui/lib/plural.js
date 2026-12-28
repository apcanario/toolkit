// Plural: the words of the app for a number. No part of its own: ui/take.py brings it with act-on-many and count.
/** data-none for 0, data-one, data-few and so on for the forms that the language of the page has, data-text for the rest; {count} is the number, in the digits of that language. */
export function wordsFor(el, count) {
  const own = el.closest('[lang]')?.getAttribute('lang') || document.documentElement.lang || undefined;
  let form, digits;
  try { form = new Intl.PluralRules(own).select(count); digits = count.toLocaleString(own); } catch { form = 'other'; digits = String(count); } // a language that the browser cannot read
  return (count ? el.dataset[form] ?? el.dataset.text : el.dataset.none)?.replaceAll('{count}', digits);
}
