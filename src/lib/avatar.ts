// Google photos are refreshed at every login; uploaded ones are left alone.
export function isGoogleAvatarUrl(url: string) {
  try {
    return /(^|\.)googleusercontent\.com$/.test(new URL(url).hostname)
  } catch {
    return false
  }
}

export function getGoogleAvatarUrl(user: { user_metadata?: Record<string, unknown> | null }): string | null {
  const metadata = user.user_metadata ?? {}
  for (const candidate of [metadata.avatar_url, metadata.picture]) {
    if (typeof candidate === 'string' && candidate.trim()) return candidate.trim()
  }
  return null
}

// Square crop around the face, small enough for an avatar. Also turns iPhone
// HEIC photos into a format every browser can show.
export function toAvatarUrl(cloudinaryUrl: string) {
  return cloudinaryUrl.replace('/image/upload/', '/image/upload/c_fill,g_face,w_256,h_256,f_jpg,q_auto/')
}
