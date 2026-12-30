// Made by ui/react.mjs from parts/table-in-levels.html. Do not edit.
import { TableInLevels, TableInLevelsBox, TableInLevelsFault, TableInLevelsGrid, TableInLevelsName, TableInLevelsRow, TableInLevelsSaid, TableInLevelsWaits } from './lib/react/table-in-levels.js';

export function Example() {
  return (
    <TableInLevels>
      <TableInLevelsBox>
        <TableInLevelsGrid>
          <caption>Costs of this year</caption>
          <thead>
            <tr>
              <th scope="col">For what</th>
              <th scope="col" data-number="">Planned</th>
              <th scope="col" data-number="">Spent</th>
              <th scope="col" data-number="">Left</th>
            </tr>
          </thead>
          <tbody>
            <TableInLevelsRow data-value="kitchen" aria-level="1" aria-expanded="true">
              <TableInLevelsName scope="row">Kitchen</TableInLevelsName>
              <td data-number="">9,400</td>
              <td data-number="">7,150</td>
              <td data-number="">2,250</td>
            </TableInLevelsRow>
            <TableInLevelsRow data-value="flour" aria-level="2" aria-expanded="true">
              <TableInLevelsName scope="row">Flour</TableInLevelsName>
              <td data-number="">6,200</td>
              <td data-number="">4,900</td>
              <td data-number="">1,300</td>
            </TableInLevelsRow>
            <TableInLevelsRow data-value="rye" aria-level="3">
              <TableInLevelsName scope="row">Rye</TableInLevelsName>
              <td data-number="">3,800</td>
              <td data-number="">3,100</td>
              <td data-number="">700</td>
            </TableInLevelsRow>
            <TableInLevelsRow data-value="spelt" aria-level="3">
              <TableInLevelsName scope="row">Spelt</TableInLevelsName>
              <td data-number="">2,400</td>
              <td data-number="">1,800</td>
              <td data-number="">600</td>
            </TableInLevelsRow>
            <TableInLevelsRow data-value="butter" aria-level="2">
              <TableInLevelsName scope="row">Butter</TableInLevelsName>
              <td data-number="">3,200</td>
              <td data-number="">2,250</td>
              <td data-number="">950</td>
            </TableInLevelsRow>
            <TableInLevelsRow data-value="vans" aria-level="1" aria-expanded="false">
              <TableInLevelsName scope="row">
                {"Vans "}
                <TableInLevelsWaits hidden>On its way</TableInLevelsWaits>
                <TableInLevelsFault hidden>It did not come</TableInLevelsFault>
              </TableInLevelsName>
              <td data-number="">4,000</td>
              <td data-number="">4,380</td>
              <td data-number="">−380</td>
            </TableInLevelsRow>
            <TableInLevelsRow data-value="fuel" aria-level="2">
              <TableInLevelsName scope="row">Fuel</TableInLevelsName>
              <td data-number="">2,600</td>
              <td data-number="">2,900</td>
              <td data-number="">−300</td>
            </TableInLevelsRow>
            <TableInLevelsRow data-value="repairs" aria-level="2">
              <TableInLevelsName scope="row">Repairs</TableInLevelsName>
              <td data-number="">1,400</td>
              <td data-number="">1,480</td>
              <td data-number="">−80</td>
            </TableInLevelsRow>
            <TableInLevelsRow data-value="rent" aria-level="1">
              <TableInLevelsName scope="row">Rent</TableInLevelsName>
              <td data-number="">12,000</td>
              <td data-number="">9,000</td>
              <td data-number="">3,000</td>
            </TableInLevelsRow>
          </tbody>
        </TableInLevelsGrid>
      </TableInLevelsBox>
      <TableInLevelsSaid role="status" data-done="The rows are there" />
    </TableInLevels>
  );
}
