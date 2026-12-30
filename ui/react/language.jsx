// Made by ui/react.mjs from instruments/language.html. Do not edit.
import { Language, LanguageBar, LanguageChoices, LanguagePage, LanguageSaid } from './lib/react/language.js';

export function Example() {
  return (
    <Language>
      <LanguageBar>
        <LanguageChoices />
        <LanguageSaid role="status" />
      </LanguageBar>
      <LanguagePage />
    </Language>
  );
}
