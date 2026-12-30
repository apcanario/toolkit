// Made by ui/react.mjs from parts/tiles.html. Do not edit.
import { Tiles, TilesClose, TilesName, TilesPanel, TilesPlace, TilesText, TilesTile, TilesTitle } from './lib/react/tiles.js';

export function Example() {
  return (
    <Tiles>
      <TilesTile value="tent" aria-controls="tile-tent" aria-expanded="false">
        <img
          src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='6.6' cy='1.3' r='0.5' fill='%23f6edd2'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%238f430f' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E"
          alt=""
          width="800"
          height="800"
        />
        <TilesName>Tent</TilesName>
      </TilesTile>
      <TilesTile value="stove" aria-controls="tile-stove" aria-expanded="true">
        <img
          src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='800' viewBox='0 0 6 8'%3E%3Cpath fill='%23dfe3e0' d='M0 0h6v8h-6z'/%3E%3Cpath fill='%235b6770' d='M1.5 5.4h3v1h-3z'/%3E%3Cpath fill='%23a9b4b8' d='M2 3h2v2.2H2z'/%3E%3Cpath fill='%23c2641d' d='M3 5.3l.4-.5h-.8z'/%3E%3Cpath fill='%235b6770' d='M1.8 2.7h2.4v0.3h-2.4z'/%3E%3C/svg%3E"
          alt=""
          width="800"
          height="800"
        />
        <TilesName>Stove</TilesName>
      </TilesTile>
      <TilesTile value="lamp" aria-controls="tile-lamp" aria-expanded="false">
        <img
          src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600' viewBox='0 0 6 6'%3E%3Cpath fill='%232d3a52' d='M0 0h6v6h-6z'/%3E%3Ccircle cx='3' cy='3.1' r='1.7' fill='%234a5570'/%3E%3Cpath fill='%23f0b75e' d='M2.2 2.2h1.6v2H2.2z'/%3E%3Cpath fill='%23e2dccf' d='M2 1.8h2v0.4h-2z'/%3E%3Cpath fill='%23e2dccf' d='M2 4.2h2v0.5h-2z'/%3E%3C/svg%3E"
          alt=""
          width="800"
          height="800"
        />
        <TilesName>Lamp</TilesName>
      </TilesTile>
      <TilesPlace data-open>
        <TilesPanel id="tile-tent" aria-labelledby="tile-tent-title" hidden>
          <TilesTitle id="tile-tent-title">Tent</TilesTitle>
          <TilesText>For two, 1.4 kg. It stands in five minutes.</TilesText>
          <TilesClose>Close</TilesClose>
        </TilesPanel>
        <TilesPanel id="tile-stove" aria-labelledby="tile-stove-title">
          <TilesTitle id="tile-stove-title">Stove</TilesTitle>
          <TilesText>Boils a litre in four minutes.</TilesText>
          <TilesClose>Close</TilesClose>
        </TilesPanel>
        <TilesPanel id="tile-lamp" aria-labelledby="tile-lamp-title" hidden>
          <TilesTitle id="tile-lamp-title">Lamp</TilesTitle>
          <TilesText>Forty hours of light, and a hook.</TilesText>
          <TilesClose>Close</TilesClose>
        </TilesPanel>
      </TilesPlace>
    </Tiles>
  );
}
