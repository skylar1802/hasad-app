import { describe, it, expect } from 'vitest';
import ar from '../ar.json';
import en from '../en.json';

function keysOf(obj, prefix = '') {
  return Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === 'object' && !Array.isArray(v)
      ? keysOf(v, `${prefix}${k}.`)
      : [`${prefix}${k}`]
  );
}

describe('i18n parity', () => {
  it('ar and en expose the same key set', () => {
    expect(keysOf(en).sort()).toEqual(keysOf(ar).sort());
  });
});
