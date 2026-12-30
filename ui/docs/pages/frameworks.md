# Use in a framework

The files are the same in each framework. [Install](install.md) says how to get them.

## Vite and TypeScript

Take the files into the source, here and in each later command: `--into src/lib`. Your `index.html` gets the markup, and no style sheet and no script of the library: only `<script type="module" src="/src/main.ts"></script>`. Then `src/main.ts`:

```ts
import './lib/look/look.css';
import './lib/tabs.js';
import { mount } from './lib/core.js';

mount(document);

const tabs = document.querySelector('[data-part="tabs"]')!;
tabs.addEventListener('partchange', e => console.log(e.detail.value));
```

`tsconfig.json` needs `"types": ["vite/client"]` for the style sheet, and no `allowJs`. Each component has its types beside it, as `lib/tabs.d.ts`, made from its contract. They work with `"strict": true`, and a wrong name of a component, an event or a value is an error:

- **The element** comes from a selector that ends with the component: `[data-part="tabs"]`, also after other words, as in `main [data-part="tabs"]`. A list of selectors, and one with brackets before the component or round it, as `:has()`, give a plain element. Only the components whose file you import are known, and those in a folder that `include` of your `tsconfig.json` names.
- **`detail` has some forms** in many components. A name that one form does not have is `undefined` there: `if (e.detail.open === undefined)` leaves the others.
- **One listener for all**, as on `document`, does not know which component speaks. Say it: `(e as PartChange<'tabs'>).detail`. With React the element of a `ref` is a plain one: say it there too.
- **The names to import** are types of `lib/core.js`: `import type { PartChange, PartElement } from './lib/core.js';`.
- **An event of your own** on a component must be known: add it to `HTMLElementEventMap`.
- **A text in your HTML or JSX** is not read: a wrong word in `data-part="..."` there is no error of TypeScript.

## React

Each component is there for React 18 and 19, with its types. Take it with `--react`:

```sh
python3 take.py tabs dialog --react --look minimal --into src/lib
```

`src/lib/react/` has a file for each one. `main.jsx` brings the theme, and no `mount`: the first component that is drawn starts the library.

```jsx
// main.jsx
import { createRoot } from 'react-dom/client';
import './lib/look/look.css';
import { Plan } from './plan.jsx';

createRoot(document.querySelector('#root')).render(<Plan />);
```

```jsx
// plan.jsx
import { useState } from 'react';
import { Tabs, TabsPanel, TabsTab } from './lib/react/tabs.js';

const VIEWS = [['day', 'Day', 'Stretch, write, run.'], ['week', 'Week', 'Three days are free.'], ['year', 'Year', 'Two trips.']];

export function Plan() {
  const [at, setAt] = useState('day');
  return (
    <>
      <Tabs aria-label="Plan" onPartchange={e => setAt(e.detail.value)}>
        {VIEWS.map(([id, name]) => <TabsTab key={id} value={id} aria-controls={`view-${id}`} aria-selected={at === id}>{name}</TabsTab>)}
      </Tabs>
      {VIEWS.map(([id, name, words]) => <TabsPanel key={id} id={`view-${id}`} hidden={at !== id}>{words}</TabsPanel>)}
    </>
  );
}
```

