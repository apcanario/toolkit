// Made by ui/react.mjs from parts/contents.html. Do not edit.
import { useState } from 'react';
import { Contents, ContentsLink, ContentsPane } from './lib/react/contents.js';

export function Example() {
  const [at, setAt] = useState(1);
  return (
    <>
      <Contents data-follow aria-label="On this page" data-at={at} onPartchange={e => setAt(e.detail.at)}>
        <ContentsLink href="#c-land">The land</ContentsLink>
        <ContentsLink href="#c-river">The river</ContentsLink>
        <ContentsLink href="#c-city">The city</ContentsLink>
      </Contents>
      <ContentsPane tabIndex={0} role="region" aria-label="The text">
        <h3 id="c-land">The land</h3>
        <p>Two hills and a plain between them.</p>
        <h3 id="c-river">The river</h3>
        <p>It floods in the third month of each year, and the plain is a lake for nine days.</p>
        <h3 id="c-city">The city</h3>
        <p>Its walls are older than its name. Nobody knows who was here before.</p>
      </ContentsPane>
    </>
  );
}
