// L066-json-marshal-options: json.marshal_with_options. Its row is in DESIGN.md "Leaves".
//
// OPA's builtinJSONMarshalWithOpts (topdown/encoding.go): the options object may hold prefix and indent
// strings and a pretty boolean; prefix or indent alone turns pretty printing on, an explicit pretty
// decides either way, and pretty output is Go's json.MarshalIndent with the prefix also before the first
// line. An unknown key, a non-string key or a value of the wrong type is its operand error, keys read in
// compare() order.

import { quote } from '../core/text.js';
import { operandError, operandTypeError } from '../core/operands.js';
import { defineBuiltin } from '../core/registry.js';
import {
  compareStrings, isArray, isBoolean, isNumber, isObject, isSet, isString, typeName,
} from '../core/value.js';

const NAME = 'json.marshal_with_options';

// Compact encoding inlined: the landed L065 json-marshal.js exports no encoder to import.
const ESCAPES = { '"': '\\"', '\\': '\\\\', '\n': '\\n', '\r': '\\r', '\t': '\\t' };

function quoteJSON(s) {
  let out = '"';
  for (const ch of s) {
    const cp = ch.codePointAt(0);
    if (ESCAPES[ch] !== undefined) out += ESCAPES[ch];
    else if (ch === '<' || ch === '>' || ch === '&') out += `\\u00${cp.toString(16)}`;
    else if (cp < 0x20 || cp === 0x7f) out += `\\u${cp.toString(16).padStart(4, '0')}`;
    else if (cp === 0x2028 || cp === 0x2029) out += `\\u${cp.toString(16)}`;
    else if (cp >= 0xd800 && cp <= 0xdfff) out += '\\ufffd';
    else out += ch;
  }
  return `${out}"`;
}

function marshal(v) {
  if (v === null) return 'null';
  if (v === true || v === false) return String(v);
  if (isNumber(v)) return v.text;
  if (isString(v)) return quoteJSON(v);
  if (isArray(v)) return `[${v.map(marshal).join(',')}]`;
  if (isSet(v)) return `[${v.values().map(marshal).join(',')}]`;
  if (isObject(v)) {
    const entries = new Map();
    for (const [key, val] of v.entries()) entries.set(isString(key) ? key : marshal(key), val);
    const keys = [...entries.keys()].sort(compareStrings);
    return `{${keys.map((key) => `${quoteJSON(key)}:${marshal(entries.get(key))}`).join(',')}}`;
  }
  return 'null';
}

function indentJSON(compact, prefix, indent) {
  let out = prefix;
  let depth = 0;
  let inString = false;
  for (let i = 0; i < compact.length; i++) {
    const ch = compact[i];
    if (inString) {
      out += ch;
      if (ch === '\\') out += compact[++i];
      else if (ch === '"') inString = false;
    } else if (ch === '"') {
      inString = true;
      out += ch;
    } else if (ch === '{' || ch === '[') {
      const close = ch === '{' ? '}' : ']';
      if (compact[i + 1] === close) {
        out += ch + close;
        i++;
      } else {
        depth++;
        out += `${ch}\n${prefix}${indent.repeat(depth)}`;
      }
    } else if (ch === '}' || ch === ']') {
      depth--;
      out += `\n${prefix}${indent.repeat(depth)}${ch}`;
    } else if (ch === ',') out += `,\n${prefix}${indent.repeat(depth)}`;
    else if (ch === ':') out += ': ';
    else out += ch;
  }
  return out;
}

function marshalWithOptions([v, opts]) {
  if (!isObject(opts)) throw operandTypeError(NAME, 2, opts, 'object');
  let prefix = '';
  let indent = '\t';
  let implicit = false;
  let explicit = null;
  let idx = 0;
  for (const [key, val] of opts.entries()) {
    if (!isString(key)) {
      const why = `operand ${idx} must be string but got ${typeName(key)}`;
      throw operandError(NAME, 2, `failed to stringify key ${quote(String(key))} at index ${idx}: ${why}`);
    }
    if (key === 'prefix' || key === 'indent') {
      if (!isString(val)) {
        const why = `operand ${idx} must be string but got ${typeName(val)}`;
        throw operandError(NAME, 2, `key ${quote(key)} failed cast to string: ${why}`);
      }
      if (key === 'prefix') prefix = val;
      else indent = val;
      implicit = true;
    } else if (key === 'pretty') {
      if (!isBoolean(val)) throw operandError(NAME, 2, `key ${quote(key)} failed cast to bool`);
      explicit = val;
    } else {
      throw operandError(NAME, 2, `object contained unknown key ${quote(key)}`);
    }
    idx++;
  }
  const compact = marshal(v);
  return (explicit ?? implicit) ? indentJSON(compact, prefix, indent) : compact;
}

defineBuiltin(NAME, { fn: marshalWithOptions });
