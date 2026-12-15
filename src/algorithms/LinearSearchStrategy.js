export class LinearSearchStrategy {
  constructor() {
    this.name = 'Pencarian Linear'
  }

  searchNormalized(data, query) {
    let found = -1
    let i = 0
    let comparisons = 0

    while (i < data.length && found === -1) {
      comparisons += 1
      if (data[i].normalizedTitle === query) {
        found = i
      }
      i += 1
    }

    return {
      record: found === -1 ? null : data[found],
      found: found !== -1,
      comparisons,
    }
  }
}
