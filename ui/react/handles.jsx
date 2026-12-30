// Made by ui/react.mjs from parts/handles.html. Do not edit.
import { Handles, HandlesBox, HandlesGrip, HandlesGrips, HandlesNumbers, HandlesThing, HandlesTold, HandlesTurn } from './lib/react/handles.js';
import { Stage, StageFoot, StageMoves, StageSeen, StageSize, StageView, StageWork } from './lib/react/stage.js';
import { Button } from './lib/react/button.js';
import { Field, FieldLabel } from './lib/react/field.js';
import { NumberField, NumberFieldInput, NumberFieldLess, NumberFieldMore } from './lib/react/number-field.js';

export function Example() {
  return (
    <Handles>
      <Stage>
        <StageSeen aria-hidden="true" />
        <StageView role="group" tabIndex={0} aria-label="The poster of the open house">
          <StageWork>
            <img
              src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='840' viewBox='0 0 600 840'%3E%3Cpath fill='%23f4f1ea' d='M0 0h600v840H0z'/%3E%3Cpath fill='%23d9480f' d='M40 40h520v300H40z'/%3E%3Cpath fill='%231b1b1b' d='M160 120h280v220H160zM140 100h320v20H140z'/%3E%3Cpath fill='%23f4f1ea' d='M190 150h40v50h-40zM280 150h40v50h-40zM370 150h40v50h-40zM190 230h40v50h-40zM370 230h40v50h-40zM275 250h50v90h-50z'/%3E%3Cg fill='%231b1b1b' font-family='sans-serif'%3E%3Ctext x='40' y='430' font-size='72' font-weight='700'%3EOpen house%3C/text%3E%3Ctext x='40' y='480' font-size='30'%3ESaturday 16 May, ten to six%3C/text%3E%3Cpath d='M40 520h520v2H40z'/%3E%3Cg font-size='16'%3E%3Ctext x='40' y='556'%3E10:00  The shop opens, with bread from the first oven%3C/text%3E%3Ctext x='40' y='584'%3E11:30  Up the stairs: four rooms, and who lived in them%3C/text%3E%3Ctext x='40' y='612'%3E13:00  Soup in the yard%3C/text%3E%3Ctext x='40' y='640'%3E15:00  How the roof was mended, with the beams to touch%3C/text%3E%3Ctext x='40' y='668'%3E17:00  Music on the first floor%3C/text%3E%3C/g%3E%3Cpath d='M40 700h520v2H40z'/%3E%3Ctext x='40' y='730' font-size='11'%3EThe house at the corner of Mill Street. The door to the yard has no step. No ticket is needed.%3C/text%3E%3Ctext x='40' y='750' font-size='8'%3EDrawn from the plans of 1904 and the photographs of 2019. Printed on paper that was a newspaper before.%3C/text%3E%3C/g%3E%3Cpath fill='%23d9480f' d='M40 780h520v20H40z'/%3E%3C/svg%3E"
              alt="Poster: Open house, Saturday 16 May, ten to six, with five things to see from ten to five"
              width={600}
              height={840}
            />
          </StageWork>
          <HandlesBox
            role="group"
            tabIndex={0}
            aria-label="The note on the ticket"
            data-x="340"
            data-y="190"
            data-wide="220"
            data-high="110"
            data-turn="350"
          >
            <HandlesThing
              alt=""
              width={220}
              height={110}
              src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='110' viewBox='0 0 220 110' preserveAspectRatio='none'%3E%3Cpath fill='%231b1b1b' d='M0 0h220v110H0z'/%3E%3Cpath fill='none' stroke='%23f4f1ea' stroke-width='3' d='M8 8h204v94H8z'/%3E%3Cg fill='%23f4f1ea' font-family='sans-serif' text-anchor='middle'%3E%3Ctext x='110' y='58' font-size='38' font-weight='700'%3EFree%3C/text%3E%3Ctext x='110' y='84' font-size='18'%3Eno ticket%3C/text%3E%3C/g%3E%3C/svg%3E"
            />
            <HandlesGrips aria-hidden="true">
              <HandlesGrip data-way="top left" />
              <HandlesGrip data-way="top" />
              <HandlesGrip data-way="top right" />
              <HandlesGrip data-way="right" />
              <HandlesGrip data-way="bottom right" />
              <HandlesGrip data-way="bottom" />
              <HandlesGrip data-way="bottom left" />
              <HandlesGrip data-way="left" />
              <HandlesTurn />
            </HandlesGrips>
          </HandlesBox>
        </StageView>
        <StageFoot>
          <div>
            <Button type="button" data-el="less" data-sign="minus" aria-label="Smaller" />
            <StageSize data-text={"{n} %"}>100 %</StageSize>
            <Button type="button" data-el="more" data-sign="plus" aria-label="Larger" />
          </div>
          <div>
            <Button type="button" data-el="whole">Whole</Button>
            <Button type="button" data-el="wide">Width</Button>
          </div>
          <StageMoves role="group" aria-label="Move the work">
            <Button type="button" data-el="left" data-sign="left" aria-label="To the left" />
            <Button type="button" data-el="up" data-sign="up" aria-label="Up" />
            <Button type="button" data-el="down" data-sign="down" aria-label="Down" />
            <Button type="button" data-el="right" data-sign="right" aria-label="To the right" />
          </StageMoves>
        </StageFoot>
      </Stage>
      <HandlesNumbers role="group" aria-label="Place and size in px">
        <Field>
          <FieldLabel htmlFor="box-x">From the left</FieldLabel>
          <NumberField>
            <NumberFieldInput data-number="x" id="box-x" inputMode="decimal" step="any" data-by="10" defaultValue="340" />
            <NumberFieldLess tabIndex={-1} aria-label="From the left: less" />
            <NumberFieldMore tabIndex={-1} aria-label="From the left: more" />
          </NumberField>
        </Field>
        <Field>
          <FieldLabel htmlFor="box-y">From the top</FieldLabel>
          <NumberField>
            <NumberFieldInput data-number="y" id="box-y" inputMode="decimal" step="any" data-by="10" defaultValue="190" />
            <NumberFieldLess tabIndex={-1} aria-label="From the top: less" />
            <NumberFieldMore tabIndex={-1} aria-label="From the top: more" />
          </NumberField>
        </Field>
        <Field>
          <FieldLabel htmlFor="box-wide">Width</FieldLabel>
          <NumberField>
            <NumberFieldInput data-number="wide" id="box-wide" inputMode="decimal" step="any" data-by="10" defaultValue="220" />
            <NumberFieldLess tabIndex={-1} aria-label="Width: less" />
            <NumberFieldMore tabIndex={-1} aria-label="Width: more" />
          </NumberField>
        </Field>
        <Field>
          <FieldLabel htmlFor="box-high">Height</FieldLabel>
          <NumberField>
            <NumberFieldInput data-number="high" id="box-high" inputMode="decimal" step="any" data-by="10" defaultValue="110" />
            <NumberFieldLess tabIndex={-1} aria-label="Height: less" />
            <NumberFieldMore tabIndex={-1} aria-label="Height: more" />
          </NumberField>
        </Field>
        <Field>
          <FieldLabel htmlFor="box-turn">Turn in degrees</FieldLabel>
          <NumberField>
            <NumberFieldInput data-number="turn" id="box-turn" inputMode="decimal" step="any" data-by="5" defaultValue="350" />
            <NumberFieldLess tabIndex={-1} aria-label="Turn in degrees: less" />
            <NumberFieldMore tabIndex={-1} aria-label="Turn in degrees: more" />
          </NumberField>
        </Field>
      </HandlesNumbers>
      <HandlesTold data-text={"{name}: {x} from the left, {y} from the top, {wide} by {high}, turned {turn} degrees"} />
    </Handles>
  );
}
