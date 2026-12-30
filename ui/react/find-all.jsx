// Made by ui/react.mjs from instruments/find-all.html. Do not edit.
import { useState } from 'react';
import { FindAll, FindAllCount, FindAllFilters, FindAllGroups, FindAllInput, FindAllList, FindAllMore, FindAllSay, FindAllTrouble } from './lib/react/find-all.js';
import { fits } from './lib/instruments/find-all.js';

const DATA = { examples: ['iris'], find: words => { const rows = [{ id: 'p7', title: 'Blue iris', place: 'bed 4' }, { id: 'p4', title: 'Sage' }].filter(row => fits(words)(row.title)); return { groups: [{ id: 'plants', name: 'Plants', total: rows.length, rows }] }; } };

export function Example() {
  const [words, setWords] = useState('');
  return (
    <FindAll
      aria-label="Look through the club"
      fill={DATA}
      seek={words}
      onPartchange={e => { if (e.detail.words !== undefined) setWords(e.detail.words); }}
    >
      <FindAllInput placeholder="What am I looking for?" enterKeyHint="search" />
      <FindAllCount role="status" />
      <FindAllList>
        <FindAllFilters />
        <FindAllSay />
        <FindAllGroups />
        <FindAllMore hidden>30 more</FindAllMore>
        <FindAllTrouble />
      </FindAllList>
    </FindAll>
  );
}
