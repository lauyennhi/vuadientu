import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const env = import.meta.env as Record<string, string | undefined>

const supabaseUrl =
  env.VITE_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL || ''

const supabaseKey =
  env.VITE_SUPABASE_ANON_KEY ||
  env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  ''

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey)

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey)
  : null

/**
 * Upload a compressed image data URL to Supabase Storage bucket `media`.
 * Returns the public URL if successful, or `null` to fall back to inline data URL.
 */
export async function uploadMediaDataUrl(
  dataUrl: string,
  folder: 'covers' | 'inline' = 'inline'
): Promise<string | null> {
  if (!supabase) return null
  try {
    const res = await fetch(dataUrl)
    const blob = await res.blob()
    const ext = blob.type === 'image/png' ? 'png' : blob.type === 'image/webp' ? 'webp' : 'jpg'
    const randomPart = Math.random().toString(36).slice(2, 8)
    const filePath = `${folder}/${Date.now()}-${randomPart}.${ext}`

    const { error } = await supabase.storage
      .from('media')
      .upload(filePath, blob, {
        contentType: blob.type || 'image/jpeg',
        cacheControl: '31536000',
        upsert: false,
      })

    if (error) return null

    const { data } = supabase.storage.from('media').getPublicUrl(filePath)
    return data?.publicUrl || null
  } catch {
    return null
  }
}
