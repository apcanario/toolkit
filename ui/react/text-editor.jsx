// Made by ui/react.mjs from parts/text-editor.html. Do not edit.
import { useState } from 'react';
import { Field, FieldError, FieldHint, FieldLabel } from './lib/react/field.js';
import { TextEditor, TextEditorAddress, TextEditorArea, TextEditorBox, TextEditorInput, TextEditorLost, TextEditorMore, TextEditorPut, TextEditorRefused, TextEditorRemove, TextEditorTool } from './lib/react/text-editor.js';
import { Toolbar, ToolbarLine } from './lib/react/toolbar.js';
import { Menu, MenuItem, MenuLine } from './lib/react/menu.js';

export function Example() {
  const [html, setHtml] = useState('<h3>Morning shift</h3><p>The new oven is <strong>two degrees too hot</strong>. Bake ten minutes less.</p><ul><li>Rye bread: sold out at ten</li><li>Oat rolls: <a href="https://mill.example/oats">order more flour</a></li></ul>');
  return (
    <Field>
      <FieldLabel htmlFor="report">Report of the day</FieldLabel>
      <TextEditor onPartchange={e => { if (e.detail.html !== undefined) setHtml(e.detail.html); }}>
        <TextEditorInput id="report" name="report" required value={html} />
        <Toolbar aria-label="Form of the text">
          <TextEditorTool value="bold" aria-pressed="false">Bold</TextEditorTool>
          <TextEditorTool value="italic" aria-pressed="false">Italic</TextEditorTool>
          <ToolbarLine />
          <TextEditorTool value="heading" aria-pressed="false">Heading</TextEditorTool>
          <TextEditorTool value="bullets" aria-pressed="false">List</TextEditorTool>
          <TextEditorTool value="numbers" aria-pressed="false">Numbers</TextEditorTool>
          <TextEditorTool value="link" aria-pressed="false">Link</TextEditorTool>
          <ToolbarLine />
          <TextEditorTool value="undo" aria-disabled="true">Undo</TextEditorTool>
          <TextEditorTool value="redo" aria-disabled="true">Redo</TextEditorTool>
          <TextEditorMore popoverTarget="report-more" data-away>More</TextEditorMore>
          <Menu data-el="menu" id="report-more">
            <MenuItem value="italic" aria-checked="false">Italic</MenuItem>
            <MenuLine />
            <MenuItem value="heading" aria-checked="false">Heading</MenuItem>
            <MenuItem value="bullets" aria-checked="false">List</MenuItem>
            <MenuItem value="numbers" aria-checked="false">Numbers</MenuItem>
            <MenuItem value="link" aria-checked="false">Link</MenuItem>
            <MenuLine />
            <MenuItem value="undo" aria-disabled="true">Undo</MenuItem>
            <MenuItem value="redo" aria-disabled="true">Redo</MenuItem>
          </Menu>
        </Toolbar>
        <TextEditorArea />
        <TextEditorLost hidden>Pictures were left out. Only the words came in.</TextEditorLost>
        <TextEditorBox id="report-link" aria-label="Link">
          <label data-el="asks" htmlFor="report-address">Address of the link</label>
          <TextEditorAddress id="report-address" inputMode="url" autoCapitalize="off" spellCheck="false" />
          <TextEditorRefused hidden>Write a web address or an email address</TextEditorRefused>
          <div data-el="answers">
            <TextEditorPut data-kind="main">Set link</TextEditorPut>
            <TextEditorRemove hidden>Remove link</TextEditorRemove>
          </div>
        </TextEditorBox>
      </TextEditor>
      <FieldHint>For the next shift</FieldHint>
      <FieldError hidden>Write what the next shift must know</FieldError>
    </Field>
  );
}
