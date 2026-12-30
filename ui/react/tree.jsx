// Made by ui/react.mjs from parts/tree.html. Do not edit.
import { useState } from 'react';
import { Tree, TreeGroup, TreeLine, TreeName, TreeNode, TreeTurn, TreeWaits } from './lib/react/tree.js';

export function Example() {
  const [value, setValue] = useState('mill');
  return (
    <Tree aria-label="Papers" onPartchange={e => setValue(e.detail.value)}>
      <TreeNode>
        <TreeLine data-value="contracts" aria-expanded="true" aria-selected={value === 'contracts'}>
          <TreeTurn />
          <TreeName>Contracts</TreeName>
        </TreeLine>
        <TreeGroup>
          <TreeNode>
            <TreeLine data-value="mill" aria-selected={value === 'mill'}>
              <TreeTurn />
              <TreeName>Mill Bakery</TreeName>
            </TreeLine>
          </TreeNode>
          <TreeNode>
            <TreeLine data-value="harbour" aria-selected={value === 'harbour'}>
              <TreeTurn />
              <TreeName>Harbour café</TreeName>
            </TreeLine>
          </TreeNode>
        </TreeGroup>
      </TreeNode>
      <TreeNode>
        <TreeLine data-value="invoices" aria-expanded="false" aria-selected={value === 'invoices'}>
          <TreeTurn />
          <TreeName>Invoices</TreeName>
          {" "}
          <TreeWaits hidden>On its way</TreeWaits>
        </TreeLine>
        <TreeGroup>
          <TreeNode>
            <TreeLine data-value="december" aria-selected={value === 'december'}>
              <TreeTurn />
              <TreeName>December</TreeName>
            </TreeLine>
          </TreeNode>
        </TreeGroup>
      </TreeNode>
      <TreeNode>
        <TreeLine data-value="notes" aria-selected={value === 'notes'}>
          <TreeTurn />
          <TreeName>Notes</TreeName>
        </TreeLine>
      </TreeNode>
    </Tree>
  );
}
