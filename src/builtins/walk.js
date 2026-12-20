// L068-walk: walk, the [path, value] relation. Its row is in DESIGN.md "Leaves".
//
// OPA's evalWalk (topdown/walk.go) yields the value itself at the empty path, then every nested value
// depth-first: array elements by index, object values by key in compare() order, set elements by
// themselves, each with the path of keys that reaches it.

import { num } from '../core/number.js';
import { defineBuiltin } from '../core/registry.js';
import { arrayOf, isArray, isObject, isSet } from '../core/value.js';

function* walkValue(path, v) {
  yield arrayOf([arrayOf(path), v]);
  if (isArray(v)) {
    for (let i = 0; i < v.length; i++) yield* walkValue([...path, num(i)], v[i]);
  } else if (isObject(v)) {
    for (const [key, val] of v.entries()) yield* walkValue([...path, key], val);
  } else if (isSet(v)) {
    for (const item of v.values()) yield* walkValue([...path, item], item);
  }
}

defineBuiltin('walk', { relation: ([v]) => walkValue([], v) });
