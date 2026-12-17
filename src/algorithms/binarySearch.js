import { cleanTitle } from '../utils/cleanTitle.js'

export function binarySearch(list, title) {
  const targetTitle = cleanTitle(title)
  return search(list, targetTitle, 0, list.length - 1, 0)
}

function search(list, targetTitle, left, right, comparisons) {
  if (left > right) {
    return { film: null, found: false, comparisons }
  }

  const middle = Math.floor((left + right) / 2)
  const middleTitle = cleanTitle(list[middle].title)
  const totalComparisons = comparisons + 1

  if (middleTitle === targetTitle) {
    if (middle > left && cleanTitle(list[middle - 1].title) === targetTitle) {
      return search(list, targetTitle, left, middle - 1, totalComparisons + 1)
    }

    return { film: list[middle], found: true, comparisons: totalComparisons }
  }

  if (targetTitle < middleTitle) {
    return search(list, targetTitle, left, middle - 1, totalComparisons)
  }

  return search(list, targetTitle, middle + 1, right, totalComparisons)
}