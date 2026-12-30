// Made by ui/react.mjs from instruments/language.html. Do not edit.
import { Language, LanguageBar, LanguageChoices, LanguagePage, LanguageSaid } from './lib/react/language.js';

const DATA = { at: 'en', words: null, languages: [{ id: 'en', name: 'English', group: 'Language', said: 'The page is in English.' }, { id: 'pt', name: 'Português', group: 'Língua', said: 'A página está em português.' }] };

export function Example() {
  return (
    <Language fill={DATA}>
      <LanguageBar>
        <LanguageChoices />
        <LanguageSaid role="status" />
      </LanguageBar>
      <LanguagePage />
    </Language>
  );
}
