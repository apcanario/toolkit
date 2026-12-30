// Made by ui/react.mjs from parts/gallery.html. Do not edit.
import { useState } from 'react';
import { Gallery, GalleryAll, GalleryClose, GalleryFull, GalleryMore, GalleryPicture, GalleryShot, GalleryWhole } from './lib/react/gallery.js';
import { Choice, ChoiceItem } from './lib/react/choice.js';
import { Sheet, SheetBody, SheetHeading } from './lib/react/sheet.js';

export function Example() {
  const [value, setValue] = useState('data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'800\' height=\'600\' viewBox=\'0 0 8 6\'%3E%3Cpath fill=\'%23d3e4ea\' d=\'M0 0h8v6h-8z\'/%3E%3Cpath fill=\'%236d8052\' d=\'M0 4.5h8v1.5h-8z\'/%3E%3Ccircle cx=\'6.6\' cy=\'1.3\' r=\'0.5\' fill=\'%23f6edd2\'/%3E%3Cpath fill=\'%23c2641d\' d=\'M4 1.4L6.4 5H1.6z\'/%3E%3Cpath fill=\'%238f430f\' d=\'M4 1.4L6.4 5H4z\'/%3E%3C/svg%3E');
  return (
    <>
      <Gallery onPartchange={e => setValue(e.detail.value)}>
        <GalleryFull
          href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='6.6' cy='1.3' r='0.5' fill='%23f6edd2'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%238f430f' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E"
        >
          <GalleryPicture
            src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='6.6' cy='1.3' r='0.5' fill='%23f6edd2'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%238f430f' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E"
            alt="The tent on a field, closed"
            width="800"
            height="600"
          />
        </GalleryFull>
        <Choice aria-label="The tent, pictures">
          <ChoiceItem
            value="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='6.6' cy='1.3' r='0.5' fill='%23f6edd2'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%238f430f' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E"
            aria-checked={value === 'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'800\' height=\'600\' viewBox=\'0 0 8 6\'%3E%3Cpath fill=\'%23d3e4ea\' d=\'M0 0h8v6h-8z\'/%3E%3Cpath fill=\'%236d8052\' d=\'M0 4.5h8v1.5h-8z\'/%3E%3Ccircle cx=\'6.6\' cy=\'1.3\' r=\'0.5\' fill=\'%23f6edd2\'/%3E%3Cpath fill=\'%23c2641d\' d=\'M4 1.4L6.4 5H1.6z\'/%3E%3Cpath fill=\'%238f430f\' d=\'M4 1.4L6.4 5H4z\'/%3E%3C/svg%3E'}
          >
            <img
              src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='6.6' cy='1.3' r='0.5' fill='%23f6edd2'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%238f430f' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E"
              alt="The tent on a field, closed"
              width="100"
              height="100"
            />
          </ChoiceItem>
          <ChoiceItem
            value="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%233d2c22' d='M4 2.2L5 5H3z'/%3E%3C/svg%3E"
            aria-checked={value === 'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'800\' height=\'600\' viewBox=\'0 0 8 6\'%3E%3Cpath fill=\'%23d3e4ea\' d=\'M0 0h8v6h-8z\'/%3E%3Cpath fill=\'%236d8052\' d=\'M0 4.5h8v1.5h-8z\'/%3E%3Cpath fill=\'%23c2641d\' d=\'M4 1.4L6.4 5H1.6z\'/%3E%3Cpath fill=\'%233d2c22\' d=\'M4 2.2L5 5H3z\'/%3E%3C/svg%3E'}
          >
            <img
              src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%233d2c22' d='M4 2.2L5 5H3z'/%3E%3C/svg%3E"
              alt="The tent with its door open"
              width="100"
              height="100"
            />
          </ChoiceItem>
          <ChoiceItem
            value="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='800' viewBox='0 0 6 8'%3E%3Cpath fill='%23e2dccf' d='M0 0h6v8h-6z'/%3E%3Cpath fill='%23c2641d' d='M1.6 2.4h2.8v4.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 3.1h2.8v0.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 5.6h2.8v0.4h-2.8z'/%3E%3C/svg%3E"
            aria-checked={value === 'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'600\' height=\'800\' viewBox=\'0 0 6 8\'%3E%3Cpath fill=\'%23e2dccf\' d=\'M0 0h6v8h-6z\'/%3E%3Cpath fill=\'%23c2641d\' d=\'M1.6 2.4h2.8v4.4h-2.8z\'/%3E%3Cpath fill=\'%233d2c22\' d=\'M1.6 3.1h2.8v0.4h-2.8z\'/%3E%3Cpath fill=\'%233d2c22\' d=\'M1.6 5.6h2.8v0.4h-2.8z\'/%3E%3C/svg%3E'}
          >
            <img
              src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='800' viewBox='0 0 6 8'%3E%3Cpath fill='%23e2dccf' d='M0 0h6v8h-6z'/%3E%3Cpath fill='%23c2641d' d='M1.6 2.4h2.8v4.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 3.1h2.8v0.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 5.6h2.8v0.4h-2.8z'/%3E%3C/svg%3E"
              alt="The tent in its bag"
              width="100"
              height="100"
            />
          </ChoiceItem>
          <ChoiceItem
            value="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%231f2a44' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%2318202f' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='1.4' cy='1.2' r='0.4' fill='%23f6edd2'/%3E%3Cpath fill='%23f3bd63' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%23dd9440' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E"
            aria-checked={value === 'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'800\' height=\'600\' viewBox=\'0 0 8 6\'%3E%3Cpath fill=\'%231f2a44\' d=\'M0 0h8v6h-8z\'/%3E%3Cpath fill=\'%2318202f\' d=\'M0 4.5h8v1.5h-8z\'/%3E%3Ccircle cx=\'1.4\' cy=\'1.2\' r=\'0.4\' fill=\'%23f6edd2\'/%3E%3Cpath fill=\'%23f3bd63\' d=\'M4 1.4L6.4 5H1.6z\'/%3E%3Cpath fill=\'%23dd9440\' d=\'M4 1.4L6.4 5H4z\'/%3E%3C/svg%3E'}
          >
            <img
              src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%231f2a44' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%2318202f' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='1.4' cy='1.2' r='0.4' fill='%23f6edd2'/%3E%3Cpath fill='%23f3bd63' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%23dd9440' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E"
              alt="The tent at night, with a light in it"
              width="100"
              height="100"
            />
          </ChoiceItem>
          <ChoiceItem
            value="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600' viewBox='0 0 6 6'%3E%3Cpath fill='%237c8f63' d='M0 0h6v6h-6z'/%3E%3Cpath fill='%23e2dccf' d='M2.7 1.2h.6v3l-.3.8-.3-.8z'/%3E%3Cpath fill='%233d2c22' d='M0 .6L3 1.7v.3L0 .9z'/%3E%3C/svg%3E"
            hidden
            aria-checked={value === 'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'600\' height=\'600\' viewBox=\'0 0 6 6\'%3E%3Cpath fill=\'%237c8f63\' d=\'M0 0h6v6h-6z\'/%3E%3Cpath fill=\'%23e2dccf\' d=\'M2.7 1.2h.6v3l-.3.8-.3-.8z\'/%3E%3Cpath fill=\'%233d2c22\' d=\'M0 .6L3 1.7v.3L0 .9z\'/%3E%3C/svg%3E'}
          >
            <img
              src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600' viewBox='0 0 6 6'%3E%3Cpath fill='%237c8f63' d='M0 0h6v6h-6z'/%3E%3Cpath fill='%23e2dccf' d='M2.7 1.2h.6v3l-.3.8-.3-.8z'/%3E%3Cpath fill='%233d2c22' d='M0 .6L3 1.7v.3L0 .9z'/%3E%3C/svg%3E"
              alt="One peg and its line"
              width="100"
              height="100"
            />
          </ChoiceItem>
        </Choice>
        <GalleryMore data-opens="pictures">All 5 pictures</GalleryMore>
      </Gallery>
      <Sheet id="pictures">
        <SheetHeading>The tent</SheetHeading>
        <GalleryClose>Close</GalleryClose>
        <SheetBody>
          <GalleryAll>
            <GalleryShot>
              <GalleryWhole
                href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='6.6' cy='1.3' r='0.5' fill='%23f6edd2'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%238f430f' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E"
              >
                <img
                  src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='6.6' cy='1.3' r='0.5' fill='%23f6edd2'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%238f430f' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E"
                  alt="The tent on a field, closed"
                  loading="lazy"
                  width="400"
                  height="400"
                />
              </GalleryWhole>
            </GalleryShot>
            <GalleryShot>
              <GalleryWhole
                href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%233d2c22' d='M4 2.2L5 5H3z'/%3E%3C/svg%3E"
              >
                <img
                  src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%233d2c22' d='M4 2.2L5 5H3z'/%3E%3C/svg%3E"
                  alt="The tent with its door open"
                  loading="lazy"
                  width="400"
                  height="400"
                />
              </GalleryWhole>
            </GalleryShot>
            <GalleryShot>
              <GalleryWhole
                href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='800' viewBox='0 0 6 8'%3E%3Cpath fill='%23e2dccf' d='M0 0h6v8h-6z'/%3E%3Cpath fill='%23c2641d' d='M1.6 2.4h2.8v4.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 3.1h2.8v0.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 5.6h2.8v0.4h-2.8z'/%3E%3C/svg%3E"
              >
                <img
                  src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='800' viewBox='0 0 6 8'%3E%3Cpath fill='%23e2dccf' d='M0 0h6v8h-6z'/%3E%3Cpath fill='%23c2641d' d='M1.6 2.4h2.8v4.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 3.1h2.8v0.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 5.6h2.8v0.4h-2.8z'/%3E%3C/svg%3E"
                  alt="The tent in its bag"
                  loading="lazy"
                  width="400"
                  height="400"
                />
              </GalleryWhole>
            </GalleryShot>
            <GalleryShot>
              <GalleryWhole
                href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%231f2a44' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%2318202f' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='1.4' cy='1.2' r='0.4' fill='%23f6edd2'/%3E%3Cpath fill='%23f3bd63' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%23dd9440' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E"
              >
                <img
                  src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%231f2a44' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%2318202f' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='1.4' cy='1.2' r='0.4' fill='%23f6edd2'/%3E%3Cpath fill='%23f3bd63' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%23dd9440' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E"
                  alt="The tent at night, with a light in it"
                  loading="lazy"
                  width="400"
                  height="400"
                />
              </GalleryWhole>
            </GalleryShot>
            <GalleryShot>
              <GalleryWhole
                href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600' viewBox='0 0 6 6'%3E%3Cpath fill='%237c8f63' d='M0 0h6v6h-6z'/%3E%3Cpath fill='%23e2dccf' d='M2.7 1.2h.6v3l-.3.8-.3-.8z'/%3E%3Cpath fill='%233d2c22' d='M0 .6L3 1.7v.3L0 .9z'/%3E%3C/svg%3E"
              >
                <img
                  src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600' viewBox='0 0 6 6'%3E%3Cpath fill='%237c8f63' d='M0 0h6v6h-6z'/%3E%3Cpath fill='%23e2dccf' d='M2.7 1.2h.6v3l-.3.8-.3-.8z'/%3E%3Cpath fill='%233d2c22' d='M0 .6L3 1.7v.3L0 .9z'/%3E%3C/svg%3E"
                  alt="One peg and its line"
                  loading="lazy"
                  width="400"
                  height="400"
                />
              </GalleryWhole>
            </GalleryShot>
          </GalleryAll>
        </SheetBody>
      </Sheet>
    </>
  );
}
