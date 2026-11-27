export interface DecodeResult {
  imageUri: string;
  type: string;
  sizeEstimate: number;
}

/**
 * Raised for payloads that are not valid Base64 (or carry a malformed data-URI
 * prefix). DecoderForm already renders this message and hides metadata rows —
 * the class just makes that path reachable (BUG-002).
 */
export class InvalidBase64Error extends Error {
  constructor() {
    super(
      'Invalid string sequence. Ensure formatting complies with standard Base64 encoding specifications.'
    );
    this.name = 'InvalidBase64Error';
  }
}

const DATA_URI_PATTERN = /^data:(image\/[a-zA-Z+.-]+);base64,(.*)$/s;
const MALFORMED_DATA_URI_PATTERN = /^data:/;
const BASE64_CHARSET = /^[A-Za-z0-9+/]*={0,2}$/;

/**
 * Strict-but-round-trip-safe Base64 check: correct charset with padding only
 * at the end, and a length that cannot represent complete 6-bit groups
 * (`% 4 === 1` is impossible in valid Base64).
 */
function assertValidBase64(payload: string): void {
  if (
    payload.length === 0 ||
    payload.length % 4 === 1 ||
    !BASE64_CHARSET.test(payload)
  ) {
    throw new InvalidBase64Error();
  }
}

/** Decodes the first bytes of a payload for signature sniffing. */
function decodePrefix(payload: string, maxChars = 64): string {
  const chunk = payload.slice(0, maxChars - (maxChars % 4));
  const padded = chunk + '='.repeat((4 - (chunk.length % 4)) % 4);
  try {
    return atob(padded);
  } catch {
    return '';
  }
}

/**
 * Signature-based MIME detection from the decoded byte header (BUG-001).
 * Covers everything the encoder can emit — including raw SVG Base64
 * (`<svg` / `<?xml`, which start with `PHN2Z…` / `PD94bWw…`) — and returns
 * an explicit `'unknown'` instead of guessing.
 */
function detectImageType(payload: string): string {
  const head = decodePrefix(payload);
  const bytes = Uint8Array.from(head, (c) => c.charCodeAt(0));
  const startsWith = (...sig: number[]): boolean => sig.every((b, i) => bytes[i] === b);

  if (startsWith(0xff, 0xd8, 0xff)) return 'image/jpeg';
  if (startsWith(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return 'image/png';
  if (head.startsWith('GIF8')) return 'image/gif';
  if (head.startsWith('RIFF') && head.slice(8, 12) === 'WEBP') return 'image/webp';

  const text = head.replace(/^\uFEFF/, '').trimStart().toLowerCase();
  if (text.startsWith('<svg') || text.startsWith('<?xml') || text.startsWith('<!doctype svg')) {
    return 'image/svg+xml';
  }

  return 'unknown';
}

export function base64ToImageInfo(rawString: string): DecodeResult {
  // Strip all whitespace, newlines, and carriage returns globally
  const cleaned = rawString.replace(/\s+/g, '');

  let type: string;
  let payload: string;
  let imageUri: string;

  const dataUri = cleaned.match(DATA_URI_PATTERN);
  if (dataUri) {
    type = dataUri[1];
    payload = dataUri[2];
    assertValidBase64(payload);
    imageUri = cleaned;
  } else {
    if (MALFORMED_DATA_URI_PATTERN.test(cleaned)) {
      // A `data:` URI that is not a base64 image URI is malformed, not a raw
      // payload — surface the validation message instead of guessing.
      throw new InvalidBase64Error();
    }
    payload = cleaned;
    assertValidBase64(payload);
    // BUG-001: sniff from the decoded header, never from the first character.
    type = detectImageType(payload);
    const mime = type === 'unknown' ? 'application/octet-stream' : type;
    imageUri = `data:${mime};base64,${payload}`;
  }

  // Calculate clean binary weight
  const padLength = (payload.match(/=/g) || []).length;
  const sizeEstimate = Math.floor((payload.length * 3) / 4) - padLength;

  return {
    imageUri,
    type,
    sizeEstimate: Math.max(0, sizeEstimate)
  };
}
