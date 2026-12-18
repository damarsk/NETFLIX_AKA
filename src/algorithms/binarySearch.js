import { cleanTitle } from '../utils/cleanTitle.js'

export function binarySearch(list, title) {
  return search(list, cleanTitle(title), 0, list.length - 1, 0)
}

function search(list, target, left, right, comparisons) {
  if (left > right) {
    return { film: null, found: false, comparisons }
  }

  const middle = Math.floor((left + right) / 2)
  const film = list[middle].title
  const middleTitle = cleanTitle(film)
  comparisons++
  
  if (middleTitle === target) {
    return { film, found: true, comparisons }
  }
  
  if (target < middleTitle) {
    return search(list, target, left, middle - 1, comparisons)
  } else if (target > middleTitle) {
    return search(list, target, middle + 1, right, comparisons)
  }
}