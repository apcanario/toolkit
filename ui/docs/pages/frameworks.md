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
tabs.addEventListener('partchange', e => {
  const { value } = (e as CustomEvent<{ value: string }>).detail;
  console.log(value);
});
```

`tsconfig.json` needs `"allowJs": true`, and `"types": ["vite/client"]` for the style sheet. The library has no types of its own: a function takes nearly anything, and the type of `detail` you write yourself, from the table [What a component tells you](first-component.md#what-a-component-tells-you).

## React and Preact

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

This is the drawing of the theme `minimal`. For another one take the elements, their order and their classes from its `lib/look/markup/tabs.html`:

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
    <div data-cell="tabs">
      <div className="page sections">
        <div ref={tabs} data-part="tabs" data-controlled="" role="tablist" aria-label="Plan" className="tabs">
          {VIEWS.map(([id, name]) => (
            <button key={id} type="button" data-el="tab" role="tab" id={`tab-${id}`} value={id} className="tab"
              aria-controls={`view-${id}`} aria-selected={at === id} tabIndex={at === id ? 0 : -1}>{name}</button>
          ))}
          <i className="over" />
        </div>
        {VIEWS.map(([id, name, words]) => (
          <div key={id} data-el="panel" role="tabpanel" id={`view-${id}`} aria-labelledby={`tab-${id}`} hidden={at !== id} className="view">
            <h3 data-el="title" className="title">{name}</h3>
            <p data-el="text">{words}</p>
          </div>
        ))}
      </div>
    </div>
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
