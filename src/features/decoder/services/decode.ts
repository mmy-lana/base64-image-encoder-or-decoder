export interface DecodeResult {
  imageUri: string;
  type: string;
  sizeEstimate: number;
}

export function base64ToImageInfo(rawString: string): DecodeResult {
  // Strip all whitespace, newlines, and carriage returns globally
  const cleaned = rawString.replace(/\s+/g, '');
  
  let imageUri = cleaned;
  let type = 'image/png'; // default fallback
  
  if (!cleaned.startsWith('data:image/')) {
    const signature = cleaned.charAt(0);
    if (signature === '/') type = 'image/jpeg';
    else if (signature === 'i') type = 'image/png';
    else if (signature === 'R') type = 'image/gif';
    else if (signature === 'U') type = 'image/webp';
    
    imageUri = `data:${type};base64,${cleaned}`;
  } else {
    const match = cleaned.match(/^data:(image\/[a-zA-Z+.-]+);base64,/);
    if (match) {
      type = match[1];
    }
  }

  // Calculate clean binary weight
  const payloadOnly = cleaned.replace(/^data:image\/[a-zA-Z+.-]+;base64,/, '');
  const padLength = (payloadOnly.match(/=/g) || []).length;
  const sizeEstimate = Math.floor((payloadOnly.length * 3) / 4) - padLength;

  return {
    imageUri,
    type,
    sizeEstimate: Math.max(0, sizeEstimate)
  };
}