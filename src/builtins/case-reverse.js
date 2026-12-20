// L058-case-reverse: lower, upper (Go's per-rune case maps), strings.reverse. Its row is in DESIGN.md
// "Leaves".
//
// OPA's builtinLower and builtinUpper (topdown/strings.go) are Go's strings.ToLower and ToUpper: a per-rune
// simple case map, so a final sigma lowers to σ as any sigma does and a rune with no simple map of its own
// (ß up, İ down) stands unchanged, where JavaScript's whole-string maps would expand or contextualise.
// strings.reverse is the code points back to front.

import { operandTypeError } from '../core/operands.js';
import { defineBuiltin } from '../core/registry.js';
import { isString } from '../core/value.js';

function stringOperand(name, v) {
  if (!isString(v)) throw operandTypeError(name, 1, v, 'string');
  return v;
}

function caseMap(name, [s], upper) {
  stringOperand(name, s);
  return [...s].map((ch) => {
    const mapped = upper ? ch.toUpperCase() : ch.toLowerCase();
    return [...mapped].length === 1 ? mapped : ch;
  }).join('');
}

defineBuiltin('lower', { fn: (args) => caseMap('lower', args, false) });
defineBuiltin('upper', { fn: (args) => caseMap('upper', args, true) });
defineBuiltin('strings.reverse', {
  fn: ([s]) => [...stringOperand('strings.reverse', s)].reverse().join(''),
});
