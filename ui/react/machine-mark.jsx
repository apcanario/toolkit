// Made by ui/react.mjs from parts/machine-mark.html. Do not edit.
import { MachineMark, MachineMarkBox, MachineMarkFact, MachineMarkFacts, MachineMarkLine, MachineMarkLink, MachineMarkMade, MachineMarkName, MachineMarkOpener, MachineMarkText, MachineMarkTitle, MachineMarkValue, MachineMarkWords } from './lib/react/machine-mark.js';

export function Example() {
  return (
    <>
      <MachineMarkMade aria-labelledby="week-title">
        <MachineMarkTitle id="week-title">The week in two lines</MachineMarkTitle>
        <MachineMarkWords>Flour costs 12 percent more than last year. Rye bread sold best on Friday.</MachineMarkWords>
        <MachineMark>
          <MachineMarkOpener popoverTarget="week-mark">Written by a machine</MachineMarkOpener>
          <MachineMarkBox id="week-mark">
            <MachineMarkText>A machine read the numbers of the week and wrote these lines. It can be wrong: look at the numbers before you use them.</MachineMarkText>
            <MachineMarkFacts>
              <MachineMarkFact>
                <MachineMarkName>Made from</MachineMarkName>
                <MachineMarkValue>14 invoices, 6 days of sales</MachineMarkValue>
              </MachineMarkFact>
              <MachineMarkFact>
                <MachineMarkName>Made on</MachineMarkName>
                <MachineMarkValue>28 December, 06:00</MachineMarkValue>
              </MachineMarkFact>
              <MachineMarkFact>
                <MachineMarkName>Checked by</MachineMarkName>
                <MachineMarkValue>Nobody yet</MachineMarkValue>
              </MachineMarkFact>
            </MachineMarkFacts>
            <MachineMarkLink href="#week-title">See the 14 invoices</MachineMarkLink>
          </MachineMarkBox>
        </MachineMark>
      </MachineMarkMade>
      <MachineMarkLine>
        <MachineMarkWords as="span">Sales in January: 48,200</MachineMarkWords>
        <MachineMark data-small>
          <MachineMarkOpener popoverTarget="sales-mark" aria-label="Machine: how it came to 48,200" />
          <MachineMarkBox id="sales-mark">
            <MachineMarkText>Worked out by a machine from the last three Januaries. Most years it is wrong by up to 4,000.</MachineMarkText>
          </MachineMarkBox>
        </MachineMark>
      </MachineMarkLine>
    </>
  );
}
