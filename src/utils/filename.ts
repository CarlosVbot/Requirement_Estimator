/**
 * Sanitize a string for use as a downloadable filename segment.
 */
export function sanitizeFilenamePart(input: string, maxLength = 60): string {
  const normalized = input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')

  const trimmed = normalized.slice(0, maxLength).replace(/-+$/g, '')
  return trimmed || 'proyecto'
}

export function buildExportFilename(title: string, date = new Date()): string {
  const datePart = date.toISOString().slice(0, 10)
  const titlePart = sanitizeFilenamePart(title || 'requerimiento')
  return `suitescope-${titlePart}-${datePart}.txt`
}

export function buildJsonExportFilename(title: string, date = new Date()): string {
  const datePart = date.toISOString().slice(0, 10)
  const titlePart = sanitizeFilenamePart(title || 'proyecto')
  return `suitescope-${titlePart}-${datePart}.json`
}
