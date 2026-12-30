// Made by ui/react.mjs from instruments/sphere.html. Do not edit.
import { useState } from 'react';
import { Sphere, SphereBall, SphereGrip, SphereGroups, SphereList, SphereMark, SphereNames, SphereNote, SphereStage, SphereTitle } from './lib/react/sphere.js';

const DATA = { groups: [{ id: 'leaf', name: 'Leaves' }, { id: 'root', name: 'Roots' }], points: [{ id: 'basil', name: 'Basil', group: 'leaf', named: true }, { id: 'sage', name: 'Sage', group: 'leaf', named: true }, { id: 'leek', name: 'Leek', group: 'root', named: true }], links: [['basil', 'sage'], ['sage', 'leek']] };

export function Example() {
  const [id, setId] = useState(null);
  return (
    <Sphere aria-label="Garden" fill={DATA} select={id} onPartchange={e => { if (e.detail.id !== undefined) setId(e.detail.id); }}>
      <SphereTitle>Garden</SphereTitle>
      <SphereNote>Tap a plant</SphereNote>
      <SphereStage>
        <SphereBall aria-hidden="true" />
        <SphereGrip />
        <SphereNames aria-hidden="true" />
        <SphereMark />
        <SphereList />
      </SphereStage>
      <SphereGroups />
    </Sphere>
  );
}
