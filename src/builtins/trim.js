// L057-trim: trim, trim_left, trim_right, trim_prefix, trim_suffix, trim_space (Go's unicode.IsSpace). Its
// row is in DESIGN.md "Leaves".
//
// OPA's trim family (topdown/strings.go) is Go's strings.Trim and friends: trim, trim_left and trim_right
// cut every code point of the cutset from the ends, trim_prefix and trim_suffix cut that one string when
// present, and trim_space cuts Go's unicode.IsSpace runes, which are not JavaScript's \s (U+0085 is one,
// U+FEFF is not).

import { operandTypeError } from '../core/operands.js';
import { defineBuiltin } from '../core/registry.js';
import { isString } from '../core/value.js';

function stringOperand(name, pos, v) {
  if (!isString(v)) throw operandTypeError(name, pos, v, 'string');
  return v;
}

function cut(name, [s, cutset], left, right) {
  stringOperand(name, 1, s);
  stringOperand(name, 2, cutset);
  const cutPoints = new Set([...cutset]);
  const points = [...s];
  let from = 0;
  let to = points.length;
  if (left) while (from < to && cutPoints.has(points[from])) from++;
  if (right) while (to > from && cutPoints.has(points[to - 1])) to--;
  return points.slice(from, to).join('');
}

const SPACE = new Set([
  0x09, 0x0a, 0x0b, 0x0c, 0x0d, 0x20, 0x85, 0xa0, 0x1680, 0x2000, 0x2001, 0x2002, 0x2003, 0x2004,
  0x2005, 0x2006, 0x2007, 0x2008, 0x2009, 0x200a, 0x2028, 0x2029, 0x202f, 0x205f, 0x3000,
]);

function trimSpace([s]) {
  stringOperand('trim_space', 1, s);
  const points = [...s];
  let from = 0;
  let to = points.length;
  while (from < to && SPACE.has(points[from].codePointAt(0))) from++;
  while (to > from && SPACE.has(points[to - 1].codePointAt(0))) to--;
  return points.slice(from, to).join('');
}

defineBuiltin('trim', { fn: (args) => cut('trim', args, true, true) });
defineBuiltin('trim_left', { fn: (args) => cut('trim_left', args, true, false) });
defineBuiltin('trim_right', { fn: (args) => cut('trim_right', args, false, true) });
defineBuiltin('trim_prefix', {
  fn: ([s, prefix]) => {
    stringOperand('trim_prefix', 1, s);
    stringOperand('trim_prefix', 2, prefix);
    return s.startsWith(prefix) ? s.slice(prefix.length) : s;
  },
});
defineBuiltin('trim_suffix', {
  fn: ([s, suffix]) => {
    stringOperand('trim_suffix', 1, s);
    stringOperand('trim_suffix', 2, suffix);
    return suffix !== '' && s.endsWith(suffix) ? s.slice(0, -suffix.length) : s;
  },
});
defineBuiltin('trim_space', { fn: trimSpace });
