// Made by ui/react.mjs from parts/alert.html. Do not edit.
import { Alert, AlertGroup, AlertText, AlertTitle } from './lib/react/alert.js';

export function Example() {
  return (
    <AlertGroup>
      <Alert data-kind="info">
        <AlertTitle>Good to know</AlertTitle>
        <AlertText>Rain plays offline.</AlertText>
      </Alert>
      <Alert data-kind="success">
        <AlertTitle>Saved</AlertTitle>
        <AlertText>It is in your list.</AlertText>
      </Alert>
      <Alert data-kind="warning">
        <AlertTitle>Be careful</AlertTitle>
        <AlertText>5 minutes are left.</AlertText>
      </Alert>
      <Alert data-kind="fault">
        <AlertTitle>Not saved</AlertTitle>
        <AlertText>No network. Try again.</AlertText>
      </Alert>
    </AlertGroup>
  );
}