- **One component for each element.** `TabsTab` is the element `tab` of the contract of `tabs`, and it takes each attribute that this element has in HTML. `as="a"` makes it another element. The page of each component has an example.
- **The markup is that of the page of the component,** the same in each theme but `rstr`. A `data-` attribute can be `true` or `false`: there, or not there.
- **`onPartchange` tells you what a person does,** before the component changes. Write the new value into your state. When you write another value, or keep the old one, yours counts. `e.preventDefault()` leaves the component as it is. So a listener that only logs keeps the value that you wrote: write the state, or leave the attribute out. A state that you set later, after a timer or a request, shows the old value until then. With no `onPartchange` the component keeps its value by itself. A `shown` that you keep does not hold a dialog open: there `e.preventDefault()` does.
- **A value from outside** is the attribute: `aria-selected`, `data-at`, `value`. After your state changes the component follows.
- **Data** goes in through a prop with the name of the function in the contract: `<Glossary fill={{ terms }} />` is `fill(element, { terms })`. The same data written again in another drawing is no new data.
- **`radar`, `bloom` and `strip`** take a function: `feed={part => ({ w: part.clientWidth, h: part.clientHeight, ... })}`. They draw again when your component does, and at a new size.
- **`scenes`** needs the engine `stage`: `python3 take.py stage --engines --into src/engines`.
- **A `touch-pad` with `data-release="home"`** goes back to the attribute `value`, and React writes that one with your state. Give its ranges a `defaultValue` in place of a `value`.
- **`shown`** opens and closes a `dialog`, `sheet`, `side-panel`, `commands` or `tour`. A `popover` and a `menu` have their button in the markup, as in HTML.
- **When the library adds an element to your list,** as `edit-list`, `old-notes` and `several-notes` do, and your state draws it too, it would be there two times. Call `e.preventDefault()` and draw it yourself, or leave the list to the library.
- **On a server** the markup is drawn whole, and the library starts in the browser. Do not call `mount` before React has taken over the page. The file of a component begins with `'use client'`. A `Suspense` boundary that React takes over later than the first component has the marks of the library in it by then: React warns in development, and draws a `chart` or a `text-editor` in it again. Keep those two out of a late boundary.
- **A box that ticks many** (`data-all` of `checkbox`) tells it with `onPartchange` alone: set all your boxes from `e.detail.on` there, for no `onChange` comes from them.
- **A box that you put into the page later,** as a note on a map, starts when it is there. In a shadow root put the box in first, and let React draw in it then.
- **In a `<template>`** your components are copied by the library: an `onClick` in it is not heard. Listen on the component round it.

## React and Preact

This way has no file of `lib/react/`: your app writes the markup and draws each state. It is for Preact, and for a React app that wants to draw all by itself.

JSX needs a project that knows it: `npm create vite@latest my-app -- --template preact`, or `react`. Take the files into its source, `--into src/lib`. Its `index.html` has a `<div id="app">` (React: `root`) and the line that starts `src/main.jsx`.

Write `data-controlled` on the component. Then the library writes nothing in it: it moves the focus and sends `partchange`, and your app draws the rest.

Start the library one time, in the file that starts your app, and not in a file with a component: a hot reload would run it again, and a second `mount` stops with an error.

```jsx
// main.jsx
import { render } from 'preact';
import './lib/look/look.css';
import './lib/tabs.js';
import { mount } from './lib/core.js';
import { Plan } from './plan.jsx';

mount(document);
render(<Plan />, document.querySelector('#app'));
```

The markup is the one of `lib/look/markup/tabs.html`, the same in each theme but `rstr`. So another theme is another `look.css`, and this file stays as it is:

```jsx
// plan.jsx
import { useEffect, useRef, useState } from 'preact/hooks';

const VIEWS = [['day', 'Day', 'Stretch, write, run.'], ['week', 'Week', 'Three days are free.'], ['year', 'Year', 'Two trips.']];

export function Plan() {
  const [at, setAt] = useState('day'), tabs = useRef(null);
  useEffect(() => {
    const el = tabs.current, hear = e => setAt(e.detail.value);
    el.addEventListener('partchange', hear);
    return () => el.removeEventListener('partchange', hear);
  }, []);
  return (
    <>
      <div ref={tabs} data-part="tabs" data-el="tabs" data-controlled="" role="tablist" aria-label="Plan">
        {VIEWS.map(([id, name]) => (
          <button key={id} type="button" data-el="tab" role="tab" id={`tab-${id}`} value={id}
            aria-controls={`view-${id}`} aria-selected={at === id} tabIndex={at === id ? 0 : -1}>{name}</button>
        ))}
      </div>
      {VIEWS.map(([id, name, words]) => (
        <div key={id} data-el="panel" role="tabpanel" id={`view-${id}`} aria-labelledby={`tab-${id}`} hidden={at !== id}>
          <h3 data-el="title">{name}</h3>
          <p data-el="text">{words}</p>
        </div>
      ))}
    </>
  );
}
```

