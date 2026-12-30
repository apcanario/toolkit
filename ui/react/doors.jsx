// Made by ui/react.mjs from parts/doors.html. Do not edit.
import { Doors, DoorsBody, DoorsDoor, DoorsHead, DoorsName } from './lib/react/doors.js';

export function Example() {
  return (
    <Doors>
      <DoorsDoor>
        <DoorsHead>
          <DoorsName aria-expanded="true">Ground</DoorsName>
        </DoorsHead>
        <DoorsBody>
          <p data-own="">The shop, open to the street on two sides. Bread comes out at seven.</p>
        </DoorsBody>
      </DoorsDoor>
      <DoorsDoor>
        <DoorsHead>
          <DoorsName aria-expanded="false">First floor</DoorsName>
        </DoorsHead>
        <DoorsBody>
          <p data-own="">The kitchen, with two ovens and one long table. Nobody goes through it.</p>
        </DoorsBody>
      </DoorsDoor>
      <DoorsDoor>
        <DoorsHead>
          <DoorsName aria-expanded="false">Roof</DoorsName>
        </DoorsHead>
        <DoorsBody>
          <p data-own="">Herbs in boxes, and the water for them. The stairs are at the back.</p>
        </DoorsBody>
      </DoorsDoor>
    </Doors>
  );
}
