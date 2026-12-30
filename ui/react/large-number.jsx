// Made by ui/react.mjs from parts/large-number.html. Do not edit.
import { LargeNumber, LargeNumberGroup, LargeNumberName, LargeNumberPlace, LargeNumberTrend, LargeNumberUnit, LargeNumberValue } from './lib/react/large-number.js';

export function Example() {
  return (
    <LargeNumberGroup role="list" aria-label="December in numbers">
      <LargeNumberPlace>
        <LargeNumber>
          <LargeNumberName>Sales</LargeNumberName>
          <LargeNumberValue>
            {"12,480 "}
            <LargeNumberUnit>€</LargeNumberUnit>
          </LargeNumberValue>
          <LargeNumberTrend data-way="up">8 % more than in November</LargeNumberTrend>
        </LargeNumber>
      </LargeNumberPlace>
      <LargeNumberPlace>
        <LargeNumber as="a" href="#late">
          <LargeNumberName>Late invoices</LargeNumberName>
          <LargeNumberValue>7</LargeNumberValue>
          <LargeNumberTrend data-way="up" data-bad>3 more than in November</LargeNumberTrend>
        </LargeNumber>
      </LargeNumberPlace>
      <LargeNumberPlace>
        <LargeNumber>
          <LargeNumberName>Orders sent back</LargeNumberName>
          <LargeNumberValue>4</LargeNumberValue>
          <LargeNumberTrend data-way="down">2 fewer than in November</LargeNumberTrend>
        </LargeNumber>
      </LargeNumberPlace>
      <LargeNumberPlace>
        <LargeNumber>
          <LargeNumberName>Time until paid</LargeNumberName>
          <LargeNumberValue>
            {"19 "}
            <LargeNumberUnit>days</LargeNumberUnit>
          </LargeNumberValue>
          <LargeNumberTrend data-way="same">The same as in November</LargeNumberTrend>
        </LargeNumber>
      </LargeNumberPlace>
      <LargeNumberPlace>
        <LargeNumber data-is="work">
          <LargeNumberName>New customers</LargeNumberName>
          <LargeNumberValue>On its way</LargeNumberValue>
        </LargeNumber>
      </LargeNumberPlace>
      <LargeNumberPlace>
        <LargeNumber>
          <LargeNumberName>Orders from the shop</LargeNumberName>
          <LargeNumberValue data-none>The shop opens in January</LargeNumberValue>
        </LargeNumber>
      </LargeNumberPlace>
    </LargeNumberGroup>
  );
}
