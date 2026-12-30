// Made by ui/react.mjs from parts/cells-to-edit.html. Do not edit.
import { CellsToEdit, CellsToEditDone, CellsToEditError, CellsToEditFailed, CellsToEditFields, CellsToEditOutcome, CellsToEditSaid, CellsToEditStart } from './lib/react/cells-to-edit.js';
import { WorkTable, WorkTableFoot } from './lib/react/work-table.js';
import { Table, TableGrid } from './lib/react/table.js';

export function Example() {
  return (
    <CellsToEdit>
      <WorkTable>
        <Table>
          <TableGrid>
            <caption>Prices of the bakery</caption>
            <thead>
              <tr>
                <th scope="col" data-column="bread">
                  <button type="button">Bread</button>
                </th>
                <th scope="col" data-column="shelf">Shelf</th>
                <th scope="col" data-column="price" data-number="">Price</th>
                <th scope="col" data-column="sold" data-number="">Sold</th>
              </tr>
            </thead>
            <tbody>
              <tr data-row="rye">
                <th scope="row">Rye</th>
                <td data-value="window">Window</td>
                <td data-number="" data-value="5.40">5.40</td>
                <td data-number="">41</td>
              </tr>
              <tr data-row="spelt">
                <th scope="row">Spelt</th>
                <td data-value="window">Window</td>
                <td data-number="" data-value="6.20">6.20</td>
                <td data-number="">18</td>
              </tr>
              <tr data-row="oat">
                <th scope="row">Oat</th>
                <td data-value="back">Back</td>
                <td data-number="" data-value="4.90">4.90</td>
                <td data-number="">23</td>
              </tr>
              <tr data-row="plait">
                <th scope="row">Plait</th>
                <td data-value="counter">Counter</td>
                <td data-number="" data-value="3.10">3.10</td>
                <td data-number="">60</td>
              </tr>
            </tbody>
          </TableGrid>
        </Table>
        <WorkTableFoot />
      </WorkTable>
      <CellsToEditOutcome>
        <CellsToEditSaid role="status">
          <CellsToEditStart hidden>Saving</CellsToEditStart>
          <CellsToEditDone hidden>Saved</CellsToEditDone>
          <CellsToEditFailed hidden>Not saved. What you typed is still in its cell</CellsToEditFailed>
        </CellsToEditSaid>
      </CellsToEditOutcome>
      <CellsToEditError role="alert" />
      <CellsToEditFields hidden>
        <div data-field="shelf">
          <select autoComplete="off">
            <option value="window">Window</option>
            <option value="counter">Counter</option>
            <option value="back">Back</option>
          </select>
        </div>
        <div data-field="price">
          <input type="text" inputMode="decimal" required pattern="[0-9]+[.][0-9][0-9]" autoComplete="off" data-wrong="Write the price as 5.40" />
        </div>
      </CellsToEditFields>
    </CellsToEdit>
  );
}
