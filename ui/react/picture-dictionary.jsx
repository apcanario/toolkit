// Made by ui/react.mjs from instruments/picture-dictionary.html. Do not edit.
import { useState } from 'react';
import { PictureDictionary, PictureDictionaryAbout, PictureDictionaryAfter, PictureDictionaryBefore, PictureDictionaryBox, PictureDictionaryClose, PictureDictionaryEmpty, PictureDictionaryFind, PictureDictionaryFoot, PictureDictionaryHead, PictureDictionaryLarge, PictureDictionaryLeft, PictureDictionaryList, PictureDictionarySearch, PictureDictionaryStage, PictureDictionaryStrip, PictureDictionaryTop } from './lib/react/picture-dictionary.js';

const DATA = { groups: [{ id: 'water', name: 'Water' }], signs: [{ id: 'ford', name: 'Cross here', meaning: 'Not deeper than a knee.', pictures: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"%3E%3Cpath d="M44 14h8v68h-8z"/%3E%3C/svg%3E', group: 'water' }] };

export function Example() {
  const [text, setText] = useState('');
  return (
    <PictureDictionary
      data-finder
      aria-label="Signs"
      fill={DATA}
      choose={text}
      onPartchange={e => { if (e.detail.text !== undefined) setText(e.detail.text); }}
    >
      <PictureDictionaryBox>
        <PictureDictionaryHead>
          <PictureDictionaryFind>
            <i data-lens="" />
            <PictureDictionarySearch />
            <PictureDictionaryEmpty hidden>
              <i data-cross="" />
            </PictureDictionaryEmpty>
          </PictureDictionaryFind>
          <PictureDictionaryLeft role="status" />
          <PictureDictionaryStrip />
        </PictureDictionaryHead>
        <PictureDictionaryList />
      </PictureDictionaryBox>
      <PictureDictionaryLarge>
        <PictureDictionaryTop>
          <PictureDictionaryClose>
            <i data-cross="" />
          </PictureDictionaryClose>
        </PictureDictionaryTop>
        <PictureDictionaryStage />
        <PictureDictionaryAbout role="status" />
        <PictureDictionaryFoot>
          <PictureDictionaryBefore>
            <i data-way="" />
          </PictureDictionaryBefore>
          <PictureDictionaryAfter>
            <i data-way="" />
          </PictureDictionaryAfter>
        </PictureDictionaryFoot>
      </PictureDictionaryLarge>
    </PictureDictionary>
  );
}
