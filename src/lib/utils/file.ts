/**
 * Utility to format byte size into human-readable strings
 */
export function formatBytes(bytes: number, decimals: number = 2): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

/**
 * Strips base64 URI scheme prefix if present
 */
export function cleanBase64(raw: string): string {
  return raw.replace(/^data:image\/[a-zA-Z+]+;base64,/, '');
}

/**
 * Truncates text with middle ellipsis for long base64 segments
 */
export function truncateMiddle(text: string, limit: number = 40): string {
  if (text.length <= limit) return text;
  const keep = Math.floor((limit - 3) / 2);
  return `${text.slice(0, keep)}...${text.slice(-keep)}`;
}