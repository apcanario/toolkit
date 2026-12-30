// Made by ui/react.mjs from parts/signature.html. Do not edit.
import { useState } from 'react';
import { Signature, SignatureClear, SignatureFoot, SignatureHint, SignatureInput, SignatureLabel, SignatureLine, SignatureName, SignaturePaper, SignatureTold, SignatureWay, SignatureWays, SignatureWords } from './lib/react/signature.js';

export function Example() {
  const [value, setValue] = useState('');
  return (
    <Signature>
      <SignatureLabel>Your signature</SignatureLabel>
      <SignatureWays>
        <label>
          <SignatureWay form="" name="signature-way" value="draw" defaultChecked />
          <span>Draw</span>
        </label>
        <label>
          <SignatureWay form="" name="signature-way" value="type" />
          <span>Type</span>
        </label>
      </SignatureWays>
      <SignaturePaper
        viewBox="0 0 600 300"
        role="img"
        aria-label="No signature yet"
        data-empty="No signature yet"
        data-drawn="A signature is drawn"
        data-typed={"Signature: {words}"}
      >
        <SignatureLine d="" />
        <SignatureWords x="300" y="196" textAnchor="middle" />
      </SignaturePaper>
      <SignatureFoot>
        <SignatureHint>Write on the line, with a finger, a pen or the mouse. Or type your name.</SignatureHint>
        <SignatureName>
          <span>Your name</span>
          <SignatureInput maxLength={60} spellCheck="false" value={value} onInput={e => setValue(e.currentTarget.value)} />
        </SignatureName>
        <SignatureClear aria-disabled="true">Clear</SignatureClear>
      </SignatureFoot>
      <SignatureTold role="status" />
    </Signature>
  );
}
