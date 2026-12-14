import { normalizeTitle } from '../utils/normalizeTitle.js'

export class BinarySearchStrategy {
  constructor() {
    this.name = 'Pencarian Biner (Rekursif)'
  }

  search(data, query) {
    const normalizedQuery = normalizeTitle(query)
    const start = performance.now()
    let comparisons = 0

    const searchRange = (low, high) => {
      if (low > high) {
        return -1
      }

      const middle = low + Math.floor((high - low) / 2)
      const middleTitle = data[middle].normalizedTitle
      comparisons += 1

      if (middleTitle < normalizedQuery) {
        return searchRange(middle + 1, high)
      }

      if (middleTitle > normalizedQuery) {
        return searchRange(low, middle - 1)
      }

      if (middle > low) {
        comparisons += 1
        if (data[middle - 1].normalizedTitle === normalizedQuery) {
          return searchRange(low, middle - 1)
        }
      }

      return middle
    }

    const foundIndex = searchRange(0, data.length - 1)
    const record = foundIndex >= 0 ? data[foundIndex] : null

    return {
      record,
      found: record !== null,
      comparisons,
      executionTime: performance.now() - start,
      algorithm: this.name,
    }
  }
}
