export interface DecodeResult {
  imageUri: string;
  type: string;
  sizeEstimate: number;
}

export function base64ToImageInfo(rawString: string): DecodeResult {
  const trimmed = rawString.trim();
  
  // Detect or enforce prefix
  let imageUri = trimmed;
  let type = 'image/png'; // default fallback
  
  if (!trimmed.startsWith('data:image/')) {
    // Attempt standard detection of base64 format starting signature
    const signature = trimmed.charAt(0);
    if (signature === '/') type = 'image/jpeg';
    else if (signature === 'i') type = 'image/png';
    else if (signature === 'R') type = 'image/gif';
    else if (signature === 'U') type = 'image/webp';
    
    imageUri = `data:${type};base64,${trimmed}`;
  } else {
    const match = trimmed.match(/^data:(image\/[a-zA-Z+]+);base64,/);
    if (match) {
      type = match[1];
    }
  }

  // Calculate rough raw binary size from base64 representation
  const padLength = (trimmed.match(/=/g) || []).length;
  const rawBase64Length = trimmed.replace(/^data:image\/[a-zA-Z+]+;base64,/, '').length;
  const sizeEstimate = Math.floor((rawBase64Length * 3) / 4) - padLength;

  return {
    imageUri,
    type,
    sizeEstimate
  };
}