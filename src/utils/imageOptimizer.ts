export interface OptimizeImageOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
}

export interface OptimizedImageResult {
  file: File;
  originalBytes: number;
  optimizedBytes: number;
  width: number;
  height: number;
  wasOptimized: boolean;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

function replaceFileExtension(name: string, newExt: string): string {
  const base = name.replace(/\.[^/.]+$/, '') || 'image';
  return `${base}.${newExt}`;
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(objectUrl);
      reject(err);
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, mimeType: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

/**
 * Resizes and compresses raster images to WebP client-side before upload
 * so uploads complete quickly and stored assets load fast on any network.
 */
export async function optimizeImageForUpload(
  file: File,
  options: OptimizeImageOptions = {}
): Promise<OptimizedImageResult> {
  const maxWidth = options.maxWidth ?? 1280;
  const maxHeight = options.maxHeight ?? 960;
  const quality = options.quality ?? 0.82;

  // Keep SVG / animated GIF untouched
  if (file.type === 'image/svg+xml' || file.type === 'image/gif') {
    return {
      file,
      originalBytes: file.size,
      optimizedBytes: file.size,
      width: 0,
      height: 0,
      wasOptimized: false
    };
  }

  let bitmap: ImageBitmap | null = null;
  let fallbackImg: HTMLImageElement | null = null;
  let srcWidth = 0;
  let srcHeight = 0;

  try {
    if (typeof createImageBitmap === 'function') {
      bitmap = await createImageBitmap(file);
      srcWidth = bitmap.width;
      srcHeight = bitmap.height;
    } else {
      fallbackImg = await loadImageElement(file);
      srcWidth = fallbackImg.naturalWidth || fallbackImg.width;
      srcHeight = fallbackImg.naturalHeight || fallbackImg.height;
    }
  } catch {
    try {
      fallbackImg = await loadImageElement(file);
      srcWidth = fallbackImg.naturalWidth || fallbackImg.width;
      srcHeight = fallbackImg.naturalHeight || fallbackImg.height;
    } catch {
      return {
        file,
        originalBytes: file.size,
        optimizedBytes: file.size,
        width: 0,
        height: 0,
        wasOptimized: false
      };
    }
  }

  try {
    const fitsBounds = srcWidth <= maxWidth && srcHeight <= maxHeight;
    if (file.type === 'image/webp' && fitsBounds && file.size <= 45 * 1024) {
      return {
        file,
        originalBytes: file.size,
        optimizedBytes: file.size,
        width: srcWidth,
        height: srcHeight,
        wasOptimized: false
      };
    }

    const scale = Math.min(1, maxWidth / Math.max(1, srcWidth), maxHeight / Math.max(1, srcHeight));
    const targetWidth = Math.max(1, Math.round(srcWidth * scale));
    const targetHeight = Math.max(1, Math.round(srcHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return {
        file,
        originalBytes: file.size,
        optimizedBytes: file.size,
        width: srcWidth,
        height: srcHeight,
        wasOptimized: false
      };
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    if (bitmap) {
      ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);
    } else if (fallbackImg) {
      ctx.drawImage(fallbackImg, 0, 0, targetWidth, targetHeight);
    }

    let blob = await canvasToBlob(canvas, 'image/webp', quality);
    let ext = 'webp';

    if (!blob || (blob.type !== 'image/webp' && !blob.type.includes('webp'))) {
      blob = await canvasToBlob(canvas, 'image/jpeg', 0.85);
      ext = 'jpg';
    }

    if (!blob) {
      return {
        file,
        originalBytes: file.size,
        optimizedBytes: file.size,
        width: srcWidth,
        height: srcHeight,
        wasOptimized: false
      };
    }

    // If image was not downscaled and re-encoding made it larger, keep original
    if (scale === 1 && blob.size >= file.size) {
      return {
        file,
        originalBytes: file.size,
        optimizedBytes: file.size,
        width: srcWidth,
        height: srcHeight,
        wasOptimized: false
      };
    }

    const optimizedFile = new File([blob], replaceFileExtension(file.name, ext), {
      type: blob.type || `image/${ext}`,
      lastModified: Date.now()
    });

    return {
      file: optimizedFile,
      originalBytes: file.size,
      optimizedBytes: optimizedFile.size,
      width: targetWidth,
      height: targetHeight,
      wasOptimized: true
    };
  } finally {
    bitmap?.close();
  }
}

const AVATAR_PALETTES = [
  ['#F5A623', '#D97706', '#1A1A1A'],
  ['#1E293B', '#334155', '#F8FAFC'],
  ['#0F766E', '#115E59', '#F0FDFA'],
  ['#B45309', '#92400E', '#FFFBEB'],
  ['#374151', '#1F2937', '#F9FAFB']
];

export function createGuideAvatarSvg(name: string): string {
  const clean = (name || 'Guide').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  const initials =
    parts.length >= 2
      ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
      : clean.slice(0, 2).toUpperCase();

  let hash = 0;
  for (let i = 0; i < clean.length; i++) {
    hash = (hash * 31 + clean.charCodeAt(i)) >>> 0;
  }
  const [c1, c2, fg] = AVATAR_PALETTES[hash % AVATAR_PALETTES.length];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs><rect width="240" height="240" fill="url(#g)"/><circle cx="120" cy="96" r="46" fill="rgba(255,255,255,0.14)"/><text x="120" y="138" text-anchor="middle" font-family="Manrope,system-ui,sans-serif" font-size="78" font-weight="800" fill="${fg}">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
