export interface SizeDelta {
  /** Bytes of the original binary, as reported by the File API. */
  binary: number;
  /** Length in bytes of the encoded string (Base64 is ASCII, so 1 char = 1 byte). */
  encoded: number;
  /** How much larger the encoded form is, in whole percent. */
  overheadPercent: number;
  /** Share of the encoded length taken by the original bytes, clamped to 0–1. */
  binaryShare: number;
}

/**
 * Compares an original binary against its Base64 text.
 *
 * Base64 carries 6 bits per character, so it always grows the payload; the
 * meter and legend label that growth instead of hiding it. Both arguments are
 * byte counts, so the caller never has to guess at units.
 */
export function sizeDelta(binary: number, encoded: number): SizeDelta {
  const safeBinary = Math.max(0, Math.trunc(binary));
  const safeEncoded = Math.max(0, Math.trunc(encoded));

  if (safeEncoded === 0) {
    return { binary: safeBinary, encoded: 0, overheadPercent: 0, binaryShare: 0 };
  }

  const overheadPercent =
    safeBinary === 0 ? 0 : Math.round(((safeEncoded - safeBinary) / safeBinary) * 100);
  const binaryShare = Math.min(1, safeBinary / safeEncoded);

  return { binary: safeBinary, encoded: safeEncoded, overheadPercent, binaryShare };
}

/**
 * Groups a character count for reading at a glance.
 *
 * The listing gutter and these captions report real character counts, so the
 * separators have to match what a person sees in the text, not a locale guess.
 */
export function formatCount(value: number): string {
  const safe = Math.max(0, Math.trunc(value));
  return safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
