export class BinarySearchStrategy {
  constructor() {
    this.name = 'Pencarian Biner (Rekursif)'
  }

  searchNormalized(data, query) {
    let comparisons = 0

    const binarySearch = (low, high) => {
      if (low > high) {
        return -1
      }

      const mid = low + Math.floor((high - low) / 2)
      const midTitle = data[mid].normalizedTitle

      comparisons += 1

      if (midTitle === query) {
        if (mid > low) {
          comparisons += 1
          if (data[mid - 1].normalizedTitle === query) {
            return binarySearch(low, mid - 1)
          }
        }
        return mid
      }

      if (midTitle < query) {
        return binarySearch(mid + 1, high)
      }

      return binarySearch(low, mid - 1)
    }

    const found = binarySearch(0, data.length - 1)

    return {
      record: found === -1 ? null : data[found],
      found: found !== -1,
      comparisons,
    }
  }
}
