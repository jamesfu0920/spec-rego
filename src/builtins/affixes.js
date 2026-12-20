// L056-affixes: startswith, endswith, strings.any_prefix_match, strings.any_suffix_match. Its row is in
// DESIGN.md "Leaves".
//
// OPA's builtinStartsWith and builtinEndsWith are Go's strings.HasPrefix and HasSuffix. The any_* pair
// (topdown/strings.go) takes a string or a collection of strings on each side and answers whether any
// string of the first starts or ends with any of the second; the first operand is checked first, a
// collection member that is not a string is its element error, and any other operand its type error.

import { operandElementError, operandTypeError } from '../core/operands.js';
import { defineBuiltin } from '../core/registry.js';
import { isArray, isSet, isString } from '../core/value.js';

function stringOperand(name, pos, v) {
  if (!isString(v)) throw operandTypeError(name, pos, v, 'string');
  return v;
}

function stringsOf(name, pos, v) {
  if (isString(v)) return [v];
  if (!isArray(v) && !isSet(v)) throw operandTypeError(name, pos, v, 'string', 'set', 'array');
  const items = isArray(v) ? v : v.values();
  for (const item of items) {
    if (!isString(item)) throw operandElementError(name, pos, v, item, 'string');
  }
  return items;
}

function anyMatch(name, [a, base], suffix) {
  const strs = stringsOf(name, 1, a);
  const bases = stringsOf(name, 2, base);
  return strs.some((s) => bases.some((b) => (suffix ? s.endsWith(b) : s.startsWith(b))));
}

defineBuiltin('startswith', {
  fn: ([s, prefix]) => stringOperand('startswith', 1, s).startsWith(stringOperand('startswith', 2, prefix)),
});
defineBuiltin('endswith', {
  fn: ([s, suffix]) => stringOperand('endswith', 1, s).endsWith(stringOperand('endswith', 2, suffix)),
});
defineBuiltin('strings.any_prefix_match', { fn: (args) => anyMatch('strings.any_prefix_match', args, false) });
defineBuiltin('strings.any_suffix_match', { fn: (args) => anyMatch('strings.any_suffix_match', args, true) });
