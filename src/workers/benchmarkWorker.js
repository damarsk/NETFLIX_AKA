import { runBenchmark } from '../services/benchmarkService.js'

self.onmessage = (event) => {
  const { records, sizes, requestId } = event.data

  try {
    const results = runBenchmark(records, sizes, (progress) => {
      self.postMessage({
        type: 'progress',
        requestId,
        progress,
      })
    })

    self.postMessage({
      type: 'done',
      requestId,
      results,
    })
  } catch (error) {
    self.postMessage({
      type: 'error',
      requestId,
      message: error instanceof Error ? error.message : 'Pengukuran gagal dijalankan.',
    })
  }
}
