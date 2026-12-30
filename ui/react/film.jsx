// Made by ui/react.mjs from instruments/film.html. Do not edit.
import { Film, FilmBeside, FilmBox, FilmFrame, FilmName, FilmSaid, FilmText, FilmWays } from './lib/react/film.js';

export function Example() {
  return (
    <Film>
      <FilmBox>
        <FilmFrame />
        <FilmBeside>
          <FilmName />
          <FilmSaid role="status" />
          <FilmWays />
          <FilmText />
        </FilmBeside>
      </FilmBox>
    </Film>
  );
}
