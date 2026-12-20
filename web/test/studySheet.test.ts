import { describe, expect, it } from 'vitest';
import { moved, parseIds, withId } from '@/lib/studySheet';

describe('study sheet picks', () => {
  it('reads stored ids, dropping duplicates and anything that is not a string', () => {
    expect(parseIds('["a","b","a",3,null]')).toEqual(['a', 'b']);
    expect(parseIds(null)).toEqual([]);
    expect(parseIds('not json')).toEqual([]);
    expect(parseIds('{"a":1}')).toEqual([]);
  });

  it('adds at the end and removes', () => {
    expect(withId(['a', 'b'], 'c', true)).toEqual(['a', 'b', 'c']);
    expect(withId(['a', 'b'], 'a', true)).toEqual(['b', 'a']);
    expect(withId(['a', 'b'], 'a', false)).toEqual(['b']);
  });

  it('moves up and down, and stays put at the ends', () => {
    expect(moved(['a', 'b', 'c'], 'b', -1)).toEqual(['b', 'a', 'c']);
    expect(moved(['a', 'b', 'c'], 'b', 1)).toEqual(['a', 'c', 'b']);
    expect(moved(['a', 'b', 'c'], 'a', -1)).toEqual(['a', 'b', 'c']);
    expect(moved(['a', 'b', 'c'], 'c', 1)).toEqual(['a', 'b', 'c']);
    expect(moved(['a'], 'z', 1)).toEqual(['a']);
  });
});
