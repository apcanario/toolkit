// Field: a native text input or textarea. What it does is in core.js, for the select does the same: it ties the label, the hint and the error to the
// input, and shows the error when the browser says that the value is not valid. The rule is a native one (required, pattern, type) or the app's own, given with setCustomValidity().
import { define, entry } from './core.js';

define('field', entry('field'));
