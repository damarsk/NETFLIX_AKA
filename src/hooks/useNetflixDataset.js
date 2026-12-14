import { useCallback, useEffect, useState } from 'react'
import { buildDataset } from '../services/datasetService.js'

const initialState = {
  status: 'loading',
  records: [],
  sortedRecords: [],
  stats: null,
  sortMetrics: null,
  error: null,
}

export function useNetflixDataset() {
  const [state, setState] = useState(initialState)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    let worker = null
    const controller = new AbortController()

    const loadDataset = async () => {
      setState((previous) => ({
        ...previous,
        status: 'loading',
        error: null,
      }))

      try {
        const response = await fetch('/data/netflix_titles.csv', {
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error(`Permintaan dataset gagal dengan status ${response.status}.`)
        }

        const text = await response.text()

        if (cancelled) {
          return
        }

        const { records, stats } = buildDataset(text)

        setState({
          status: 'sorting',
          records,
          sortedRecords: [],
          stats,
          sortMetrics: null,
          error: null,
        })

        worker = new Worker(new URL('../workers/sortWorker.js', import.meta.url), {
          type: 'module',
        })

        worker.onmessage = (event) => {
          if (cancelled) {
            return
          }

          if (event.data.type === 'sorted') {
            setState({
              status: 'ready',
              records,
              sortedRecords: event.data.sortedRecords,
              stats,
              sortMetrics: event.data.metrics,
              error: null,
            })
            return
          }

          setState({
            status: 'error',
            records: [],
            sortedRecords: [],
            stats: null,
            sortMetrics: null,
            error: event.data.message || 'Pra-pengurutan Bubble Sort gagal.',
          })
        }

        worker.onerror = () => {
          if (cancelled) {
            return
          }

          setState({
            status: 'error',
            records: [],
            sortedRecords: [],
            stats: null,
            sortMetrics: null,
            error: 'Proses Bubble Sort gagal dijalankan.',
          })
        }

        worker.postMessage({ records, requestId: attempt })
      } catch (error) {
        if (cancelled || controller.signal.aborted) {
          return
        }

        const message =
          error instanceof Error && error.name !== 'TypeError'
            ? error.message
            : 'Dataset gagal dimuat. Pastikan berkas public/data/netflix_titles.csv tersedia.'

        setState({
          status: 'error',
          records: [],
          sortedRecords: [],
          stats: null,
          sortMetrics: null,
          error: message,
        })
      }
    }

    loadDataset()

    return () => {
      cancelled = true
      controller.abort()
      if (worker) {
        worker.terminate()
      }
    }
  }, [attempt])

  const reload = useCallback(() => {
    setAttempt((previous) => previous + 1)
  }, [])

  return { ...state, reload }
}
