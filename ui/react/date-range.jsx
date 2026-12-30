// Made by ui/react.mjs from parts/date-range.html. Do not edit.
import { useState } from 'react';
import { DateRange, DateRangeAfter, DateRangeBefore, DateRangeBox, DateRangeDay, DateRangeDays, DateRangeFrom, DateRangeMonth, DateRangeName, DateRangeOpener, DateRangePickFrom, DateRangePickTo, DateRangeSaid, DateRangeTo, DateRangeWeekday } from './lib/react/date-range.js';
import { FieldError, FieldInput, FieldLabel } from './lib/react/field.js';

export function Example() {
  const [value, setValue] = useState('2026-12-07');
  return (
    <DateRange>
      <DateRangeName>Report</DateRangeName>
      <DateRangeFrom>
        <FieldLabel htmlFor="report-from">From</FieldLabel>
        <FieldInput
          id="report-from"
          name="from"
          type="date"
          min="2026-01-01"
          max="2027-12-31"
          value={value} onInput={e => setValue(e.currentTarget.value)}
        />
        <FieldError hidden>Write a day in 2026 or 2027</FieldError>
      </DateRangeFrom>
      <DateRangeTo>
        <FieldLabel htmlFor="report-to">To</FieldLabel>
        <FieldInput id="report-to" name="to" type="date" min="2026-01-01" max="2027-12-31" defaultValue="2026-12-18" />
        <FieldError hidden>Write the first day or a later one</FieldError>
      </DateRangeTo>
      <DateRangeOpener aria-label="Show the calendar" />
      <DateRangeBox aria-label="Days of the report" data-from="end">
        <div data-el="top">
          <DateRangeBefore aria-label="Month before" />
          <DateRangeMonth aria-live="polite">December 2026</DateRangeMonth>
          <DateRangeAfter aria-label="Next month" />
        </div>
        <DateRangeDays
          aria-label="Days"
          data-months="January, February, March, April, May, June, July, August, September, October, November, December"
          data-title={"{month} {year}"}
          data-name={"{weekday}, {day} {month} {year}"}
          data-from={"{date}, first day"}
          data-to={"{date}, last day"}
          data-both={"{date}, first and last day"}
          data-today={"{date}, today"}
        >
          <thead>
            <tr>
              <DateRangeWeekday scope="col" data-day="1" abbr="Monday">Mo</DateRangeWeekday>
              <DateRangeWeekday scope="col" data-day="2" abbr="Tuesday">Tu</DateRangeWeekday>
              <DateRangeWeekday scope="col" data-day="3" abbr="Wednesday">We</DateRangeWeekday>
              <DateRangeWeekday scope="col" data-day="4" abbr="Thursday">Th</DateRangeWeekday>
              <DateRangeWeekday scope="col" data-day="5" abbr="Friday">Fr</DateRangeWeekday>
              <DateRangeWeekday scope="col" data-day="6" abbr="Saturday">Sa</DateRangeWeekday>
              <DateRangeWeekday scope="col" data-day="7" abbr="Sunday">Su</DateRangeWeekday>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
            </tr>
            <tr>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
            </tr>
            <tr>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
            </tr>
            <tr>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
            </tr>
            <tr>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
            </tr>
            <tr>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
              <td>
                <DateRangeDay />
              </td>
            </tr>
          </tbody>
        </DateRangeDays>
        <DateRangeSaid role="status">
          <DateRangePickFrom>Pick the first day</DateRangePickFrom>
          <DateRangePickTo hidden>Pick the last day</DateRangePickTo>
        </DateRangeSaid>
      </DateRangeBox>
    </DateRange>
  );
}
