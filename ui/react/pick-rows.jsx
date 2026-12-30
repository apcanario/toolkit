// Made by ui/react.mjs from parts/pick-rows.html. Do not edit.
import { PickRows, PickRowsActs, PickRowsEntire, PickRowsNone, PickRowsValue } from './lib/react/pick-rows.js';
import { WorkTable, WorkTableFoot, WorkTableWhole } from './lib/react/work-table.js';
import { Table, TableGrid } from './lib/react/table.js';
import { NothingHereText, NothingHereTitle } from './lib/react/nothing-here.js';
import { Waiting, WaitingDone, WaitingFailed, WaitingSaid, WaitingSign, WaitingStart } from './lib/react/waiting.js';
import { ActOnManyClear, ActOnManyEvery, ActOnManySaid } from './lib/react/act-on-many.js';
import { Toolbar } from './lib/react/toolbar.js';
import { Button } from './lib/react/button.js';
import { Menu, MenuItem } from './lib/react/menu.js';

export function Example() {
  return (
    <PickRows data-total="214">
      <WorkTable>
        <Table>
          <TableGrid>
            <caption>Open invoices</caption>
            <thead>
              <tr>
                <td data-tick="">
                  <input type="checkbox" aria-label="Tick all on this page" />
                </td>
                <th scope="col">
                  <button type="button">Customer</button>
                </th>
                <th scope="col" aria-sort="descending">
                  <button type="button">Number</button>
                </th>
                <th scope="col">For what</th>
                <th scope="col" data-number="">
                  <button type="button">Price</button>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td data-tick="">
                  <input type="checkbox" value="1042" aria-label="Tick invoice 1042" defaultChecked />
                </td>
                <th scope="row">Mill Bakery</th>
                <td>1042</td>
                <td data-long="">Oven mitts, four trays and the long shelf for the shop window</td>
                <td data-number="" data-value="240.00">240.00</td>
              </tr>
              <tr>
                <td data-tick="">
                  <input type="checkbox" value="1041" aria-label="Tick invoice 1041" />
                </td>
                <th scope="row">Harbour School</th>
                <td>1041</td>
                <td data-long="">Chairs</td>
                <td data-number="" data-value="75.50">75.50</td>
              </tr>
              <tr>
                <td data-tick="">
                  <input type="checkbox" value="1039" aria-label="Tick invoice 1039" defaultChecked />
                </td>
                <th scope="row">North Garage</th>
                <td>1039</td>
                <td data-long="">Paint for the doors and the gate, in two colours</td>
                <td data-number="" data-value="1180.00">1,180.00</td>
              </tr>
              <tr>
                <td data-tick="">
                  <input type="checkbox" value="1036" aria-label="Tick invoice 1036" />
                </td>
                <th scope="row">Old Mill Press</th>
                <td>1036</td>
                <td data-long="">Paper</td>
                <td data-number="" data-value="310.00">310.00</td>
              </tr>
              <tr>
                <td data-tick="">
                  <input type="checkbox" value="1034" aria-label="Tick invoice 1034" />
                </td>
                <th scope="row">West Clinic</th>
                <td>1034</td>
                <td data-long="">Lamps for the hall</td>
                <td data-number="" data-value="96.20">96.20</td>
              </tr>
            </tbody>
          </TableGrid>
        </Table>
        <PickRowsNone hidden>
          <NothingHereTitle>No open invoices</NothingHereTitle>
          <NothingHereText>All of them are paid.</NothingHereText>
        </PickRowsNone>
        <WorkTableFoot>
          <Waiting>
            <WaitingSign aria-hidden="true" hidden />
            <WaitingSaid role="status">
              <WaitingStart hidden>The invoices are on their way</WaitingStart>
              <WaitingDone hidden>5 invoices are there</WaitingDone>
              <WaitingFailed hidden>The invoices did not come</WaitingFailed>
            </WaitingSaid>
          </Waiting>
          <WorkTableWhole aria-pressed="false">Whole words</WorkTableWhole>
        </WorkTableFoot>
      </WorkTable>
      <PickRowsValue name="invoices" hidden defaultValue={"1042\n1039"} />
      <PickRowsEntire name="all-invoices" hidden />
      <PickRowsActs data-count="2" data-none="Tick rows to act on them" data-one="1 ticked" data-text={"{count} ticked"}>
        <ActOnManySaid role="status">2 ticked</ActOnManySaid>
        <ActOnManyClear aria-label="Take all ticks away" />
        <ActOnManyEvery hidden>All 214</ActOnManyEvery>
        <Toolbar aria-label="For the ticked invoices">
          <Button type="button" data-el="tool" value="remind">Remind</Button>
          <Button type="button" data-el="tool" value="paid">Mark as paid</Button>
          <Button type="button" data-el="tool" value="void">Make void</Button>
          <Button type="button" data-el="more" popoverTarget="pick-rest" data-away>More</Button>
          <Menu data-el="menu" id="pick-rest">
            <MenuItem value="remind">Remind</MenuItem>
            <MenuItem value="paid">Mark as paid</MenuItem>
            <MenuItem value="void">Make void</MenuItem>
          </Menu>
        </Toolbar>
      </PickRowsActs>
    </PickRows>
  );
}
