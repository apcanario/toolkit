// Made by ui/react.mjs from instruments/glossary.html. Do not edit.
import { useState } from 'react';
import { Glossary, GlossaryBox, GlossaryEmpty, GlossaryFind, GlossaryHead, GlossaryLeft, GlossaryList, GlossaryOrder, GlossarySearch, GlossaryStrip } from './lib/react/glossary.js';

const DATA = { groups: [{ id: 'dough', name: 'Dough' }], terms: [{ id: 'crumb', term: 'Crumb', meaning: 'The soft inside of a bread.', group: 'dough' }, { id: 'leaven', term: 'Leaven', meaning: 'Flour and water that rise by themselves.', group: 'dough' }] };

export function Example() {
  const [value, setValue] = useState('');
  return (
    <Glossary data-finder aria-label="Glossary" fill={DATA}>
      <GlossaryBox>
        <GlossaryHead>
          <GlossaryFind>
            <i data-lens="" />
            <GlossarySearch value={value} onInput={e => setValue(e.target.value)} />
            <GlossaryEmpty hidden>
              <i data-cross="" />
            </GlossaryEmpty>
          </GlossaryFind>
          <GlossaryLeft role="status" />
          <GlossaryOrder />
          <GlossaryStrip />
        </GlossaryHead>
        <GlossaryList />
      </GlossaryBox>
    </Glossary>
  );
}
