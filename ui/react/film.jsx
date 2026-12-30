// Made by ui/react.mjs from instruments/film.html. Do not edit.
import { Film, FilmBeside, FilmBox, FilmFrame, FilmName, FilmSaid, FilmText, FilmWays } from './lib/react/film.js';

const DATA = { name: 'The paper boat', src: 'https://films.example/paper-boat', host: 'films.example', length: '0:09', text: 'One sheet, five folds.', steps: ['Fold the sheet in half.', 'Fold both upper corners to the middle.'] };

export function Example() {
  return (
    <Film fill={DATA}>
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
