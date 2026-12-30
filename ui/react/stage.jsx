// Made by ui/react.mjs from parts/stage.html. Do not edit.
import { Stage, StageDown, StageFoot, StageLeft, StageLess, StageMore, StageMoves, StageRight, StageSeen, StageSize, StageUp, StageView, StageWhole, StageWide, StageWork } from './lib/react/stage.js';

export function Example() {
  return (
    <Stage place={{ zoom: 1.5 }}>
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
      </StageView>
      <StageFoot>
        <div>
          <StageLess data-sign="minus" aria-label="Smaller" />
          <StageSize data-text={"{n} %"}>100 %</StageSize>
          <StageMore data-sign="plus" aria-label="Larger" />
        </div>
        <div>
          <StageWhole>Whole</StageWhole>
          <StageWide>Width</StageWide>
        </div>
        <StageMoves role="group" aria-label="Move the work">
          <StageLeft data-sign="left" aria-label="To the left" />
          <StageUp data-sign="up" aria-label="Up" />
          <StageDown data-sign="down" aria-label="Down" />
          <StageRight data-sign="right" aria-label="To the right" />
        </StageMoves>
      </StageFoot>
    </Stage>
  );
}
