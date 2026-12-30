// Made by ui/react.mjs from parts/reader.html. Do not edit.
import { Reader, ReaderBar, ReaderCount, ReaderEnd, ReaderHead, ReaderLink, ReaderMenu, ReaderNumber, ReaderProgress, ReaderStep, ReaderSummary, ReaderText, ReaderTitle, ReaderTrack, ReaderUnit, ReaderWhole } from './lib/react/reader.js';
import { Contents, ContentsLink } from './lib/react/contents.js';

export function Example() {
  return (
    <Reader data-at="1">
      <ReaderBar>
        <ReaderMenu>
          <ReaderSummary>
            <ReaderUnit>{"Step "}</ReaderUnit>
            <ReaderNumber>1</ReaderNumber>
            <ReaderCount>{" of 3 "}</ReaderCount>
            <ReaderTitle>The land</ReaderTitle>
          </ReaderSummary>
          <Contents data-current="step" aria-label="Steps">
            <ContentsLink href="#r-land">The land</ContentsLink>
            <ContentsLink href="#r-river">The river</ContentsLink>
            <ContentsLink href="#r-city">The city</ContentsLink>
          </Contents>
          <ReaderWhole aria-pressed="false">Whole text</ReaderWhole>
        </ReaderMenu>
        <ReaderTrack aria-hidden="true">
          <ReaderProgress />
        </ReaderTrack>
      </ReaderBar>
      <ReaderStep>
        <ReaderHead id="r-land" tabIndex={-1}>The land</ReaderHead>
        <ReaderText>Two hills and a plain between them.</ReaderText>
        <ReaderLink href="#r-river">Next: the river</ReaderLink>
      </ReaderStep>
      <ReaderStep>
        <ReaderHead id="r-river" tabIndex={-1}>The river</ReaderHead>
        <ReaderText>It floods in the third month of each year.</ReaderText>
        <ReaderLink href="#r-land">Back: the land</ReaderLink>
        <ReaderLink href="#r-city">Next: the city</ReaderLink>
      </ReaderStep>
      <ReaderStep>
        <ReaderHead id="r-city" tabIndex={-1}>The city</ReaderHead>
        <ReaderText>Its walls are older than its name.</ReaderText>
        <ReaderLink href="#r-river">Back: the river</ReaderLink>
      </ReaderStep>
      <ReaderEnd>Sources: none. This land is not real.</ReaderEnd>
    </Reader>
  );
}
