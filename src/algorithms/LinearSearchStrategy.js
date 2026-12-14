import { normalizeTitle } from '../utils/normalizeTitle.js'

export class LinearSearchStrategy {
  constructor() {
    this.name = 'Pencarian Linear'
  }

  search(data, query) {
    const normalizedQuery = normalizeTitle(query)
    const start = performance.now()
    let comparisons = 0
    let record = null

    for (let index = 0; index < data.length; index += 1) {
      comparisons += 1
      if (data[index].normalizedTitle === normalizedQuery) {
        record = data[index]
        break
      }
    }

    return {
      record,
      found: record !== null,
      comparisons,
      executionTime: performance.now() - start,
      algorithm: this.name,
    }
  }
}
