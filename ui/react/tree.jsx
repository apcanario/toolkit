// Made by ui/react.mjs from parts/tree.html. Do not edit.
import { Tree, TreeGroup, TreeLine, TreeName, TreeNode, TreeTurn, TreeWaits } from './lib/react/tree.js';

export function Example() {
  return (
    <Tree aria-label="Papers">
      <TreeNode>
        <TreeLine data-value="contracts" aria-expanded="true">
          <TreeTurn />
          <TreeName>Contracts</TreeName>
        </TreeLine>
        <TreeGroup>
          <TreeNode>
            <TreeLine data-value="mill" aria-selected="true">
              <TreeTurn />
              <TreeName>Mill Bakery</TreeName>
            </TreeLine>
          </TreeNode>
          <TreeNode>
            <TreeLine data-value="harbour">
              <TreeTurn />
              <TreeName>Harbour café</TreeName>
            </TreeLine>
          </TreeNode>
        </TreeGroup>
      </TreeNode>
      <TreeNode>
        <TreeLine data-value="invoices" aria-expanded="false">
          <TreeTurn />
          <TreeName>Invoices</TreeName>
          {" "}
          <TreeWaits hidden>On its way</TreeWaits>
        </TreeLine>
        <TreeGroup>
          <TreeNode>
            <TreeLine data-value="december">
              <TreeTurn />
              <TreeName>December</TreeName>
            </TreeLine>
          </TreeNode>
        </TreeGroup>
      </TreeNode>
      <TreeNode>
        <TreeLine data-value="notes">
          <TreeTurn />
          <TreeName>Notes</TreeName>
        </TreeLine>
      </TreeNode>
    </Tree>
  );
}
