// L046-sort: sort. Its row is in DESIGN.md "Leaves".
//
// OPA's builtinSort (topdown/aggregates.go) is the elements of an array or a set as an array in ast.Compare
// order, duplicates kept for an array. core/value.js's compare() is that order, and a set already iterates in
// it. Anything else is OPA's operand type error, set named before array.

import { operandTypeError } from '../core/operands.js';
import { defineBuiltin } from '../core/registry.js';
import { arrayOf, compare, isArray, isSet } from '../core/value.js';

function sort([v]) {
  if (isArray(v)) return arrayOf([...v].sort(compare));
  if (isSet(v)) return arrayOf(v.values());
  throw operandTypeError('sort', 1, v, 'set', 'array');
}

defineBuiltin('sort', { fn: sort });
