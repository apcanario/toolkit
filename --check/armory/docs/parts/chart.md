[Lists and data](../components.md#lists-and-data)

# Chart

(In progress)

Numbers of a table as lines, bars or points: a person sees their shape, and reads each one.

It works, but not each theme draws it yet.

## The component

### Orders of a bakery

**Good.** Two lines that one tells apart with no colour, a gap in the month when the market was closed, a sentence that says what one sees, and the numbers below.

chart.orders.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/chart.css">
<style>body { margin: 16px; font: 16px/1.4 system-ui, sans-serif; } h3 { font-size: 21px; } [data-el="stage"] { margin-top: 20px; } [data-el="key"] { gap: 4px 24px; } [data-el="one"] { gap: 8px; } [data-el="unit"] { margin-block: 20px 6px; } [data-el="tick"], [data-el="day"], [data-el="name"] { font-size: 14px; line-height: 1.2; } svg [data-el] { fill: none; stroke: #ccc; } svg [data-el="base"], svg [data-el="notch"], svg [data-el="cross"] > path:not([data-el]) { stroke: #161616; } svg [data-broken] { stroke-width: 2px; stroke-dasharray: 2 6; } svg [data-line] { stroke: #161616; stroke-width: 1.5px; } svg [data-main] { stroke: #c4321f; } svg [data-el="line"][data-main] { stroke-width: 3px; } svg [data-el="line"][data-line="2"] { stroke-dasharray: 7 4; } svg [data-el="point"] { fill: #fff; } svg [data-el="point"][data-main] { fill: #c4321f; } [data-el="hand"] { background: none; } summary { padding: 12px 0; cursor: pointer; } th, td { padding: 8px 0; border-bottom: 1px solid #ccc; font-weight: 400; text-align: end; } th:first-child { text-align: start; } :focus-visible { outline: 2px solid; outline-offset: 5px; }</style>

<main>
<figure data-part="chart" data-el="chart" data-kind="lines" aria-labelledby="orders-name">
<figcaption data-el="head"><h3 data-el="heading" id="orders-name">Orders each month, 2026</h3><p data-el="text">From May on the shop has more orders than the market. In August the market was closed.</p></figcaption>
<div data-el="stage" hidden><p data-el="at"></p><ul data-el="key" role="list" data-none="no number"></ul><p data-el="unit">Orders<span data-el="from" data-text=". The scale starts at {n}, not at 0" hidden></span></p>
<div data-el="plot"><input data-el="hand" type="range" aria-label="Month"></div></div>
<p data-el="none" hidden>No orders yet. The first one brings the chart.</p>
<p data-el="said"><span data-el="start" hidden>The new numbers are on their way</span><span data-el="failed" hidden>The new numbers did not come. These are the ones from before.</span></p>
<details data-el="numbers" open><summary data-el="summary">The numbers as a table</summary><div data-el="scroll" role="group" aria-label="The numbers"><table data-el="table" aria-labelledby="orders-name">
<thead><tr><th scope="col">Month</th><th scope="col" data-kind="main">Shop</th><th scope="col">Market</th></tr></thead>
<tbody>
<tr><th scope="row" abbr="Jan">January</th><td>180</td><td>310</td></tr>
<tr><th scope="row" abbr="Feb">February</th><td>204</td><td>296</td></tr>
<tr><th scope="row" abbr="Mar">March</th><td>251</td><td>322</td></tr>
<tr><th scope="row" abbr="Apr">April</th><td>298</td><td>340</td></tr>
<tr><th scope="row">May</th><td>362</td><td>331</td></tr>
<tr><th scope="row" abbr="Jun">June</th><td>391</td><td>318</td></tr>
<tr><th scope="row" abbr="Jul">July</th><td>377</td><td>287</td></tr>
<tr><th scope="row" abbr="Aug">August</th><td>402</td><td>closed</td></tr>
<tr><th scope="row" abbr="Sep">September</th><td>433</td><td>270</td></tr>
<tr><th scope="row" abbr="Oct">October</th><td>468</td><td>302</td></tr>
<tr><th scope="row" abbr="Nov">November</th><td>455</td><td>315</td></tr>
<tr><th scope="row" abbr="Dec">December</th><td>512</td><td>344</td></tr>
</tbody></table></div></details>
</figure>
</main>

<script type="module">
import './lib/chart.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Chart from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py chart --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`chart.js`](../try/lib/chart.js)
- [`said.js`](../try/lib/said.js)
- [`scale.js`](../try/lib/scale.js)
- [`lib.css`](../try/lib/lib.css)
- [`chart.css`](../try/lib/chart.css)

Then put an example into an empty page beside `lib/`, and serve the folder: `python3 -m http.server`. A browser loads no module from a file that is opened by itself. “Copy a whole page”, over the live component, has this page round the example already.

index.html:

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>A page</title>
</head>
<body>
<!-- the example -->
</body>
</html>
```

## Why use it

### Use it when

- A person asks how some numbers went over a time, and where one passed another (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Charts: line, bar, points": a person sees the shape and the exceptions)
- The page says something about numbers, and a person wants to see if it is so (Seen in [short-list.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/short-list.md), the line "Charts": lines, bars)
- Things with no order are compared, as five shops: take bars, and let them lie when the names are long (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-18/README.md), AR-18.44: bars for things, lines for a time)
- A person asks if two numbers go together, as the degrees of a day and the drinks sold on it, or looks for the one that stands apart: take points (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-18/README.md), AR-18.45: points for two numbers of one thing)

### Not when

- One number says it, and how it stands now is the point
  
  **Then: [Large number](../parts/large-number.md)**. A number is read faster than an axis.
- A person looks for one number, or compares two of them exactly
  
  **Then: [Table](../parts/table.md)**. On a line one sees about how much, and in a table how much.
- Parts of a whole that change by a little, as shares of 24 and 26 in a hundred
  
  **Then: [Table](../parts/table.md)**. In a pile only the one on the ground begins at 0, so a person cannot compare the others by eye.
- The lines follow what happens now, many times a second
  
  **Then: [Bloom](../parts/bloom.md)**. A chart reads its table again each time.
- Two things have different units, as orders and degrees
  
  **Then: Nothing here**. Two scales in one chart can be made to say anything: take two charts, one under the other.

**Other components send you here when**

- How it went over a year is the point (Rather than [Large number](large-number.md): one trend has two points in time, and a line shows all of them)
- Numbers went up and down over the time (Rather than [Plan](plan.md): a bar here says from when to when, and not how much)
- How the numbers went over a time is the point (Rather than [Table](table.md): a line shows it at once, and the chart has this table below it)
- The lines are numbers of the past that a person reads (Rather than [Bloom](bloom.md): a chart has axes with words, and the numbers in a table)

## How to use it

### Forms

- **lines**: How some numbers went over a time: each column is a line.
- **bars**: How much of each: bars that stand, that lie when the names are long, or that stand on each other as parts of a whole.
- **points**: Two numbers of each thing: if one goes with the other, and which thing stands apart.

### Your app gives

- The numbers in a native table, as plain numbers or with their value beside the words
- An empty cell where there is no number, or a word that says why, and never a 0
- The unit, in words
- One or two sentences that say what one sees
- The time of each row, when the rows of a line are not equally far apart; for bars a row for each month, also for one with no number
- For points a column that says where each row stands, with `data-kind="along"` on its head, and a name for each row
- The words of the scale, of a gap, of no numbers, and of a try that failed

Each example runs as you copy it: alone in an empty page, with `lib/` beside it and no theme.

### What a bakery sold

**Good.** Things with long names, so the bars lie and each name is whole; the largest first; one that nobody bought has 0, and a line on the ground.

chart.sold.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/chart.css">
<style>body { margin: 16px; font: 16px/1.4 system-ui, sans-serif; } h3 { font-size: 21px; } [data-el="stage"] { margin-top: 20px; } [data-el="key"] { gap: 4px 24px; } [data-el="one"] { gap: 8px; } [data-el="unit"] { margin-block: 20px 6px; } [data-el="tick"], [data-el="day"], [data-el="name"] { font-size: 14px; line-height: 1.2; } svg [data-el] { fill: none; stroke: #ccc; } svg [data-el="base"], svg [data-el="notch"], svg [data-el="cross"] > path:not([data-el]) { stroke: #161616; } svg [data-broken] { stroke-width: 2px; stroke-dasharray: 2 6; } svg [data-line] { stroke: #161616; stroke-width: 1.5px; } svg [data-main] { stroke: #c4321f; } svg [data-el="line"][data-main] { stroke-width: 3px; } svg [data-el="line"][data-line="2"] { stroke-dasharray: 7 4; } svg [data-el="point"] { fill: #fff; } svg [data-el="point"][data-main] { fill: #c4321f; } svg [data-el="bar"][data-main] { fill: #c4321f; } svg [data-el="zero"] { stroke-width: 3px; } [data-el="hand"] { background: none; } summary { padding: 12px 0; cursor: pointer; } th, td { padding: 8px 0; border-bottom: 1px solid #ccc; font-weight: 400; text-align: end; } th:first-child { text-align: start; } :focus-visible { outline: 2px solid; outline-offset: 5px; }</style>

<main>
<figure data-part="chart" data-el="chart" data-kind="bars" data-lying aria-labelledby="sold-name">
<figcaption data-el="head"><h3 data-el="heading" id="sold-name">Sold in June</h3><p data-el="text">Sourdough and rye go best. Nobody asked for a birthday cake.</p></figcaption>
<div data-el="stage" hidden><p data-el="at"></p><ul data-el="key" role="list" data-none="no number"></ul><p data-el="unit">Pieces<span data-el="from" data-text=". The scale starts at {n}, not at 0" hidden></span></p>
<div data-el="plot"><input data-el="hand" type="range" aria-label="Bread or cake"></div></div>
<p data-el="none" hidden>Nothing sold yet</p>
<p data-el="said"><span data-el="start" hidden>The new numbers are on their way</span><span data-el="failed" hidden>The new numbers did not come. These are the ones from before.</span></p>
<details data-el="numbers" open><summary data-el="summary">The numbers as a table</summary><div data-el="scroll" role="group" aria-label="The numbers"><table data-el="table" aria-labelledby="sold-name">
<thead><tr><th scope="col">Bread or cake</th><th scope="col">Sold</th></tr></thead>
<tbody>
<tr><th scope="row">Sourdough with three kinds of seeds</th><td>412</td></tr>
<tr><th scope="row">Rye</th><td>388</td></tr>
<tr><th scope="row">White bread</th><td>341</td></tr>
<tr><th scope="row">Rolls with poppy seeds, a bag of six</th><td>296</td></tr>
<tr><th scope="row">Cinnamon buns</th><td>154</td></tr>
<tr><th scope="row">Apple cake, whole</th><td>38</td></tr>
<tr><th scope="row">Cake for a birthday, by order</th><td>0</td></tr>
</tbody></table></div></details>
</figure>
</main>

<script type="module">
import './lib/chart.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Drinks of a bakery and the weather

**Good.** Each day has two numbers and a name: one sees that they go together, and the one day that stands apart is named in the sentence and found by key. A day with no degrees is counted, and stands in the table.

chart.drinks.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/chart.css">
<style>body { margin: 16px; font: 16px/1.4 system-ui, sans-serif; } h3 { font-size: 21px; } [data-el="stage"] { margin-top: 20px; } [data-el="key"] { gap: 4px 24px; } [data-el="one"], [data-el="place"] { gap: 8px; } [data-el="unit"] { margin-block: 20px 6px; } [data-el="tick"], [data-el="day"], [data-el="along"] { font-size: 14px; line-height: 1.2; } svg [data-el] { fill: none; stroke: #ccc; } svg [data-el="base"], svg [data-el="notch"], svg [data-el="cross"] > path:not([data-el]) { stroke: #161616; } svg [data-broken] { stroke-width: 2px; stroke-dasharray: 2 6; } svg [data-line] { stroke: #161616; stroke-width: 1.5px; } svg [data-main] { stroke: #c4321f; } svg [data-el="point"] { fill: none; } svg [data-el="point"][data-main] { fill: #c4321f; } [data-el="hand"] { background: none; } summary { padding: 12px 0; cursor: pointer; } th, td { padding: 8px 0; border-bottom: 1px solid #ccc; font-weight: 400; text-align: end; } th:first-child { text-align: start; } :focus-visible { outline: 2px solid; outline-offset: 5px; }</style>

<main>
<figure data-part="chart" data-el="chart" data-kind="points" aria-labelledby="drinks-name">
<figcaption data-el="head"><h3 data-el="heading" id="drinks-name">Drinks and the weather</h3><p data-el="text">The warmer the day, the more cold drinks and the fewer hot ones. On 12 June the fridge was broken.</p></figcaption>
<div data-el="stage" hidden><p data-el="at"></p><ul data-el="key" role="list" data-none="no number"></ul><p data-el="unit">Drinks sold<span data-el="from" data-text=". The scale starts at {n}, not at 0" hidden></span><span data-el="lost" data-text=". Not drawn, for nobody wrote down the degrees: {n}" hidden></span></p>
<div data-el="plot"><input data-el="hand" type="range" aria-label="Day"></div></div>
<p data-el="none" hidden>Nothing sold yet</p>
<p data-el="said"><span data-el="start" hidden>The new numbers are on their way</span><span data-el="failed" hidden>The new numbers did not come. These are the ones from before.</span></p>
<details data-el="numbers" open><summary data-el="summary">The numbers as a table</summary><div data-el="scroll" role="group" aria-label="The numbers"><table data-el="table" aria-labelledby="drinks-name">
<thead><tr><th scope="col">Day</th><th scope="col" data-kind="along">Degrees at noon</th><th scope="col" data-kind="main">Cold</th><th scope="col">Hot</th></tr></thead>
<tbody>
<tr><th scope="row">Monday 1 June</th><td>19</td><td>34</td><td>71</td></tr>
<tr><th scope="row">Tuesday 2 June</th><td>21</td><td>41</td><td>66</td></tr>
<tr><th scope="row">Wednesday 3 June</th><td>24</td><td>58</td><td>49</td></tr>
<tr><th scope="row">Thursday 4 June</th><td>22</td><td>47</td><td>58</td></tr>
<tr><th scope="row">Friday 5 June</th><td>18</td><td>28</td><td>78</td></tr>
<tr><th scope="row">Monday 8 June</th><td>26</td><td>74</td><td>41</td></tr>
<tr><th scope="row">Tuesday 9 June</th><td>28</td><td>83</td><td>37</td></tr>
<tr><th scope="row">Wednesday 10 June</th><td>31</td><td>104</td><td>22</td></tr>
<tr><th scope="row">Thursday 11 June</th><td>33</td><td>118</td><td>19</td></tr>
<tr><th scope="row">Friday 12 June</th><td>30</td><td>41</td><td>20</td></tr>
<tr><th scope="row">Monday 15 June</th><td>16</td><td>19</td><td>92</td></tr>
<tr><th scope="row">Tuesday 16 June</th><td></td><td>61</td><td>47</td></tr>
</tbody></table></div></details>
</figure>
</main>

<script type="module">
import './lib/chart.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

**The markup alone, with no script**

chart.html:

```html
<figure data-part="chart" data-el="chart" data-kind="lines" aria-labelledby="orders-name">
<figcaption data-el="head"><h3 data-el="heading" id="orders-name">Orders each month, 2026</h3><p data-el="text">From May on the shop has more orders than the market. In August the market was closed.</p></figcaption>
<div data-el="stage" hidden><p data-el="at"></p><ul data-el="key" role="list" data-none="no number"></ul><p data-el="unit">Orders<span data-el="from" data-text=". The scale starts at {n}, not at 0" hidden></span></p>
<div data-el="plot"><input data-el="hand" type="range" aria-label="Month"></div></div>
<p data-el="none" hidden>No orders yet. The first one brings the chart.</p>
<p data-el="said"><span data-el="start" hidden>The new numbers are on their way</span><span data-el="failed" hidden>The new numbers did not come. These are the ones from before.</span></p>
<details data-el="numbers" open><summary data-el="summary">The numbers as a table</summary><div data-el="scroll" role="group" aria-label="The numbers"><table data-el="table" aria-labelledby="orders-name">
<thead><tr><th scope="col">Month</th><th scope="col" data-kind="main">Shop</th><th scope="col">Market</th></tr></thead>
<tbody>
<tr><th scope="row" abbr="Jan">January</th><td>180</td><td>310</td></tr>
<tr><th scope="row" abbr="Feb">February</th><td>204</td><td>296</td></tr>
<tr><th scope="row" abbr="Mar">March</th><td>251</td><td>322</td></tr>
<tr><th scope="row" abbr="Apr">April</th><td>298</td><td>340</td></tr>
<tr><th scope="row">May</th><td>362</td><td>331</td></tr>
<tr><th scope="row" abbr="Jun">June</th><td>391</td><td>318</td></tr>
<tr><th scope="row" abbr="Jul">July</th><td>377</td><td>287</td></tr>
<tr><th scope="row" abbr="Aug">August</th><td>402</td><td>closed</td></tr>
<tr><th scope="row" abbr="Sep">September</th><td>433</td><td>270</td></tr>
<tr><th scope="row" abbr="Oct">October</th><td>468</td><td>302</td></tr>
<tr><th scope="row" abbr="Nov">November</th><td>455</td><td>315</td></tr>
<tr><th scope="row" abbr="Dec">December</th><td>512</td><td>344</td></tr>
</tbody></table></div></details>
</figure>
```

## Get the most out of it

### Words

- The name says what is counted and when: "Orders each month, 2026"
- The sentence says what one sees: "From May on the shop has more orders than the market", and not "The chart shows orders"
- The unit is written out: "Euros for a kilogram", and not "Price"
- The name of a line is short, one or two words
- The names of things that bars compare are whole: let the bars lie, and nothing is cut
- The sentence under points says what one sees and not why: "The warmer the day, the more cold drinks". Points show that two numbers go together, and not that one makes the other

### Limits

- No app has it yet, and the pages here show it in four themes; `take.py` brings it in all but rstr
- Of rows at one place one sees by the size of the point that there are more, up to four. By key one reads each of them, by mouse the first
- A year as a number is written as 2,020 along the foot: write years as time in the head of the row
- A row that has a place and no other number is not seen, and the scale along the foot reaches it: by key one hears that there is no number
- It draws no line through the points and counts no measure of how well two numbers go together
- Only the scale at the side says in words that it does not start at 0. The one along the foot begins near the first point, as its words show
- With three bars for each row there is room for some 12 rows on a phone and 30 on a wide page. For more take lines, or let the bars lie
- Standing bars show as many names of rows as have room, as each second month. Things with no order need all of their names: let the bars lie
- A piece of a pile that is under 4 px high shows no filling, so only the words over the plot say which one it is
- A number that is far under one pixel looks as 0: the words over the plot have it
- A pile of more than four columns shows four of them, with a broken line over it: add up the small ones in one column
- A pile does not write its sum. When the sum is the point, give it a column of its own
- Four lines at most, and four bars for a row. A fifth column stands in the table and is not drawn; the main one always is
- It was made for up to some hundred rows, for it reads the whole table each time
- Numbers that differ only after the twelfth digit stand on one line
- A line cannot be hidden by a press: with four at most each can be seen
- There is no line for a goal and no good or bad range
- A name that is long on a phone stands over the plot alone, and not at the end of its line
- No person has tested it with a screen reader, and no hand on a real phone

### A gap that is a zero

**Not so.** Nobody counted in March, and the table says 0: the line falls to the ground and comes back, and a person sees a bad month that never was. Leave the cell empty.

chart.bad-zero.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/chart.css">
<style>body { margin: 16px; font: 16px/1.4 system-ui, sans-serif; } h3 { font-size: 21px; } [data-el="stage"] { margin-top: 20px; } [data-el="key"] { gap: 4px 24px; } [data-el="one"] { gap: 8px; } [data-el="unit"] { margin-block: 20px 6px; } [data-el="tick"], [data-el="day"], [data-el="name"] { font-size: 14px; line-height: 1.2; } svg [data-el] { fill: none; stroke: #ccc; } svg [data-el="base"], svg [data-el="notch"], svg [data-el="cross"] > path:not([data-el]) { stroke: #161616; } svg [data-broken] { stroke-width: 2px; stroke-dasharray: 2 6; } svg [data-line] { stroke: #161616; stroke-width: 1.5px; } svg [data-main] { stroke: #c4321f; } svg [data-el="line"][data-main] { stroke-width: 3px; } svg [data-el="line"][data-line="2"] { stroke-dasharray: 7 4; } svg [data-el="point"] { fill: #fff; } svg [data-el="point"][data-main] { fill: #c4321f; } [data-el="hand"] { background: none; } summary { padding: 12px 0; cursor: pointer; } th, td { padding: 8px 0; border-bottom: 1px solid #ccc; font-weight: 400; text-align: end; } th:first-child { text-align: start; } :focus-visible { outline: 2px solid; outline-offset: 5px; }</style>

<main>
<figure data-part="chart" data-el="chart" data-kind="lines" aria-labelledby="visitors-name">
<figcaption data-el="head"><h3 data-el="heading" id="visitors-name">Visitors each month</h3><p data-el="text">The door was not counted in March.</p></figcaption>
<div data-el="stage" hidden><p data-el="at"></p><ul data-el="key" role="list" data-none="not counted"></ul><p data-el="unit">Visitors<span data-el="from" data-text=". The scale starts at {n}, not at 0" hidden></span></p>
<div data-el="plot"><input data-el="hand" type="range" aria-label="Month"></div></div>
<p data-el="none" hidden>No visitors yet</p>
<p data-el="said"><span data-el="start" hidden>The new numbers are on their way</span><span data-el="failed" hidden>The new numbers did not come. These are the ones from before.</span></p>
<details data-el="numbers" open><summary data-el="summary">The numbers as a table</summary><div data-el="scroll" role="group" aria-label="The numbers"><table data-el="table" aria-labelledby="visitors-name">
<thead><tr><th scope="col">Month</th><th scope="col">Visitors</th></tr></thead>
<tbody>
<tr><th scope="row" abbr="Jan">January</th><td>41</td></tr>
<tr><th scope="row" abbr="Feb">February</th><td>44</td></tr>
<tr><th scope="row" abbr="Mar">March</th><td>0</td></tr>
<tr><th scope="row" abbr="Apr">April</th><td>43</td></tr>
<tr><th scope="row">May</th><td>47</td></tr>
</tbody></table></div></details>
</figure>
</main>

<script type="module">
import './lib/chart.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Plan](../parts/plan.md), [Large number](../parts/large-number.md), [Table](../parts/table.md), [Bloom](../parts/bloom.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | native: one stop at the plot, one at the words over the table |
| `ArrowRight, ArrowUp` | native: one row on. From right to left ArrowRight goes one row back |
| `ArrowLeft, ArrowDown` | native: one row back |
| `ArrowDown, ArrowUp, PageDown, PageUp, when the bars lie` | down is the next row and up the one before, as one sees them |
| `Home, End` | native: to the first and to the last row |
| `PageUp, PageDown` | native: some rows on or back |
| `Escape` | back to the last row. There it is left for what is round the chart, as a dialog |
| `Enter, Space` | native, on the words over the table: it opens and closes |

- The sentence and the table say all of it with no picture
- The plot is one stop of the keyboard, a slider with the name of what a row is: with each step a screen reader hears the row and the number of each line
- A line has a stroke, a point and a name of its own, a bar a filling, and a point a form, so nobody needs the colours
- What a mouse finds, the keyboard and a finger find too, and it stands over the plot, so it covers nothing
- With forced colours the lines have the colours of the system

## What it is made of

### Elements

- **chart**: a figure with `data-kind="lines"`, "bars" or "points", named by `aria-labelledby` or `aria-label`; it is the component
- **head**: a figcaption round the name and what it says
- **heading**: a native heading, the name: what is counted, and of when
- **text**: optional: one or two sentences that say what one sees in it. For many people this is the chart
- **stage**: with `hidden` in the markup: round all that needs the script
- **at**: empty: the library writes the row that is read now
- **key**: an empty ul with `role="list"`: the library writes a line for each column, with its stroke, its bar or its point, its name and its number at that row. For points, first where the row stands along the foot
- **unit**: what the scale counts, in words: "Orders", "Euros for a kilogram"
- **from**: in unit, with `hidden`: the library shows it when the scale does not start at 0
- **lost**: optional, in unit, with `hidden`: the library shows it when some rows have no number for their place along the foot, so they stand in the table alone. Write it wherever a row can lack its place: without it the console says that it is missing
- **plot**: the place of the picture. The library draws in it
- **hand**: in plot: a native input `type="range"` with `aria-label`, the word for what a row is: "Month". It lies over the plot and nobody sees it, but for its focus
- **none**: with `hidden`: what stands here when there is no number at all
- **said**: optional: what a screen reader hears, with the three lines below
- **start**: in said, with `hidden`: new numbers are on their way
- **done**: optional, in said, with `hidden`: they are there
- **failed**: in said, with `hidden`: they did not come, and which ones stand here
- **numbers**: a native details with `open`, round the table. The library closes it when the picture is there
- **summary**: its native summary
- **scroll**: round the table, with `role="group"` and a name: a long table scrolls in it
- **table**: a native table, and the only place of the numbers. A row is a place along the chart, its th `scope="row"` is its name; a column is a line or a kind of bar, its th `scope="col"` is its name

#### Takes

- **`data-kind` on the component**: lines: each column is a line. bars: each cell is a bar, and the bars of one row stand beside each other. points: each cell is a point, and no line joins them: for two numbers of one thing, as the degrees of a day and what was sold on it
- **`data-pile`**: on the component, for bars: the bars of one row stand on each other, the main one on the ground. What is under 0 goes the other way. For parts of one whole alone: the height is their sum
- **`data-lying`**: on the component, for bars: they lie, a row under the other. A long name has room beside its bars, or over them, and is never cut. Each row has the same height, so `--chart-high` is not read
- **`data-kind="main"` on a head**: the line or the bars that the page is about: the line is thick, in the loud colour, on top; the bars are full. With none it is the first
- **`data-kind="along"` on a head**: for points, and for lines too: the numbers of this column say where each row stands along the foot, and its name stands under the scale. The column is not drawn itself. A row with no number there is not drawn, and lost says how many. Bars need no place: they come in this order, and when a row has no number there, in that of the table, with all rows drawn. With no such column a point stands at the time or the number in the th of its row, or as far from the next as each other one
- **a cell**: a plain number, as 1204.5. Any other writing stands in native data with its value: `<data value="1204.5">`1.204,50 €`</data>`, or `data-value` on the cell as in the component table. The text is what a person reads
- **an empty cell, or one with a word**: there is no number: the line has a gap, and no bar stands there. The word says why: "closed". 0 is a number, and as a bar a thick line on the ground, as a point one at the foot. For points that word or that empty cell is no point
- **abbr on the th of a row**: its short name, for the words under the plot: "Jan"
- **native time with datetime in the th of a row**: when all rows have it, each stands where its time is, also when a week is missing. With native data and a value: where its number is. With neither all are equally far apart. Bars come in this order and are always equally far apart: a week that is missing needs a row with an empty cell
- **`data-from`**: on the component: the number where the scale starts, 0 in most cases. A smaller number in the table wins. Bars do not read it: they begin at 0
- **`data-text`**: on from: the words, with {n}. On lost too: there {n} is how many rows are not drawn, so write it for one and for many: "Not drawn, with no degrees: {n}"
- **`data-none`**: on key: the words for a cell that is empty, "no number"
- **`data-open`**: on numbers: the table stays open
- **`data-is`**: on the component, from the app: work while new numbers are on their way, done, failed
- **`--chart-high`**: how high the plot is. With none 220 px, and 300 from 560 px of its own width on

#### Layout

`chart.css`: the name and what it says, the row that is read with a number for each line, the unit, the plot, the table. The words of the scale stand at the side where a line of text begins, on their line. Under the plot stand as many names of rows as have room. From 560 px on the name of each line stands at its end too. Bars have no names at their ends. When they lie, the names of the rows stand at the side where a line of text begins, or over the bars when they are longer than four tenths of the width, and the scale stands under the plot. Points that have a place by number have a scale along the foot too, with thin lines going up from it, and under it its name, at the end. From right to left all of it is turned round

#### Order

- **at, unit, summary**: as one reads: under each other

#### The rule

the table is the only place of the numbers, and the picture is drawn from it. So the two never say different things. A gap in the numbers is a gap in the line, and no bar of 0. A bar begins at 0, always. Points are never joined, and a row that has no place is counted in words. A scale that does not start at 0 says so in words and with its foot

### States

- **rest**: as it is
- **hover**: a mouse over the plot: a line stands at the nearest row
- **focus**: `hand:focus-visible`, `summary:focus-visible`, `scroll:focus-visible`
- **pressed**: `summary:active`
- **open**: `numbers[open]`
- **a row is read**: `[data-shown]` on the line in the plot, or on the box round the bars of one row
- **scale not from 0**: the foot of the plot is a broken line, and from is shown
- **more rows at one place**: a larger point: its area is that of two, three, or four and more. The arrows go to each of them
- **rows with no place**: for points: lost is shown
- **a gap**: the line ends and begins again; no bar stands there; a pile that lacks a number, or a fifth column, has a broken line over it
- **on its way**: `data-is="work"`: the old numbers stay
- **failed**: `data-is="failed"`
- **no numbers**: `stage[hidden]`, none is shown
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: { at, item, by } on the component, before the hand goes to another row by a press or by key: the number of the row from 1 in the order of the picture, its tr, and what moved it: key, mouse or finger. `preventDefault()` keeps it. A mouse that only goes over the plot sends nothing

#### Calls

- **show(el, row)**: brings the hand to a row, as a tr or by its name, and sends nothing: for two charts that go together
- **`sync(el)`**: of `core.js`: after `dir` of the page, `data-from`, `data-kind`, `data-pile`, `data-lying`, or only a value beside the words of a cell (native data, `data-value`, datetime) changed. Another width, theme, face or size of the letters it sees by itself

```js
import { show } from './lib/chart.js';
import { sync } from './lib/core.js';
```

### Rules

#### The library never

- draws a number that is not in the table
- joins a line over a gap
- draws a line through points, or says that one thing makes the other
- moves a point aside so that another one is seen
- makes a line round between two points
- puts two scales in one chart
- begins a bar at another number than 0
- writes a sum or a mean: a pile shows its sum by its height alone
- draws more than four lines, or four bars or points for a row

#### The library writes

- hidden on stage, from, lost, none, numbers and the lines of said
- the text of at, key, from and lost
- the drawing in plot, with `aria-hidden`
- min, max, step, value, `aria-valuetext` and, when the bars lie, `aria-orientation` on hand, the focus on it after a press, and its place
- `role="status"` on said
- open on numbers, one time, at the beginning
- `tabindex="0"` on scroll when not all of the table is in view

#### When your app draws the state (data-controlled)

with `data-controlled` on the component the library sends `partchange` and moves nothing; the app calls show(el, row), which draws too

#### A theme draws

- each line with 3:1 against the ground
- lines that one tells apart with no colour: by their stroke, their point and their thickness
- bars that one tells apart with no colour: the loud one full, the others with an edge and a filling of their own
- points that one tells apart with no colour: by their form, the loud ones full and the others open, so one sees what lies under them
- one loud line, or one loud kind of bar or point
- a weak grid and a full foot
- a line at the row that is read
- a focus mark with 3:1 against the ground
- a hit area of 44 by 44 px or more, 24 or more when dense
- text at 4.5:1

### Status

- **State**: (In progress)
- **Since**: [`1ba7adeb`](https://github.com/apcanario/toolkit/commit/1ba7adeb), 2026-12-29
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)

**Where it comes from**

The line "Charts: line, bar, points" of docs/plans/ar-17/README.md, and the WAI-ARIA pattern slider for the way by key. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
