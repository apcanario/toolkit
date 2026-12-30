// Made by ui/react.mjs from parts/plan.html. Do not edit.
import { Plan, PlanBack, PlanDays, PlanDesk, PlanEarlier, PlanEnds, PlanFacts, PlanHead, PlanHeading, PlanItem, PlanLater, PlanList, PlanLong, PlanLonger, PlanMore, PlanName, PlanNone, PlanNow, PlanPair, PlanPlot, PlanPut, PlanShorter, PlanStage, PlanState, PlanSummary, PlanText, PlanTold, PlanTools, PlanWhat, PlanWhen, PlanWho, PlanWord } from './lib/react/plan.js';

export function Example() {
  return (
    <Plan aria-labelledby="week-name" data-today="2026-01-08">
      <PlanHead>
        <PlanHeading id="week-name">Pottery, work in January</PlanHeading>
        <PlanText>The kiln is late, so the bowls wait.</PlanText>
      </PlanHead>
      <PlanStage hidden>
        <PlanPlot role="group" aria-label="The work, each with its days" data-now="Today" />
        <PlanDesk>
          <PlanNow>
            <PlanWhat />
            {" "}
            <PlanWhen />
            {" "}
            <PlanLong data-one={"{count} day"} data-text={"{count} days"} />
            {" "}
            <PlanMore />
          </PlanNow>
          <PlanTools role="group" aria-label="Move it" hidden>
            <PlanPair>
              <PlanWord>Move</PlanWord>
              <PlanEarlier aria-label="A day earlier" />
              <PlanLater aria-label="A day later" />
            </PlanPair>
            <PlanPair>
              <PlanWord>Length</PlanWord>
              <PlanShorter aria-label="A day shorter" />
              <PlanLonger aria-label="A day longer" />
            </PlanPair>
            <PlanEnds>
              <PlanPut data-kind="main">Done</PlanPut>
              <PlanBack data-kind="quiet">Cancel</PlanBack>
            </PlanEnds>
          </PlanTools>
        </PlanDesk>
      </PlanStage>
      <PlanNone hidden>No work yet. The first piece brings the plan.</PlanNone>
      <PlanTold
        data-taken={"{name} is in your hand. {when}, {long}"}
        data-text={"{when}, {long}"}
        data-put={"{name} is {when} now, {long}. It was {was}"}
        data-back={"{name} stays {when}"}
        data-no={"{name} cannot be moved"}
      />
      <PlanFacts open>
        <PlanSummary>The plan as a list</PlanSummary>
        <PlanList role="list">
          <PlanItem data-value="clay" data-from="2026-01-05" data-to="2026-01-06" data-is="done">
            <PlanName>Order the clay</PlanName>
            {" "}
            <PlanDays>January 5 – 6</PlanDays>
            {" "}
            <PlanWho>Potter</PlanWho>
            {" "}
            <PlanState>Done</PlanState>
          </PlanItem>
          <PlanItem data-value="kiln" data-from="2026-01-05" data-to="2026-01-07" data-is="late">
            <PlanName>Repair the kiln</PlanName>
            {" "}
            <PlanDays>January 5 – 7</PlanDays>
            {" "}
            <PlanWho>Kiln team</PlanWho>
            {" "}
            <PlanState>Late</PlanState>
          </PlanItem>
          <PlanItem data-value="bowls" data-from="2026-01-08" data-to="2026-01-13">
            <PlanName>Make 40 bowls</PlanName>
            {" "}
            <PlanDays>January 8 – 13</PlanDays>
            {" "}
            <PlanWho>Potter</PlanWho>
          </PlanItem>
          <PlanItem data-value="fire" data-from="2026-01-14" data-to="2026-01-15">
            <PlanName>Fire the bowls</PlanName>
            {" "}
            <PlanDays>January 14 – 15</PlanDays>
            {" "}
            <PlanWho>Kiln team</PlanWho>
          </PlanItem>
          <PlanItem data-value="market" data-from="2026-01-17" data-fixed>
            <PlanName>Market day</PlanName>
            {" "}
            <PlanDays>January 17</PlanDays>
            {" "}
            <PlanState>Fixed</PlanState>
          </PlanItem>
        </PlanList>
      </PlanFacts>
    </Plan>
  );
}
