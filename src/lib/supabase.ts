import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabasePublishableKey!, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export type Design = {
  id: string;
  title: string;
  slug: string;
  description: string;
  category_id: string | null;
  preview_path: string | null;
  download_path: string | null;
  source_url: string | null;
  tags: string[];
  access_tier: 'free' | 'premium';
  is_featured: boolean;
  is_trending: boolean;
  status: 'draft' | 'published';
  created_at: string;
  categories?: { name: string; slug: string } | null;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_path: string | null;
  display_order: number;
  is_active: boolean;
};

export function publicPreviewUrl(path: string | null | undefined) {
  if (!path || !supabase) return null;
  return supabase.storage.from('design-previews').getPublicUrl(path).data.publicUrl;
}
