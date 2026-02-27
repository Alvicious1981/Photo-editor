import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getDownscaledBase64(source: HTMLCanvasElement | HTMLImageElement, maxDimension: number = 2048): string {
  let width = source.width;
  let height = source.height;

  // For HTMLImageElement, width/height are naturalWidth/naturalHeight if not set, but usually just width/height properties work for <img>.
  // However, for an Image object (new Image()), width/height are the intrinsic dimensions.
  // Let's be safe and use naturalWidth/naturalHeight if available for Image, though HTMLImageElement has width/height.
  if (source instanceof HTMLImageElement) {
    width = source.naturalWidth || source.width;
    height = source.naturalHeight || source.height;
  }

  if (width <= maxDimension && height <= maxDimension) {
    if (source instanceof HTMLCanvasElement) {
      return source.toDataURL('image/jpeg', 0.9).split(',')[1];
    } else {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(source, 0, 0, width, height);
        return canvas.toDataURL('image/jpeg', 0.9).split(',')[1];
      }
    }
  }

  if (width > height) {
    height = Math.round((height * maxDimension) / width);
    width = maxDimension;
  } else {
    width = Math.round((width * maxDimension) / height);
    height = maxDimension;
  }

  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = width;
  tempCanvas.height = height;
  const ctx = tempCanvas.getContext('2d');
  if (ctx) {
    ctx.drawImage(source, 0, 0, width, height);
    return tempCanvas.toDataURL('image/jpeg', 0.9).split(',')[1];
  }
  
  // Fallback for canvas if context fails (unlikely)
  if (source instanceof HTMLCanvasElement) {
    return source.toDataURL('image/jpeg', 0.9).split(',')[1];
  }
  return '';
}

export function getClosestAspectRatio(width: number, height: number): "1:1" | "3:4" | "4:3" | "9:16" | "16:9" {
  const ratio = width / height;
  const targets = [
    { name: "1:1", value: 1 / 1 },
    { name: "3:4", value: 3 / 4 },
    { name: "4:3", value: 4 / 3 },
    { name: "9:16", value: 9 / 16 },
    { name: "16:9", value: 16 / 9 },
  ];

  let closest = targets[0];
  let minDiff = Math.abs(ratio - closest.value);

  for (let i = 1; i < targets.length; i++) {
    const diff = Math.abs(ratio - targets[i].value);
    if (diff < minDiff) {
      minDiff = diff;
      closest = targets[i];
    }
  }

  return closest.name as any;
}
