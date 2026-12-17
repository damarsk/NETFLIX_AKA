export function cleanTitle(title) {
  return String(title == null ? '' : title).trim().toLowerCase()
}
