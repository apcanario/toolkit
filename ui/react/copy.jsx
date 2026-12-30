// Made by ui/react.mjs from parts/copy.html. Do not edit.
import { Copy, CopyButton, CopySaid, CopyText } from './lib/react/copy.js';

export function Example() {
  return (
    <Copy>
      <CopyText>Write the first page of a course on rivers.</CopyText>
      <CopyButton>Copy prompt</CopyButton>
      <CopySaid role="status" />
    </Copy>
  );
}
