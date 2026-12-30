// Made by ui/react.mjs from parts/work-table.html. Do not edit.
import { WorkTable, WorkTableAgain, WorkTableFoot, WorkTableNone, WorkTableWhole } from './lib/react/work-table.js';
import { Table, TableGrid } from './lib/react/table.js';
import { NothingHereText, NothingHereTitle } from './lib/react/nothing-here.js';
import { Button } from './lib/react/button.js';
import { Waiting, WaitingDone, WaitingFailed, WaitingSaid, WaitingSign, WaitingStart } from './lib/react/waiting.js';
import { Menu, MenuItem, MenuLine } from './lib/react/menu.js';

export function Example() {
  return (
    <WorkTable data-fixed="2">
      <Table>
        <TableGrid>
          <caption>Invoices of this year</caption>
          <thead>
            <tr>
              <th scope="col">
                <button type="button">Customer</button>
              </th>
              <th scope="col">
                <button type="button">Number</button>
              </th>
              <th scope="col">For what</th>
              <th scope="col" aria-sort="descending">
                <button type="button">Day</button>
              </th>
              <th scope="col" data-number="">
                <button type="button">Price</button>
              </th>
              <td data-act="" />
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Mill Bakery</th>
              <td>1042</td>
              <td data-long="">Oven mitts, four trays and the long shelf for the shop window</td>
              <td data-value="20260304">4 Mar</td>
              <td data-number="" data-value="240.00">240.00</td>
              <td data-act="">
                <button type="button" value="1042" aria-label="Actions for invoice 1042" />
              </td>
            </tr>
            <tr>
              <th scope="row">Harbour School</th>
              <td>1041</td>
              <td data-long="">Chairs</td>
              <td data-value="20260228">28 Feb</td>
              <td data-number="" data-value="75.50">75.50</td>
              <td data-act="">
                <button type="button" value="1041" aria-label="Actions for invoice 1041" />
              </td>
            </tr>
            <tr>
              <th scope="row">North Garage</th>
              <td>1039</td>
              <td data-long="">Paint for the doors and the gate, in two colours</td>
              <td data-value="20260221">21 Feb</td>
              <td data-number="" data-value="1180.00">1,180.00</td>
              <td data-act="">
                <button type="button" value="1039" aria-label="Actions for invoice 1039" />
              </td>
            </tr>
            <tr>
              <th scope="row">Old Mill Press</th>
              <td>1036</td>
              <td data-long="">Paper</td>
              <td data-value="20260209">9 Feb</td>
              <td data-number="" data-value="310.00">310.00</td>
              <td data-act="">
                <button type="button" value="1036" aria-label="Actions for invoice 1036" />
              </td>
            </tr>
            <tr>
              <th scope="row">West Clinic</th>
              <td>1034</td>
              <td data-long="">Lamps for the hall</td>
              <td data-value="20260202">2 Feb</td>
              <td data-number="" data-value="96.20">96.20</td>
              <td data-act="">
                <button type="button" value="1034" aria-label="Actions for invoice 1034" />
              </td>
            </tr>
          </tbody>
        </TableGrid>
      </Table>
      <WorkTableNone hidden>
        <NothingHereTitle>No invoices this year</NothingHereTitle>
        <NothingHereText>The first one comes with the first order.</NothingHereText>
        <Button type="button" data-el="offer">Write an invoice</Button>
      </WorkTableNone>
      <WorkTableFoot>
        <Waiting>
          <WaitingSign aria-hidden="true" hidden />
          <WaitingSaid role="status">
            <WaitingStart hidden>The invoices are on their way</WaitingStart>
            <WaitingDone hidden>5 invoices are there</WaitingDone>
            <WaitingFailed hidden>The invoices did not come</WaitingFailed>
          </WaitingSaid>
        </Waiting>
        <WorkTableAgain hidden>Load again</WorkTableAgain>
        <WorkTableWhole aria-pressed="false">Whole words</WorkTableWhole>
      </WorkTableFoot>
      <Menu data-el="menu" id="row-actions">
        <MenuItem value="open">Open</MenuItem>
        <MenuItem value="remind">Send a reminder</MenuItem>
        <MenuLine />
        <MenuItem value="void">Make it void</MenuItem>
      </Menu>
    </WorkTable>
  );
}
