import { useCallback, useEffect, useState } from 'react'
import { buildDataset } from '../services/datasetService.js'

const initialState = {
  status: 'loading',
  records: [],
  stats: null,
  error: null,
}

export function useNetflixDataset() {
  const [state, setState] = useState(initialState)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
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
          status: 'ready',
          records,
          stats,
          error: null,
        })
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
          stats: null,
          error: message,
        })
      }
    }

    loadDataset()

    return () => {
      cancelled = true
      controller.abort()
    }
  }, [attempt])

  const reload = useCallback(() => {
    setAttempt((previous) => previous + 1)
  }, [])

  return { ...state, reload }
}
