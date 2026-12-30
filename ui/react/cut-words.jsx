// Made by ui/react.mjs from parts/cut-words.html. Do not edit.
import { useState } from 'react';
import { CutWords, CutWordsAll, CutWordsEnd, CutWordsLess, CutWordsMore, CutWordsStart, CutWordsWords } from './lib/react/cut-words.js';

export function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <CutWords data-lines="2" data-open={open} onPartchange={e => setOpen(e.detail.open)}>
        <CutWordsWords>The bakery is closed on Monday, so bring the flour on Tuesday before seven. The door at the back is open then. Ring two times, and put the bags on the wooden boards and not on the floor, for it is wet in the morning.</CutWordsWords>
        <CutWordsAll>
          <CutWordsMore>Show all</CutWordsMore>
          <CutWordsLess hidden>Show less</CutWordsLess>
        </CutWordsAll>
      </CutWords>
      <CutWords data-lines="1">
        <CutWordsWords>
          <CutWordsStart>{"Quotation for the kitchen of the school by the river, second version, "}</CutWordsStart>
          <CutWordsEnd>2026-1104.pdf</CutWordsEnd>
        </CutWordsWords>
        <CutWordsAll>
          <CutWordsMore>Show all</CutWordsMore>
          <CutWordsLess hidden>Show less</CutWordsLess>
        </CutWordsAll>
      </CutWords>
    </>
  );
}
