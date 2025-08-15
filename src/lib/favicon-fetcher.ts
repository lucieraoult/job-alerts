// Favicon fetching utilities

export type FaviconResult = {
  url: string | null
  source: 'direct' | 'google' | 'fallback'
}

// Common favicon paths to try (prioritize higher quality)
const FAVICON_PATHS = [
  '/apple-touch-icon.png',
  '/favicon.png', 
  '/favicon.svg',
  '/favicon.ico'
]

// Test if a URL returns a valid image
async function testFaviconUrl(url: string): Promise<boolean> {
  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 3000)
    
    const response = await fetch(url, { 
      method: 'HEAD',
      signal: controller.signal,
      headers: {
        'User-Agent': 'JobAlerts/1.0'
      }
    })
    
    clearTimeout(timeoutId)
    
    if (!response.ok) return false
    
    const contentType = response.headers.get('content-type')
    return contentType ? contentType.startsWith('image/') : false
  } catch {
    return false
  }
}

// Extract domain from company website URL
function getDomainFromUrl(websiteUrl: string): string {
  try {
    const url = new URL(websiteUrl.startsWith('http') ? websiteUrl : `https://${websiteUrl}`)
    return url.origin
  } catch {
    return `https://${websiteUrl.replace(/^https?:\/\//, '')}`
  }
}

// Fetch favicon from company's direct domain
async function fetchDirectFavicon(websiteUrl: string): Promise<string | null> {
  const domain = getDomainFromUrl(websiteUrl)
  
  for (const path of FAVICON_PATHS) {
    const faviconUrl = `${domain}${path}`
    
    if (await testFaviconUrl(faviconUrl)) {
      return faviconUrl
    }
  }
  
  return null
}

// Fetch favicon using Google's favicon service
async function fetchGoogleFavicon(websiteUrl: string): Promise<string | null> {
  const domain = getDomainFromUrl(websiteUrl)
  const googleUrl = `https://www.google.com/s2/favicons?domain=${domain}&sz=64`
  
  // Google's service is usually reliable, but still test it
  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 3000)
    
    const response = await fetch(googleUrl, {
      method: 'HEAD',
      signal: controller.signal
    })
    
    clearTimeout(timeoutId)
    
    if (response.ok) {
      return googleUrl
    }
  } catch {
    // Fall through
  }
  
  return null
}

// Main favicon fetching function
export async function fetchFavicon(websiteUrl: string): Promise<FaviconResult> {
  if (!websiteUrl?.trim()) {
    return { url: null, source: 'fallback' }
  }

  try {
    // Try direct favicon first (usually higher quality)
    const directFavicon = await fetchDirectFavicon(websiteUrl)
    if (directFavicon) {
      return { url: directFavicon, source: 'direct' }
    }

    // Fall back to Google's favicon service
    const googleFavicon = await fetchGoogleFavicon(websiteUrl)
    if (googleFavicon) {
      return { url: googleFavicon, source: 'google' }
    }

    return { url: null, source: 'fallback' }
  } catch (error) {
    console.error(`Error fetching favicon for ${websiteUrl}:`, error)
    return { url: null, source: 'fallback' }
  }
}