// Made by ui/react.mjs from parts/count.html. Do not edit.
import { Count, CountEntry, CountGroup, CountMark, CountName, CountNumber, CountThing, CountWords } from './lib/react/count.js';

export function Example() {
  return (
    <CountGroup role="list" aria-label="Office">
      <CountEntry>
        <CountThing>
          {"Messages "}
          <Count data-count="3" data-one="1 new" data-text={"{count} new"}>
            <CountNumber aria-hidden="true">3</CountNumber>
            <CountWords>3 new</CountWords>
          </Count>
        </CountThing>
      </CountEntry>
      <CountEntry>
        <CountThing>
          {"Orders "}
          <Count data-count="128" data-one="1 new" data-text={"{count} new"}>
            <CountNumber aria-hidden="true">99+</CountNumber>
            <CountWords>128 new</CountWords>
          </Count>
        </CountThing>
      </CountEntry>
      <CountEntry>
        <CountThing>
          {"Customers "}
          <Count data-count="12" data-one="1 in all" data-text={"{count} in all"} data-quiet>
            <CountNumber aria-hidden="true">12</CountNumber>
            <CountWords>12 in all</CountWords>
          </Count>
        </CountThing>
      </CountEntry>
      <CountEntry>
        <CountThing>
          <CountMark>
            <svg data-own="" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M4 14.500h12M5.500 14.500V9a4.500 4.500 0 0 1 9 0v5.500M8.500 17h3" />
            </svg>
            <CountName>Notices</CountName>
            {" "}
            <Count data-count="7" data-one="1 new" data-text={"{count} new"}>
              <CountNumber aria-hidden="true">7</CountNumber>
              <CountWords>7 new</CountWords>
            </Count>
          </CountMark>
        </CountThing>
      </CountEntry>
      <CountEntry>
        <CountThing>
          <CountMark>
            <svg data-own="" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M4 14.500h12M5.500 14.500V9a4.500 4.500 0 0 1 9 0v5.500M8.500 17h3" />
            </svg>
            <CountName>Changes</CountName>
            {" "}
            <Count data-count="1" data-one="something new" data-text="something new">
              <CountWords>something new</CountWords>
            </Count>
          </CountMark>
        </CountThing>
      </CountEntry>
    </CountGroup>
  );
}
