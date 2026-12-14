export function bubbleSort(records) {
  const items = records.slice(0)
  const metrics = {
    comparisons: 0,
    swaps: 0,
    executionTime: 0,
  }
  const start = performance.now()
  const total = items.length
  let end = total - 1

  for (let pass = 0; pass < total - 1; pass += 1) {
    let swapped = false

    for (let index = 0; index < end; index += 1) {
      const left = items[index]
      const right = items[index + 1]
      metrics.comparisons += 1
      let shouldSwap = left.normalizedTitle > right.normalizedTitle

      if (left.normalizedTitle === right.normalizedTitle) {
        metrics.comparisons += 1
        shouldSwap = left.originalIndex > right.originalIndex
      }

      if (shouldSwap) {
        items[index] = right
        items[index + 1] = left
        metrics.swaps += 1
        swapped = true
      }
    }

    if (!swapped) {
      break
    }

    end -= 1
  }

  metrics.executionTime = performance.now() - start

  return { items, metrics }
}
