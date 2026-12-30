// Made by ui/react.mjs from instruments/glossary.html. Do not edit.
import { Glossary, GlossaryBox, GlossaryEmpty, GlossaryFind, GlossaryHead, GlossaryLeft, GlossaryList, GlossaryOrder, GlossarySearch, GlossaryStrip } from './lib/react/glossary.js';

export function Example() {
  return (
    <Glossary data-finder aria-label="Glossary">
      <GlossaryBox>
        <GlossaryHead>
          <GlossaryFind>
            <i data-lens="" />
            <GlossarySearch />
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
