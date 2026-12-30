// Made by ui/react.mjs from instruments/sphere-swap.html. Do not edit.
import { SphereSwap, SphereSwapSaid, SphereSwapSwap, SphereSwapTo } from './lib/react/sphere-swap.js';
import { Sphere, SphereBall, SphereGrip, SphereGroups, SphereList, SphereMark, SphereNames, SphereNote, SphereStage, SphereTitle } from './lib/react/sphere.js';

export function Example() {
  return (
    <SphereSwap>
      <Sphere data-arcs data-value="garden" aria-label="Garden">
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
      <Sphere data-arcs data-value="kitchen" aria-label="Kitchen">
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
