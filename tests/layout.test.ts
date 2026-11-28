import { describe, expect, it } from 'vitest';

import { formatOffset, toListingRows } from '../src/lib/utils/listing';
import { formatCount, sizeDelta } from '../src/lib/utils/size';

describe('toListingRows', () => {
  it('returns nothing for an empty payload', () => {
    expect(toListingRows('')).toEqual([]);
  });

  it('keeps a short payload on one row at offset 0', () => {
    expect(toListingRows('abc')).toEqual([{ offset: 0, chunk: 'abc' }]);
  });

  it('advances offsets by exactly the row width', () => {
    const rows = toListingRows('x'.repeat(10), 4);
    expect(rows.map((row) => row.offset)).toEqual([0, 4, 8]);
    expect(rows.map((row) => row.chunk.length)).toEqual([4, 4, 2]);
  });

  it('loses nothing: row chunks concatenate back to the input', () => {
    const payload = 'data:image/png;base64,' + 'A'.repeat(185);
    expect(toListingRows(payload, 76).map((row) => row.chunk).join('')).toBe(payload);
  });

  it('falls back to one character per row for a nonsensical width', () => {
    expect(toListingRows('abc', 0)).toEqual([
      { offset: 0, chunk: 'a' },
      { offset: 1, chunk: 'b' },
      { offset: 2, chunk: 'c' },
    ]);
  });
});

describe('formatOffset', () => {
  it('zero-pads to four digits by default', () => {
    expect(formatOffset(0)).toBe('0000');
    expect(formatOffset(76)).toBe('0076');
  });

  it('never truncates a wide offset', () => {
    expect(formatOffset(123456)).toBe('123456');
  });
});

describe('sizeDelta', () => {
  it('reports the ~33% growth of a real Base64 round trip', () => {
    const binary = 300;
    const encoded = Math.ceil(binary / 3) * 4;
    expect(sizeDelta(binary, encoded).overheadPercent).toBe(33);
  });

  it('clamps the binary share to 1 when the encoded form is not larger', () => {
    expect(sizeDelta(100, 40).binaryShare).toBe(1);
  });

  it('does not divide by zero on an empty payload', () => {
    expect(sizeDelta(0, 0)).toEqual({ binary: 0, encoded: 0, overheadPercent: 0, binaryShare: 0 });
    expect(sizeDelta(0, 120).overheadPercent).toBe(0);
  });

  it('never returns a negative size', () => {
    expect(sizeDelta(-5, -5)).toEqual({ binary: 0, encoded: 0, overheadPercent: 0, binaryShare: 0 });
  });
});

describe('formatCount', () => {
  it('groups thousands with commas', () => {
    expect(formatCount(0)).toBe('0');
    expect(formatCount(585)).toBe('585');
    expect(formatCount(22206)).toBe('22,206');
    expect(formatCount(1234567)).toBe('1,234,567');
  });

  it('ignores fractions and negatives so a count stays a count', () => {
    expect(formatCount(1999.7)).toBe('1,999');
    expect(formatCount(-42)).toBe('0');
  });
});
