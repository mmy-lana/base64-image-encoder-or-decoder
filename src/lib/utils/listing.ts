export interface ListingRow {
  /** Character offset of this row inside the full string. */
  offset: number;
  chunk: string;
}

/**
 * Chunks a single-line payload into fixed-width rows for the numbered listing.
 *
 * The width is a display choice only: no character is added, removed or
 * reordered, so copying the listing back out reproduces the payload byte for
 * byte and the offsets stay true to the original string.
 */
export function toListingRows(text: string, width = 76): ListingRow[] {
  if (text.length === 0) return [];
  const safeWidth = Math.max(1, Math.floor(width));
  const rows: ListingRow[] = [];
  for (let offset = 0; offset < text.length; offset += safeWidth) {
    rows.push({ offset, chunk: text.slice(offset, offset + safeWidth) });
  }
  return rows;
}

/** Zero-pads a character offset so the gutter stays a straight column. */
export function formatOffset(offset: number, pad = 4): string {
  return String(Math.max(0, Math.trunc(offset))).padStart(pad, '0');
}
