// Made by ui/react.mjs from parts/code-block.html. Do not edit.
import { Copy, CopyButton, CopySaid } from './lib/react/copy.js';
import { CodeBlock, CodeBlockBox, CodeBlockName, CodeBlockNumbers, CodeBlockText } from './lib/react/code-block.js';

export function Example() {
  return (
    <Copy>
      <CodeBlock data-language="js" data-numbers>
        <CodeBlockName>hi.js</CodeBlockName>
        <CodeBlockBox dir="ltr" tabIndex={0} role="group" aria-label="Code, hi.js">
          <CodeBlockNumbers aria-hidden="true" />
          <CodeBlockText>{"// greet by name function hi(n) { return `Hi, ${n}`; } hi('Pedro'); // 1 "}</CodeBlockText>
        </CodeBlockBox>
      </CodeBlock>
      <CopyButton>Copy code</CopyButton>
      <CopySaid role="status" />
    </Copy>
  );
}
