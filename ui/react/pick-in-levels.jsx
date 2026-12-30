// Made by ui/react.mjs from parts/pick-in-levels.html. Do not edit.
import { useState } from 'react';
import { Field, FieldError, FieldHint, FieldLabel } from './lib/react/field.js';
import { PickInLevels, PickInLevelsBack, PickInLevelsBox, PickInLevelsEmpty, PickInLevelsFault, PickInLevelsHead, PickInLevelsInput, PickInLevelsLast, PickInLevelsLevel, PickInLevelsList, PickInLevelsOpener, PickInLevelsOption, PickInLevelsSaid, PickInLevelsUp, PickInLevelsWait, PickInLevelsWay } from './lib/react/pick-in-levels.js';

export function Example() {
  const [value, setValue] = useState('flores');
  return (
    <Field>
      <FieldLabel htmlFor="street">Street</FieldLabel>
      <PickInLevels>
        <PickInLevelsInput id="street" name="street" required value={value} onInput={e => setValue(e.currentTarget.value)} />
        <PickInLevelsOpener>
          <PickInLevelsEmpty hidden>Choose a street</PickInLevelsEmpty>
          <PickInLevelsWay>Portugal, Porto,</PickInLevelsWay>
          {" "}
          <PickInLevelsLast>Rua das Flores</PickInLevelsLast>
        </PickInLevelsOpener>
        <PickInLevelsBox>
          <PickInLevelsBack hidden>
            {"Back from "}
            <PickInLevelsUp>Porto</PickInLevelsUp>
          </PickInLevelsBack>
          <PickInLevelsList>
            <PickInLevelsLevel>
              <PickInLevelsHead>Country</PickInLevelsHead>
              <PickInLevelsOption value="pt">Portugal</PickInLevelsOption>
              <PickInLevelsOption value="es">Spain</PickInLevelsOption>
              <PickInLevelsOption value="fr">France</PickInLevelsOption>
            </PickInLevelsLevel>
            <PickInLevelsLevel data-of="pt">
              <PickInLevelsHead>Town</PickInLevelsHead>
              <PickInLevelsOption value="lis">Lisbon</PickInLevelsOption>
              <PickInLevelsOption value="opo">Porto</PickInLevelsOption>
              <PickInLevelsOption value="bga">Braga</PickInLevelsOption>
            </PickInLevelsLevel>
            <PickInLevelsLevel data-of="es" hidden>
              <PickInLevelsHead>Town</PickInLevelsHead>
              <PickInLevelsOption value="mad">Madrid</PickInLevelsOption>
              <PickInLevelsOption value="sev">Seville</PickInLevelsOption>
            </PickInLevelsLevel>
            <PickInLevelsLevel data-of="fr" hidden>
              <PickInLevelsHead>Town</PickInLevelsHead>
              <PickInLevelsOption value="par">Paris</PickInLevelsOption>
            </PickInLevelsLevel>
            <PickInLevelsLevel data-of="lis" hidden>
              <PickInLevelsHead>Street</PickInLevelsHead>
              <PickInLevelsOption value="augusta">Rua Augusta</PickInLevelsOption>
              <PickInLevelsOption value="prata">Rua da Prata</PickInLevelsOption>
            </PickInLevelsLevel>
            <PickInLevelsLevel data-of="opo">
              <PickInLevelsHead>Street</PickInLevelsHead>
              <PickInLevelsOption value="almada">Rua do Almada</PickInLevelsOption>
              <PickInLevelsOption value="flores">Rua das Flores</PickInLevelsOption>
              <PickInLevelsOption value="miragaia" aria-disabled="true">Rua de Miragaia</PickInLevelsOption>
              <PickInLevelsOption value="santa-catarina">Rua de Santa Catarina</PickInLevelsOption>
            </PickInLevelsLevel>
            <PickInLevelsLevel data-of="bga" hidden>
              <PickInLevelsHead>Street</PickInLevelsHead>
              <PickInLevelsOption value="souto">Rua do Souto</PickInLevelsOption>
            </PickInLevelsLevel>
            <PickInLevelsLevel data-of="mad" hidden>
              <PickInLevelsHead>Street</PickInLevelsHead>
              <PickInLevelsOption value="alcala">Calle de Alcalá</PickInLevelsOption>
              <PickInLevelsOption value="mayor">Calle Mayor</PickInLevelsOption>
            </PickInLevelsLevel>
            <PickInLevelsLevel data-of="sev" hidden>
              <PickInLevelsHead>Street</PickInLevelsHead>
              <PickInLevelsOption value="sierpes">Calle Sierpes</PickInLevelsOption>
            </PickInLevelsLevel>
            <PickInLevelsLevel data-of="par" hidden>
              <PickInLevelsHead>Street</PickInLevelsHead>
              <PickInLevelsOption value="rivoli">Rue de Rivoli</PickInLevelsOption>
            </PickInLevelsLevel>
          </PickInLevelsList>
          <PickInLevelsSaid>
            <PickInLevelsWait hidden>One moment</PickInLevelsWait>
            <PickInLevelsFault hidden>They did not come. Go back and open it again</PickInLevelsFault>
          </PickInLevelsSaid>
        </PickInLevelsBox>
      </PickInLevels>
      <FieldHint>Where we come to fetch it</FieldHint>
      <FieldError hidden>Choose a street</FieldError>
    </Field>
  );
}
