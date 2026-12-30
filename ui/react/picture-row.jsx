// Made by ui/react.mjs from parts/picture-row.html. Do not edit.
import { PictureRow, PictureRowAfter, PictureRowAll, PictureRowAt, PictureRowBefore, PictureRowFoot, PictureRowHead, PictureRowHeading, PictureRowItem, PictureRowLine, PictureRowLink, PictureRowList, PictureRowMore, PictureRowName, PictureRowTold } from './lib/react/picture-row.js';

export function Example() {
  return (
    <PictureRow role="group" aria-labelledby="goes-with">
      <PictureRowHead>
        <PictureRowHeading id="goes-with">Goes with the tent</PictureRowHeading>
        <PictureRowAll href="#all">Show all 7</PictureRowAll>
      </PictureRowHead>
      <PictureRowList role="list">
        <PictureRowItem>
          <PictureRowLink href="#rain-cover">
            <img
              src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%233d2c22' d='M1.3 2h.2v3h-.2zM6.5 2h.2v3h-.2z'/%3E%3Cpath fill='%23c2641d' d='M.8 2.4L4 1.2l3.2 1.2v.5H.8z'/%3E%3C/svg%3E"
              alt="A rain cover, stretched over two poles"
              width="800"
              height="600"
              loading="lazy"
            />
            <PictureRowName>Rain cover</PictureRowName>
            <PictureRowMore>64 €</PictureRowMore>
          </PictureRowLink>
        </PictureRowItem>
        <PictureRowItem>
          <PictureRowLink href="#ground-sheet">
            <img
              src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23e2dccf' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%23c9bfa9' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%235b6e78' d='M1.8 2.5h4.4v2.500H1.8z'/%3E%3Cpath fill='%2341525b' d='M1.8 3.300h4.4v.2H1.8zM1.8 4.100h4.4v.2H1.8z'/%3E%3C/svg%3E"
              alt="A ground sheet, folded"
              width="800"
              height="600"
              loading="lazy"
            />
            <PictureRowName>Ground sheet</PictureRowName>
            <PictureRowMore>28 €</PictureRowMore>
          </PictureRowLink>
        </PictureRowItem>
        <PictureRowItem>
          <PictureRowLink href="#lamp">
            <img
              src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%231f2a44' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%2318202f' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%233d2c22' d='M2.900 1h2.200v.2H2.900zM2.900 1h.2v1h-.2zM4.900 1h.2v1h-.2zM2.500 4.400h3V5h-3z'/%3E%3Cpath fill='%23f3bd63' d='M2.700 2h2.600v2.400H2.700z'/%3E%3C/svg%3E"
              alt="A lamp with a handle, lit"
              width="800"
              height="600"
              loading="lazy"
            />
            <PictureRowName>Lamp</PictureRowName>
            <PictureRowMore>35 €</PictureRowMore>
          </PictureRowLink>
        </PictureRowItem>
        <PictureRowItem>
          <PictureRowLink href="#pegs">
            <img
              src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23e2dccf' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%23c9bfa9' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%233d2c22' d='M1.500 1.200h.7v.3h-.4V4.500l-.15.4-.15-.4z'/%3E%3Cpath fill='%233d2c22' d='M2.900 1.200h.7v.3h-.4V4.500l-.15.4-.15-.4z'/%3E%3Cpath fill='%233d2c22' d='M4.300 1.200h.7v.3h-.4V4.500l-.15.4-.15-.4z'/%3E%3Cpath fill='%233d2c22' d='M5.700 1.200h.7v.3h-.4V4.500l-.15.4-.15-.4z'/%3E%3C/svg%3E"
              alt="Four pegs beside each other"
              width="800"
              height="600"
              loading="lazy"
            />
            <PictureRowName>Pegs, 10</PictureRowName>
            <PictureRowMore>9 €</PictureRowMore>
          </PictureRowLink>
        </PictureRowItem>
        <PictureRowItem>
          <PictureRowLink href="#stove">
            <img
              src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23e2dccf' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%23c9bfa9' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%235b6e78' d='M2.700 3h2.600v2H2.700z'/%3E%3Cpath fill='%233d2c22' d='M3.700 2.300h.6V3h-.6zM2.200 2h3.600v.3H2.200z'/%3E%3Cpath fill='%23c2641d' d='M2.700 3.700h2.600v.5H2.700z'/%3E%3C/svg%3E"
              alt="A gas stove with its bottle"
              width="800"
              height="600"
              loading="lazy"
            />
            <PictureRowName>Stove</PictureRowName>
            <PictureRowMore>48 €</PictureRowMore>
          </PictureRowLink>
        </PictureRowItem>
        <PictureRowItem>
          <PictureRowLink href="#sleeping-bag">
            <img
              src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23e2dccf' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%23c9bfa9' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%236d8052' d='M1.700 2.800h4.600V5H1.700z'/%3E%3Cpath fill='%233d2c22' d='M2.600 2.800h.3V5h-.3zM5.100 2.800h.3V5h-.3z'/%3E%3C/svg%3E"
              alt="A sleeping bag, rolled up"
              width="800"
              height="600"
              loading="lazy"
            />
            <PictureRowName>Sleeping bag</PictureRowName>
            <PictureRowMore>79 €</PictureRowMore>
          </PictureRowLink>
        </PictureRowItem>
        <PictureRowItem>
          <PictureRowLink href="#mug">
            <img
              src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23e2dccf' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%23c9bfa9' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%237d8d95' d='M2.700 2.200h2.400V5H2.700z'/%3E%3Cpath fill='%2341525b' d='M5.100 2.700h1v1.600h-1V4h.7V3h-.7zM2.700 2.200h2.400v.2H2.700z'/%3E%3C/svg%3E"
              alt="A mug of steel"
              width="800"
              height="600"
              loading="lazy"
            />
            <PictureRowName>Mug</PictureRowName>
            <PictureRowMore>7 €</PictureRowMore>
          </PictureRowLink>
        </PictureRowItem>
      </PictureRowList>
      <PictureRowFoot hidden>
        <PictureRowLine aria-hidden="true" />
        <PictureRowAt data-text={"{from} to {to} of {all}"} data-one={"{n} of {all}"}>1 to 2 of 7</PictureRowAt>
        <PictureRowBefore data-sign="before" aria-label="Pictures before" />
        <PictureRowAfter data-sign="after" aria-label="More pictures" />
      </PictureRowFoot>
      <PictureRowTold role="status" />
    </PictureRow>
  );
}