- **React** is the same, with `react` in the place of `preact/hooks`, and `createRoot` of `react-dom/client`.
- **Another component.** In its contract `controlled` names what your app must write, and `sets` has the roles, for example `radiogroup` and `radio` for a `choice`.
- **From the markup to JSX.** `class` is `className`, `for` is `htmlFor`, `tabindex` is `tabIndex`, and a `style` is an object: `style={{ '--a': '40deg' }}`. In a drawing Preact takes `stroke-width` as it stands, and React wants `strokeWidth`.
- **One way to hear a tap, never two.** Listen for `partchange` and give the same button no `onClick`: a tap sends both, and the second one takes back what the first one did.
- **`disclosure`** is a native `details`, and with `data-controlled` a tap opens nothing until your listener of `partchange` sets `open`. When you do not need to refuse a tap, take the bare `details` with `open` and `onToggle`, or a button with `aria-expanded`, and no `data-part`.
- **To refuse a change**, do not set the state. After an arrow key the focus is then on the item that was refused, and the next arrow goes on from there.
- **A listener that reads other state** needs it in the list at the end of `useEffect`, or it reads the first one for ever.
- **`slider`, `field` and `sheet`** need no `data-controlled`: they are native. Give the range `value` and `onInput`. Leave the `dialog` to the library, open it with `data-opens`, and listen for `close`.

## Vue

There are no components for Vue, and none are needed: a template is HTML, and `@partchange` hears the event. Take the files into the source, `--into src/lib`, and start the library one time:

```js
// main.js
import { createApp } from 'vue';
import './lib/look/look.css';
import './lib/tabs.js';
import { mount } from './lib/core.js';
import Plan from './Plan.vue';

createApp(Plan).mount('#app');
mount(document);
```

```html
<!-- Plan.vue -->
<script setup>
import { ref } from 'vue';

const views = [['day', 'Day', 'Stretch, write, run.'], ['week', 'Week', 'Three days are free.'], ['year', 'Year', 'Two trips.']];
const at = ref('day');
</script>

<template>
  <div data-part="tabs" data-el="tabs" aria-label="Plan" @partchange="at = $event.detail.value">
    <button v-for="[id, name] in views" :key="id" type="button" data-el="tab" :value="id" :aria-controls="`view-${id}`" :aria-selected="at === id">{{ name }}</button>
  </div>
  <div v-for="[id, name, words] in views" :key="id" data-el="panel" :id="`view-${id}`" :hidden="at !== id">{{ words }}</div>
</template>
```

## Svelte

The same in Svelte 5, with `onpartchange`. `main.js` imports `./lib/look/look.css` and `./lib/tabs.js`, and calls `mount(document)` of `./lib/core.js` one time. The `mount` of Svelte is another one: give one of them another name.

```html
<!-- Plan.svelte -->
<script>
  const views = [['day', 'Day', 'Stretch, write, run.'], ['week', 'Week', 'Three days are free.'], ['year', 'Year', 'Two trips.']];
  let at = $state('day');
</script>

<div data-part="tabs" data-el="tabs" aria-label="Plan" onpartchange={e => at = e.detail.value}>
  {#each views as [id, name] (id)}
    <button type="button" data-el="tab" value={id} aria-controls={`view-${id}`} aria-selected={at === id}>{name}</button>
  {/each}
</div>
{#each views as [id, name, words] (id)}
  <div data-el="panel" id={`view-${id}`} hidden={at !== id}>{words}</div>
{/each}
```

## Vue and Svelte alike

- **A value from outside** is the attribute, and the component follows your state.
- **A field:** `v-model` and `bind:value` work on the native input of a component. A value that your code writes is not seen by the library: call `sync(element)` of `core.js` after it.
- **`e.preventDefault()`** refuses a change.
- **Data** for an instrument goes in when the element is there: `onMounted(() => fill(part.value, data))` in Vue, `$effect(() => fill(part, data))` in Svelte.
- **On a server:** import the script and call `mount` in the browser alone.
