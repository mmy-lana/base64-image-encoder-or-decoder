export interface ImageMetadata {
  name: string;
  size: number;
  type: string;
  width: number;
  height: number;
}

export interface EncodeResult {
  base64WithPrefix: string;
  base64Raw: string;
  metadata: ImageMetadata;
}

export function fileToBase64(file: File): Promise<EncodeResult> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64WithPrefix = reader.result as string;
      const base64Raw = base64WithPrefix.split(',')[1];
      
      const img = new Image();
      img.src = base64WithPrefix;
      img.onload = () => {
        resolve({
          base64WithPrefix,
          base64Raw,
          metadata: {
            name: file.name,
            size: file.size,
            type: file.type,
            width: img.width,
            height: img.height
          }
        });
      };
      img.onerror = () => {
        reject(new Error("Failed to load image metadata."));
      };
    };
    reader.onerror = (error) => reject(error);
  });
}