import { parseCsv } from './csvParser.js'
import { normalizeTitle } from '../utils/normalizeTitle.js'

export function buildDataset(csvText) {
  const rows = parseCsv(csvText)

  if (rows.length < 2) {
    throw new Error('Berkas dataset kosong atau tidak valid.')
  }

  const headers = rows[0]
  const records = []
  const titleFrequency = new Map()
  let totalMovies = 0
  let totalTVShows = 0

  for (let rowIndex = 1; rowIndex < rows.length; rowIndex += 1) {
    const row = rows[rowIndex]

    if (row.length === 1 && row[0].trim() === '') {
      continue
    }

    const record = {}
    for (let columnIndex = 0; columnIndex < headers.length; columnIndex += 1) {
      record[headers[columnIndex]] = row[columnIndex] == null ? '' : row[columnIndex]
    }

    record.originalIndex = records.length
    record.normalizedTitle = normalizeTitle(record.title)
    records.push(record)

    if (record.type === 'Movie') {
      totalMovies += 1
    } else if (record.type === 'TV Show') {
      totalTVShows += 1
    }

    const currentCount = titleFrequency.get(record.normalizedTitle)
    titleFrequency.set(record.normalizedTitle, currentCount == null ? 1 : currentCount + 1)
  }

  if (records.length === 0) {
    throw new Error('Tidak ada data yang dapat dibaca dari dataset.')
  }

  const stats = {
    totalRecords: records.length,
    uniqueTitles: titleFrequency.size,
    totalMovies,
    totalTVShows,
    totalColumns: headers.length,
  }

  return { records, stats }
}
