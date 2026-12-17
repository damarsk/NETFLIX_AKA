import { cleanTitle } from '../utils/cleanTitle.js'

export function linearSearch(data, title) {
  const searchTitle = cleanTitle(title)
  let index = 0
  let comparisons = 0

  while (index < data.length) {
    comparisons += 1
    if (cleanTitle(data[index].title) === searchTitle) {
      return {
        record: data[index],
        found: true,
        comparisons,
      }
    }

    index += 1
  }

  return {
    record: null,
    found: false,
    comparisons,
  }
}
