// L045-min-max: max, min over arrays and sets. Its row is in DESIGN.md "Leaves".
//
// OPA's builtinMax and builtinMin (topdown/aggregates.go) pick by ast.Compare over every element, of any type,
// and are undefined on an empty array or set. Of equal elements the last one stands, which is where a number's
// spelling (1.0 against 1) is decided. Anything else is OPA's operand type error, set named before array.

import { operandTypeError } from '../core/operands.js';
import { defineBuiltin } from '../core/registry.js';
import { compare, isArray, isSet } from '../core/value.js';

function extreme(name, [v], sign) {
  if (!isArray(v) && !isSet(v)) throw operandTypeError(name, 1, v, 'set', 'array');
  const items = isArray(v) ? v : v.values();
  if (items.length === 0) return undefined;
  let best = items[0];
  for (let i = 1; i < items.length; i++) {
    if (sign * compare(best, items[i]) <= 0) best = items[i];
  }
  return best;
}

defineBuiltin('max', { fn: (args) => extreme('max', args, 1) });
defineBuiltin('min', { fn: (args) => extreme('min', args, -1) });
