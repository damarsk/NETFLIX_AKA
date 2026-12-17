import { cleanTitle } from '../utils/cleanTitle.js'

export function linearSearch(list, title) {
  const searchTitle = cleanTitle(title)
  let index = 0
  let comparisons = 0

  while (index < list.length) {
    comparisons += 1
    if (cleanTitle(list[index].title) === searchTitle) {
      return {
        film: list[index],
        found: true,
        comparisons,
      }
    }

    index += 1
  }

  return {
    film: null,
    found: false,
    comparisons,
  }
}
