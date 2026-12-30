// Made by ui/react.mjs from parts/large-picture.html. Do not edit.
import { LargePicture, LargePictureAfter, LargePictureAt, LargePictureBefore, LargePictureClose, LargePictureEnlarge, LargePictureFailed, LargePictureFoot, LargePictureHead, LargePictureLess, LargePictureMap, LargePictureMore, LargePicturePicture, LargePicturePictures, LargePictureSaid, LargePictureSeen, LargePictureSize, LargePictureStage, LargePictureStart, LargePictureTold, LargePictureTurn, LargePictureView } from './lib/react/large-picture.js';
import { SheetHeading } from './lib/react/sheet.js';

export function Example() {
  return (
    <LargePicture>
      <LargePicturePictures role="list" aria-label="The tent, pictures">
        <li>
          <LargePictureEnlarge
            href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='6.6' cy='1.3' r='0.5' fill='%23f6edd2'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%238f430f' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E"
          >
            <img
              src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='6.6' cy='1.3' r='0.5' fill='%23f6edd2'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%238f430f' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E"
              alt="The tent on a field, closed"
              width={800}
              height={600}
            />
          </LargePictureEnlarge>
        </li>
        <li>
          <LargePictureEnlarge
            href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%233d2c22' d='M4 2.2L5 5H3z'/%3E%3C/svg%3E"
          >
            <img
              src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%233d2c22' d='M4 2.2L5 5H3z'/%3E%3C/svg%3E"
              alt="The tent with its door open"
              width={800}
              height={600}
            />
          </LargePictureEnlarge>
        </li>
        <li>
          <LargePictureEnlarge
            href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='800' viewBox='0 0 6 8'%3E%3Cpath fill='%23e2dccf' d='M0 0h6v8h-6z'/%3E%3Cpath fill='%23c2641d' d='M1.6 2.4h2.8v4.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 3.1h2.8v0.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 5.6h2.8v0.4h-2.8z'/%3E%3C/svg%3E"
          >
            <img
              src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='800' viewBox='0 0 6 8'%3E%3Cpath fill='%23e2dccf' d='M0 0h6v8h-6z'/%3E%3Cpath fill='%23c2641d' d='M1.6 2.4h2.8v4.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 3.1h2.8v0.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 5.6h2.8v0.4h-2.8z'/%3E%3C/svg%3E"
              alt="The tent in its bag"
              width={600}
              height={800}
            />
          </LargePictureEnlarge>
        </li>
        <li>
          <LargePictureEnlarge
            href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%231f2a44' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%2318202f' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='1.4' cy='1.2' r='0.4' fill='%23f6edd2'/%3E%3Cpath fill='%23f3bd63' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%23dd9440' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E"
          >
            <img
              src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%231f2a44' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%2318202f' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='1.4' cy='1.2' r='0.4' fill='%23f6edd2'/%3E%3Cpath fill='%23f3bd63' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%23dd9440' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E"
              alt="The tent at night, with a light in it"
              width={800}
              height={600}
            />
          </LargePictureEnlarge>
        </li>
      </LargePicturePictures>
      <LargePictureView>
        <LargePictureHead>
          <SheetHeading>The tent on a field, closed</SheetHeading>
          <LargePictureAt data-text={"{n} of {all}"}>1 of 4</LargePictureAt>
          <LargePictureClose data-sign="cross" aria-label="Close" />
        </LargePictureHead>
        <LargePictureStage>
          <LargePicturePicture alt="" draggable="false" />
          <LargePictureSaid role="status">
            <LargePictureStart hidden>The picture is on its way</LargePictureStart>
            <LargePictureFailed hidden>The large picture did not come. This is the small one</LargePictureFailed>
          </LargePictureSaid>
          <LargePictureMap aria-hidden="true" hidden>
            <LargePictureSeen />
          </LargePictureMap>
        </LargePictureStage>
        <LargePictureFoot>
          <div>
            <LargePictureBefore data-part="button" data-sign="before" aria-label="The one before" />
            <LargePictureAfter data-part="button" data-sign="after" aria-label="The next one" />
          </div>
          <div>
            <LargePictureLess data-part="button" data-sign="minus" aria-label="Smaller" />
            <LargePictureSize data-text={"{n} %"}>100 %</LargePictureSize>
            <LargePictureMore data-part="button" data-sign="plus" aria-label="Larger" />
          </div>
          <div>
            <LargePictureTurn data-part="button" data-sign="turn" aria-label="Turn to the right" />
          </div>
        </LargePictureFoot>
        <LargePictureTold role="status" data-picture={"{name}, {n} of {all}"} data-size={"{n} per cent"} data-turned={"Turned by {n} degrees"} />
      </LargePictureView>
    </LargePicture>
  );
}
