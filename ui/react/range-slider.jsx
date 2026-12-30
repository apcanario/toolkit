// Made by ui/react.mjs from parts/range-slider.html. Do not edit.
import { useState } from 'react';
import { RangeSlider, RangeSliderHigh, RangeSliderHighLabel, RangeSliderHighSays, RangeSliderLow, RangeSliderLowLabel, RangeSliderLowSays, RangeSliderName, RangeSliderTrack, RangeSliderWords } from './lib/react/range-slider.js';

export function Example() {
  const [value, setValue] = useState('10');
  return (
    <RangeSlider>
      <RangeSliderName id="price">Price</RangeSliderName>
      <RangeSliderWords>
        <RangeSliderLowLabel htmlFor="price-low">from</RangeSliderLowLabel>
        {" "}
        <RangeSliderLowSays htmlFor="price-low" data-text={"{value} €"}>10 €</RangeSliderLowSays>
        {" "}
        <RangeSliderHighLabel htmlFor="price-high">to</RangeSliderHighLabel>
        {" "}
        <RangeSliderHighSays htmlFor="price-high" data-text={"{value} €"}>50 €</RangeSliderHighSays>
      </RangeSliderWords>
      <RangeSliderTrack>
        <RangeSliderLow id="price-low" name="price-low" min="0" max="100" value={value} onInput={e => setValue(e.currentTarget.value)} />
        <RangeSliderHigh id="price-high" name="price-high" min="0" max="100" defaultValue="50" />
      </RangeSliderTrack>
    </RangeSlider>
  );
}
