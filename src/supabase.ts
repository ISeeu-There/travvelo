import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { optimizeImageForUpload, type OptimizeImageOptions } from './utils/imageOptimizer';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = (): boolean => {
  return Boolean(
    supabaseUrl && 
    supabaseAnonKey && 
    supabaseUrl !== 'https://your-project.supabase.co' && 
    !supabaseUrl.includes('placeholder')
  );
};

export const supabase: SupabaseClient | null = isSupabaseConfigured()
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      }
    })
  : null;

export interface UploadImageResult {
  url: string;
  originalBytes: number;
  optimizedBytes: number;
  width: number;
  height: number;
  mimeType: string;
}

/**
 * Compresses & resizes an image client-side to WebP, then uploads to Supabase Storage
 * with 1-year CDN/browser caching. Returns URL + compression stats.
 */
export async function uploadImageWithStats(
  file: File,
  folder = 'avatars',
  options?: OptimizeImageOptions
): Promise<UploadImageResult> {
  if (!file) {
    throw new Error('No file provided');
  }

  const defaultBounds: OptimizeImageOptions =
    folder === 'avatars'
      ? { maxWidth: 512, maxHeight: 512, quality: 0.82 }
      : { maxWidth: 1280, maxHeight: 960, quality: 0.82 };

  const optimized = await optimizeImageForUpload(file, {
    ...defaultBounds,
    ...options
  });
  const uploadFile = optimized.file;

  // If Supabase is configured, upload optimized WebP asset to storage bucket
  if (supabase && isSupabaseConfigured()) {
    try {
      const fileExt = uploadFile.name.split('.').pop() || 'webp';
      const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;

      const { data, error } = await supabase.storage
        .from('tripora-images')
        .upload(fileName, uploadFile, {
          cacheControl: '31536000',
          contentType: uploadFile.type || 'image/webp',
          upsert: true
        });

      if (error) {
        console.warn('Supabase storage upload error, falling back to local object:', error);
      } else if (data) {
        const { data: publicUrlData } = supabase.storage
          .from('tripora-images')
          .getPublicUrl(data.path);

        if (publicUrlData?.publicUrl) {
          return {
            url: publicUrlData.publicUrl,
            originalBytes: optimized.originalBytes,
            optimizedBytes: optimized.optimizedBytes,
            width: optimized.width,
            height: optimized.height,
            mimeType: uploadFile.type || 'image/webp'
          };
        }
      }
    } catch (err) {
      console.warn('Failed uploading to Supabase Storage, using fallback reader:', err);
    }
  }

  // Fallback: encode the already-compressed WebP file as a compact Base64 Data URL
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed reading file data'));
      }
    };
    reader.onerror = (e) => reject(e);
    reader.readAsDataURL(uploadFile);
  });

  return {
    url: dataUrl,
    originalBytes: optimized.originalBytes,
    optimizedBytes: optimized.optimizedBytes,
    width: optimized.width,
    height: optimized.height,
    mimeType: uploadFile.type || 'image/webp'
  };
}

/**
 * Uploads an optimized image file to Supabase Storage bucket 'tripora-images'.
 * If Supabase is not configured or fails, falls back gracefully to a compact Base64 Data URL.
 */
export async function uploadImageFile(
  file: File,
  folder = 'avatars',
  options?: OptimizeImageOptions
): Promise<string> {
  const res = await uploadImageWithStats(file, folder, options);
  return res.url;
}
