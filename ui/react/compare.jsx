// Made by ui/react.mjs from parts/compare.html. Do not edit.
import { useState } from 'react';
import { Compare, CompareDown, CompareFirst, CompareFirstName, CompareFoot, CompareLeft, CompareLess, CompareLine, CompareMore, CompareMoves, CompareNames, CompareRight, CompareSecond, CompareSecondName, CompareSize, CompareStage, CompareUp } from './lib/react/compare.js';

export function Example() {
  const [value, setValue] = useState('50');
  return (
    <Compare aria-label="The house at the corner">
      <CompareNames>
        <CompareFirstName data-kind="quiet" data-controlled>Before</CompareFirstName>
        <CompareSecondName data-kind="quiet" data-controlled>After</CompareSecondName>
      </CompareNames>
      <CompareStage>
        <CompareFirst>
          <img
            src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 80 60'%3E%3Cpath fill='%23d5d3cd' d='M0 0h80v60h-80z'/%3E%3Cpath fill='%238f8b83' d='M0 54h80v6h-80z'/%3E%3Cpath fill='%23b9b3a6' d='M14 10h52v44h-52z'/%3E%3Cpath fill='%236f6a60' d='M12 7h56v3h-56z'/%3E%3Cpath fill='%238a8376' d='M20 15h6v9h-6zM37 15h6v9h-6zM20 29h6v9h-6zM37 29h6v9h-6z'/%3E%3Cpath fill='%23a49d8f' d='M54 15h6v9h-6zM54 29h6v9h-6z'/%3E%3Cpath fill='%237a7367' d='M20 43h10v11h-10zM37 43h23v7h-23z'/%3E%3C/svg%3E"
            alt="The front of the house in 2019: grey, with walls where windows were"
            width="800"
            height="600"
          />
        </CompareFirst>
        <CompareSecond>
          <img
            src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='240' viewBox='0 0 80 60'%3E%3Cpath fill='%23d5d3cd' d='M0 0h80v60h-80z'/%3E%3Cpath fill='%238f8b83' d='M0 54h80v6h-80z'/%3E%3Cpath fill='%23f1efe9' d='M14 10h52v44h-52z'/%3E%3Cpath fill='%231b1b1b' d='M12 7h56v3h-56z'/%3E%3Cpath fill='%232f4a5c' d='M20 15h6v9h-6zM37 15h6v9h-6zM54 15h6v9h-6zM20 29h6v9h-6zM37 29h6v9h-6zM54 29h6v9h-6z'/%3E%3Cpath fill='%23d9480f' d='M17 40h46v3h-46z'/%3E%3Cpath fill='%231b1b1b' d='M20 43h10v11h-10z'/%3E%3Cpath fill='%232f4a5c' d='M34 43h26v9h-26z'/%3E%3C/svg%3E"
            alt="The same front in 2026: white, with nine openings and an orange roof over the shop"
            width="320"
            height="240"
          />
        </CompareSecond>
        <CompareLine min="0" max="100" aria-label="How much of each one sees" value={value} onInput={e => setValue(e.currentTarget.value)} />
      </CompareStage>
      <CompareFoot>
        <div>
          <CompareLess data-sign="minus" aria-label="Smaller" />
          <CompareSize data-text={"{n} %"}>100 %</CompareSize>
          <CompareMore data-sign="plus" aria-label="Larger" />
        </div>
        <CompareMoves role="group" aria-label="Move the picture" hidden>
          <CompareLeft data-sign="left" aria-label="To the left" />
          <CompareUp data-sign="up" aria-label="Up" />
          <CompareDown data-sign="down" aria-label="Down" />
          <CompareRight data-sign="right" aria-label="To the right" />
        </CompareMoves>
      </CompareFoot>
    </Compare>
  );
}
