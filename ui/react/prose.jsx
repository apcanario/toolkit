// Made by ui/react.mjs from parts/prose.html. Do not edit.
import { Prose } from './lib/react/prose.js';

export function Example() {
  return (
    <Prose>
      <h2>How we take an order</h2>
      <p>
        {"Write to us "}
        <a href="#form">with the form</a>
        {" until "}
        <code>18:00</code>
        . What comes later is baked a day later.
      </p>
      <h3>What we need</h3>
      <ul>
        <li>Your name</li>
        <li>The day</li>
      </ul>
      <blockquote>
        <p>Bread that is ordered is baked.</p>
      </blockquote>
      <hr />
      <p>
        <small>Prices are on the list in the shop.</small>
      </p>
    </Prose>
  );
}
