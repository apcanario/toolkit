// Made by ui/react.mjs from instruments/sphere-swap.html. Do not edit.
import { useState } from 'react';
import { SphereSwap, SphereSwapSaid, SphereSwapSwap, SphereSwapTo } from './lib/react/sphere-swap.js';
import { Sphere, SphereBall, SphereGrip, SphereGroups, SphereList, SphereMark, SphereNames, SphereNote, SphereStage, SphereTitle } from './lib/react/sphere.js';

const DATA = { groups: [{ id: 'leaf', name: 'Leaves' }, { id: 'root', name: 'Roots' }], points: [{ id: 'basil', name: 'Basil', group: 'leaf', named: true }, { id: 'sage', name: 'Sage', group: 'leaf', named: true }, { id: 'leek', name: 'Leek', group: 'root', named: true }], links: [['basil', 'sage'], ['sage', 'leek']] };

export function Example() {
  const [to, setTo] = useState('garden');
  return (
    <SphereSwap to={to} onPartchange={e => { if (e.detail.to !== undefined) setTo(e.detail.to); }}>
      <Sphere data-arcs data-value="garden" aria-label="Garden" fill={DATA}>
        <SphereTitle>Garden</SphereTitle>
        <SphereNote>Tap a plant</SphereNote>
        <SphereStage>
          <SphereBall aria-hidden="true" />
          <SphereGrip />
          <SphereNames aria-hidden="true" />
          <SphereMark />
          <SphereList />
        </SphereStage>
        <SphereGroups hidden />
      </Sphere>
      <Sphere data-arcs data-value="kitchen" aria-label="Kitchen" fill={DATA}>
        <SphereTitle>Kitchen</SphereTitle>
        <SphereNote>Tap a dish</SphereNote>
        <SphereStage>
          <SphereBall aria-hidden="true" />
          <SphereGrip />
          <SphereNames aria-hidden="true" />
          <SphereMark />
          <SphereList />
        </SphereStage>
        <SphereGroups hidden />
      </Sphere>
      <SphereSwapSwap>
        <SphereSwapTo>Kitchen</SphereSwapTo>
      </SphereSwapSwap>
      <SphereSwapSaid role="status">Garden</SphereSwapSaid>
    </SphereSwap>
  );
}
