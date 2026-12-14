import { bubbleSort } from '../algorithms/BubbleSort.js'

self.onmessage = (event) => {
  const { records, requestId } = event.data

  try {
    const result = bubbleSort(records)
    self.postMessage({
      type: 'sorted',
      requestId,
      sortedRecords: result.items,
      metrics: result.metrics,
    })
  } catch (error) {
    self.postMessage({
      type: 'error',
      requestId,
      message: error instanceof Error ? error.message : 'Pengurutan gagal.',
    })
  }
}
