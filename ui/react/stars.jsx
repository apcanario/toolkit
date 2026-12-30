// Made by ui/react.mjs from parts/stars.html. Do not edit.
import { useState } from 'react';
import { Stars, StarsBox, StarsClear, StarsItem, StarsLabel, StarsLine, StarsRow, StarsSays, StarsScore, StarsVotes, StarsWords } from './lib/react/stars.js';

export function Example() {
  const [value, setValue] = useState('4');
  return (
    <>
      <Stars onPartchange={e => setValue(e.detail.value)}>
        <StarsLabel>How was the rye bread?</StarsLabel>
        <StarsRow>
          <StarsItem>
            <StarsBox name="rye" value="1" checked={value === '1'} onChange={() => setValue('1')} />
            <StarsWords>1 star: poor</StarsWords>
          </StarsItem>
          <StarsItem>
            <StarsBox name="rye" value="2" checked={value === '2'} onChange={() => setValue('2')} />
            <StarsWords>2 stars: weak</StarsWords>
          </StarsItem>
          <StarsItem>
            <StarsBox name="rye" value="3" checked={value === '3'} onChange={() => setValue('3')} />
            <StarsWords>3 stars: fair</StarsWords>
          </StarsItem>
          <StarsItem>
            <StarsBox name="rye" value="4" checked={value === '4'} onChange={() => setValue('4')} />
            <StarsWords>4 stars: good</StarsWords>
          </StarsItem>
          <StarsItem>
            <StarsBox name="rye" value="5" checked={value === '5'} onChange={() => setValue('5')} />
            <StarsWords>5 stars: very good</StarsWords>
          </StarsItem>
        </StarsRow>
        <StarsLine>
          <StarsSays data-none="No stars yet">4 stars: good</StarsSays>
          <StarsClear data-kind="quiet">Take back</StarsClear>
        </StarsLine>
      </Stars>
      <Stars as="div" data-kind="shown" data-at="4.3">
        <StarsScore>4.3 of 5</StarsScore>
        <StarsVotes href="#opinions">128 opinions</StarsVotes>
      </Stars>
      <Stars as="div" data-kind="shown" data-small data-at="4.3">
        <StarsScore>
          4.3
          <StarsWords>{" of 5 stars"}</StarsWords>
        </StarsScore>
      </Stars>
    </>
  );
}
