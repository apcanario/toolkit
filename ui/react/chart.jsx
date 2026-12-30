// Made by ui/react.mjs from parts/chart.html. Do not edit.
import { Chart, ChartAt, ChartFailed, ChartFrom, ChartHand, ChartHead, ChartHeading, ChartKey, ChartNone, ChartNumbers, ChartPlot, ChartSaid, ChartScroll, ChartStage, ChartStart, ChartSummary, ChartTable, ChartText, ChartUnit } from './lib/react/chart.js';

export function Example() {
  return (
    <Chart data-kind="lines" aria-labelledby="orders-name">
      <ChartHead>
        <ChartHeading id="orders-name">Orders each month, 2026</ChartHeading>
        <ChartText>From May on the shop has more orders than the market. In August the market was closed.</ChartText>
      </ChartHead>
      <ChartStage hidden>
        <ChartAt />
        <ChartKey role="list" data-none="no number" />
        <ChartUnit>
          Orders
          <ChartFrom data-text={". The scale starts at {n}, not at 0"} hidden />
        </ChartUnit>
        <ChartPlot>
          <ChartHand aria-label="Month" />
        </ChartPlot>
      </ChartStage>
      <ChartNone hidden>No orders yet. The first one brings the chart.</ChartNone>
      <ChartSaid>
        <ChartStart hidden>The new numbers are on their way</ChartStart>
        <ChartFailed hidden>The new numbers did not come. These are the ones from before.</ChartFailed>
      </ChartSaid>
      <ChartNumbers open>
        <ChartSummary>The numbers as a table</ChartSummary>
        <ChartScroll role="group" aria-label="The numbers">
          <ChartTable aria-labelledby="orders-name">
            <thead>
              <tr>
                <th scope="col">Month</th>
                <th scope="col" data-kind="main">Shop</th>
                <th scope="col">Market</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row" abbr="Jan">January</th>
                <td>180</td>
                <td>310</td>
              </tr>
              <tr>
                <th scope="row" abbr="Feb">February</th>
                <td>204</td>
                <td>296</td>
              </tr>
              <tr>
                <th scope="row" abbr="Mar">March</th>
                <td>251</td>
                <td>322</td>
              </tr>
              <tr>
                <th scope="row" abbr="Apr">April</th>
                <td>298</td>
                <td>340</td>
              </tr>
              <tr>
                <th scope="row">May</th>
                <td>362</td>
                <td>331</td>
              </tr>
              <tr>
                <th scope="row" abbr="Jun">June</th>
                <td>391</td>
                <td>318</td>
              </tr>
              <tr>
                <th scope="row" abbr="Jul">July</th>
                <td>377</td>
                <td>287</td>
              </tr>
              <tr>
                <th scope="row" abbr="Aug">August</th>
                <td>402</td>
                <td>closed</td>
              </tr>
              <tr>
                <th scope="row" abbr="Sep">September</th>
                <td>433</td>
                <td>270</td>
              </tr>
              <tr>
                <th scope="row" abbr="Oct">October</th>
                <td>468</td>
                <td>302</td>
              </tr>
              <tr>
                <th scope="row" abbr="Nov">November</th>
                <td>455</td>
                <td>315</td>
              </tr>
              <tr>
                <th scope="row" abbr="Dec">December</th>
                <td>512</td>
                <td>344</td>
              </tr>
            </tbody>
          </ChartTable>
        </ChartScroll>
      </ChartNumbers>
    </Chart>
  );
}
