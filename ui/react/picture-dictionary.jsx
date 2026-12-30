// Made by ui/react.mjs from instruments/picture-dictionary.html. Do not edit.
import { PictureDictionary, PictureDictionaryAbout, PictureDictionaryAfter, PictureDictionaryBefore, PictureDictionaryBox, PictureDictionaryClose, PictureDictionaryEmpty, PictureDictionaryFind, PictureDictionaryFoot, PictureDictionaryHead, PictureDictionaryLarge, PictureDictionaryLeft, PictureDictionaryList, PictureDictionarySearch, PictureDictionaryStage, PictureDictionaryStrip, PictureDictionaryTop } from './lib/react/picture-dictionary.js';

export function Example() {
  return (
    <PictureDictionary data-finder aria-label="Signs">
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
