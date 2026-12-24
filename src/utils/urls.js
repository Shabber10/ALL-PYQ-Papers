const RAW_PREFIX = 'https://raw.githubusercontent.com/Shabber10/ALL-PYQ-Papers/main'
const CDN_PREFIX = 'https://cdn.jsdelivr.net/gh/Shabber10/ALL-PYQ-Papers@main'
const JSDELIVR_MAX_MB = 19.5

export function getCdnUrl(downloadUrl, sizeMb = 0) {
  if (!downloadUrl) return ''
  // jsDelivr returns 403 Forbidden for GitHub files over 20 MB; fall back to raw.githubusercontent.com
  if (sizeMb > JSDELIVR_MAX_MB) return downloadUrl
  return downloadUrl.replace(RAW_PREFIX, CDN_PREFIX)
}

export function getImageCdnUrl(relPath) {
  const encoded = relPath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/')
  return `${CDN_PREFIX}/${encoded}`
}

export function getImageRawUrl(relPath) {
  const encoded = relPath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/')
  return `${RAW_PREFIX}/${encoded}`
}

export function getGoogleViewerUrl(fileUrl) {
  return `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(fileUrl)}`
}
