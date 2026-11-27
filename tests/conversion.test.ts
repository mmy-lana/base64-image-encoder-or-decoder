import { describe, expect, it, vi, afterEach } from 'vitest';
import { base64ToImageInfo, InvalidBase64Error } from '../src/features/decoder/services/decode';
import { fileToBase64 } from '../src/features/encoder/services/encode';
import { formatBytes } from '../src/lib/utils/file';

const SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="8"><rect width="12" height="8" fill="red"/></svg>';
const bytes = (...b: number[]) => btoa(String.fromCharCode(...b));

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('decode contract (BUG-001 / BUG-002 regressions)', () => {
  it('raw SVG base64 decodes as image/svg+xml', () => {
    const r = base64ToImageInfo(btoa(SVG));
    expect(r.type).toBe('image/svg+xml');
    expect(r.imageUri.startsWith('data:image/svg+xml;base64,')).toBe(true);
  });

  it('full SVG data URI round-trips', () => {
    const r = base64ToImageInfo('data:image/svg+xml;base64,' + btoa(SVG));
    expect(r.type).toBe('image/svg+xml');
  });

  it('detects png/jpeg/gif/webp from the decoded byte header', () => {
    expect(base64ToImageInfo(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3, 4, 5, 6, 7, 8)).type).toBe('image/png');
    expect(base64ToImageInfo(bytes(0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12)).type).toBe('image/jpeg');
    expect(base64ToImageInfo(btoa('GIF89a' + 'x'.repeat(12))).type).toBe('image/gif');
    expect(base64ToImageInfo(btoa('RIFF' + '0000' + 'WEBP' + 'VP8 ')).type).toBe('image/webp');
  });

  it('unknown but valid base64 is an explicit unknown, never a fabricated png', () => {
    const r = base64ToImageInfo(btoa('zzz-not-an-image-zzz'));
    expect(r.type).toBe('unknown');
    expect(r.imageUri.startsWith('data:application/octet-stream')).toBe(true);
  });

  it('rejects invalid base64 with the designed validation error (B10)', () => {
    expect(() => base64ToImageInfo('!!! this is definitely not base64 !!! ***')).toThrow(InvalidBase64Error);
  });

  it('rejects malformed data: URIs and empty payloads', () => {
    expect(() => base64ToImageInfo('data:image/png,notbase64')).toThrow(InvalidBase64Error);
    expect(() => base64ToImageInfo('   ')).toThrow(InvalidBase64Error);
    expect(() => base64ToImageInfo('AAAAA')).toThrow(InvalidBase64Error); // len % 4 === 1
  });

  it('estimates decoded size from the payload', () => {
    const r = base64ToImageInfo(btoa('123456789012'));
    expect(r.sizeEstimate).toBe(12);
  });
});

describe('encode → decode round-trip', () => {
  it('fileToBase64 output feeds the decoder with a matching type', async () => {
    const fakeImage = class {
      width = 12;
      height = 8;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_v: string) {
        queueMicrotask(() => this.onload?.());
      }
    };
    vi.stubGlobal('Image', fakeImage);

    const file = new File([SVG], 'logo.svg', { type: 'image/svg+xml' });
    const encoded = await fileToBase64(file);

    expect(encoded.metadata).toMatchObject({ name: 'logo.svg', type: 'image/svg+xml', width: 12, height: 8 });
    expect(encoded.base64WithPrefix.startsWith('data:image/svg+xml;base64,')).toBe(true);
    expect(encoded.base64WithPrefix.split(',')[1]).toBe(encoded.base64Raw);

    // The advertised dual flow: raw segment back through the decoder.
    const decoded = base64ToImageInfo(encoded.base64Raw);
    expect(decoded.type).toBe('image/svg+xml');
  });
});

describe('formatBytes', () => {
  it('formats byte counts', () => {
    expect(formatBytes(0)).toBe('0 Bytes');
    expect(formatBytes(1024)).toBe('1 KB');
    expect(formatBytes(119)).toBe('119 Bytes');
  });
});
