// Made by ui/react.mjs from parts/month.html. Do not edit.
import { useState } from 'react';
import { Month, MonthAfter, MonthBefore, MonthDay, MonthDays, MonthInput, MonthTitle, MonthTop, MonthWeekday } from './lib/react/month.js';

export function Example() {
  const [value, setValue] = useState('2026-12-16');
  return (
    <Month aria-label="Day of the visit" data-off="7 2026-12-24 2026-12-25">
      <MonthInput
        name="visit"
        min="2026-01-01"
        max="2027-12-31"
        aria-label="Day of the visit"
        hidden
        value={value} onInput={e => setValue(e.currentTarget.value)}
      />
      <MonthTop>
        <MonthBefore aria-label="Month before" />
        <MonthTitle aria-live="polite">December 2026</MonthTitle>
        <MonthAfter aria-label="Next month" />
      </MonthTop>
      <MonthDays
        aria-label="Days"
        data-months="January, February, March, April, May, June, July, August, September, October, November, December"
        data-title={"{month} {year}"}
        data-name={"{weekday}, {day} {month} {year}"}
        data-picked={"{date}, picked"}
        data-today={"{date}, today"}
      >
        <thead>
          <tr>
            <MonthWeekday scope="col" data-day="1" abbr="Monday">Mo</MonthWeekday>
            <MonthWeekday scope="col" data-day="2" abbr="Tuesday">Tu</MonthWeekday>
            <MonthWeekday scope="col" data-day="3" abbr="Wednesday">We</MonthWeekday>
            <MonthWeekday scope="col" data-day="4" abbr="Thursday">Th</MonthWeekday>
            <MonthWeekday scope="col" data-day="5" abbr="Friday">Fr</MonthWeekday>
            <MonthWeekday scope="col" data-day="6" abbr="Saturday">Sa</MonthWeekday>
            <MonthWeekday scope="col" data-day="7" abbr="Sunday">Su</MonthWeekday>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <MonthDay hidden />
            </td>
            <td>
              <MonthDay>1</MonthDay>
            </td>
            <td>
              <MonthDay>2</MonthDay>
            </td>
            <td>
              <MonthDay>3</MonthDay>
            </td>
            <td>
              <MonthDay>4</MonthDay>
            </td>
            <td>
              <MonthDay>5</MonthDay>
            </td>
            <td>
              <MonthDay>6</MonthDay>
            </td>
          </tr>
          <tr>
            <td>
              <MonthDay>7</MonthDay>
            </td>
            <td>
              <MonthDay>8</MonthDay>
            </td>
            <td>
              <MonthDay>9</MonthDay>
            </td>
            <td>
              <MonthDay>10</MonthDay>
            </td>
            <td>
              <MonthDay>11</MonthDay>
            </td>
            <td>
              <MonthDay>12</MonthDay>
            </td>
            <td>
              <MonthDay>13</MonthDay>
            </td>
          </tr>
          <tr>
            <td>
              <MonthDay>14</MonthDay>
            </td>
            <td>
              <MonthDay>15</MonthDay>
            </td>
            <td>
              <MonthDay>16</MonthDay>
            </td>
            <td>
              <MonthDay>17</MonthDay>
            </td>
            <td>
              <MonthDay>18</MonthDay>
            </td>
            <td>
              <MonthDay>19</MonthDay>
            </td>
            <td>
              <MonthDay>20</MonthDay>
            </td>
          </tr>
          <tr>
            <td>
              <MonthDay>21</MonthDay>
            </td>
            <td>
              <MonthDay>22</MonthDay>
            </td>
            <td>
              <MonthDay>23</MonthDay>
            </td>
            <td>
              <MonthDay>24</MonthDay>
            </td>
            <td>
              <MonthDay>25</MonthDay>
            </td>
            <td>
              <MonthDay>26</MonthDay>
            </td>
            <td>
              <MonthDay>27</MonthDay>
            </td>
          </tr>
          <tr>
            <td>
              <MonthDay>28</MonthDay>
            </td>
            <td>
              <MonthDay>29</MonthDay>
            </td>
            <td>
              <MonthDay>30</MonthDay>
            </td>
            <td>
              <MonthDay>31</MonthDay>
            </td>
            <td>
              <MonthDay hidden />
            </td>
            <td>
              <MonthDay hidden />
            </td>
            <td>
              <MonthDay hidden />
            </td>
          </tr>
          <tr>
            <td>
              <MonthDay hidden />
            </td>
            <td>
              <MonthDay hidden />
            </td>
            <td>
              <MonthDay hidden />
            </td>
            <td>
              <MonthDay hidden />
            </td>
            <td>
              <MonthDay hidden />
            </td>
            <td>
              <MonthDay hidden />
            </td>
            <td>
              <MonthDay hidden />
            </td>
          </tr>
        </tbody>
      </MonthDays>
    </Month>
  );
}
