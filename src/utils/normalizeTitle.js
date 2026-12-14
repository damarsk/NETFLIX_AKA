export function normalizeTitle(value) {
  return String(value == null ? '' : value).trim().toLowerCase()
}
