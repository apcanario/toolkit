// Made by ui/react.mjs from parts/slider.html. Do not edit.
import { Slider, SliderInput, SliderLabel, SliderOutput } from './lib/react/slider.js';

export function Example() {
  return (
    <Slider data-text={"{value} %"}>
      <SliderLabel htmlFor="level">Background</SliderLabel>
      <SliderOutput htmlFor="level">70 %</SliderOutput>
      <SliderInput id="level" min="0" max="100" defaultValue="70" />
    </Slider>
  );
}
