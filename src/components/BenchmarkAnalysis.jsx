import { useEffect, useMemo, useState } from 'react'
import { BENCHMARK_SIZES } from '../services/benchmarkService.js'
import { formatInteger, formatMilliseconds } from '../utils/formatters.js'
import BenchmarkChart from './BenchmarkChart.jsx'

const SCENARIOS = [
  {
    key: 'best',
    title: 'Kasus Terbaik: Waktu Eksekusi terhadap Ukuran Dataset',
  },
  {
    key: 'average',
    title: 'Kasus Rata-rata: Waktu Eksekusi terhadap Ukuran Dataset',
  },
  {
    key: 'worst',
    title: 'Kasus Terburuk: Waktu Eksekusi terhadap Ukuran Dataset',
  },
]

function buildBreakEven(results) {
  let fullPoint = null

  for (let index = 0; index < results.points.average.length; index += 1) {
    const point = results.points.average[index]
    if (point.size === 8807) {
      fullPoint = point
    }
  }

  if (!fullPoint) {
    const length = results.points.average.length
    if (length > 0) {
      fullPoint = results.points.average[length - 1]
    }
  }

  if (!fullPoint) {
    return null
  }

  const sortingTime = fullPoint.preprocess.time
  const linearTime = fullPoint.linear.time
  const binaryTime = fullPoint.binary.time
  const difference = linearTime - binaryTime
  let searches = null

  if (difference > 0 && sortingTime > 0) {
    searches = sortingTime / difference
  }

  return {
    sortingTime,
    sortingComparisons: fullPoint.preprocess.comparisons,
    sortingSwaps: fullPoint.preprocess.swaps,
    linearTime,
    binaryTime,
    difference,
    searches,
    size: fullPoint.size,
  }
}

function buildConclusion(analysis) {
  if (!analysis) {
    return 'Hasil pengukuran belum tersedia.'
  }

  if (analysis.difference <= 0) {
    return `Pada ${formatInteger(
      analysis.size,
    )} data, Pencarian Biner tidak terukur lebih cepat daripada Pencarian Linear dalam pengukuran ini, sehingga biaya pra-pengurutan Bubble Sort tidak kembali melalui pencarian berulang. Pencarian Linear tetap menjadi pilihan dengan biaya lebih rendah.`
  }

  if (analysis.searches == null) {
    return `Pra-pengurutan memakan waktu ${formatMilliseconds(
      analysis.sortingTime,
    )}, sedangkan Pencarian Biner hanya menghemat ${formatMilliseconds(
      analysis.difference,
    )} per pencarian. Presisi pengukuran terlalu kecil untuk memperkirakan titik impas yang andal. Pencarian Linear lebih tepat untuk jumlah pencarian yang sedikit.`
  }

  return `Pra-pengurutan ${formatInteger(
    analysis.size,
  )} data dengan Bubble Sort memakan waktu ${formatMilliseconds(
    analysis.sortingTime,
  )}; Pencarian Biner kemudian menghemat ${formatMilliseconds(
    analysis.difference,
  )} per pencarian rata-rata. Sekitar ${formatInteger(
    analysis.searches,
  )} pencarian berulang dibutuhkan untuk menutup biaya pra-pengurutan. Di bawah titik itu Pencarian Linear lebih murah; di atasnya Pencarian Biner lebih ekonomis.`
}

export default function BenchmarkAnalysis({ records }) {
  const [status, setStatus] = useState('running')
  const [results, setResults] = useState(null)
  const [progress, setProgress] = useState(null)
  const [error, setError] = useState(null)
  const [datasetSize, setDatasetSize] = useState('all')
  const [scenario, setScenario] = useState('all')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!records || records.length === 0) {
      return undefined
    }

    let active = true
    const worker = new Worker(new URL('../workers/benchmarkWorker.js', import.meta.url), {
      type: 'module',
    })

    worker.onmessage = (event) => {
      if (!active) {
        return
      }

      if (event.data.type === 'progress') {
        setProgress(event.data.progress)
        return
      }

      if (event.data.type === 'done') {
        setResults(event.data.results)
        setProgress(null)
        setStatus('done')
        return
      }

      setError(event.data.message || 'Pengukuran gagal dijalankan.')
      setStatus('error')
    }

    worker.onerror = () => {
      if (!active) {
        return
      }
      setError('Proses pengukuran gagal dijalankan.')
      setStatus('error')
    }

    worker.postMessage({
      records,
      sizes: BENCHMARK_SIZES,
      requestId: attempt,
    })

    return () => {
      active = false
      worker.terminate()
    }
  }, [records, attempt])

  const analysis = useMemo(() => (results ? buildBreakEven(results) : null), [results])

  const visibleScenarios = []

  for (let index = 0; index < SCENARIOS.length; index += 1) {
    if (scenario === 'all' || scenario === SCENARIOS[index].key) {
      visibleScenarios.push(SCENARIOS[index])
    }
  }

  const sizeOptions = BENCHMARK_SIZES.slice(0)

  return (
    <section className="benchmark-section" aria-labelledby="benchmark-heading">
      <div className="benchmark-head">
        <div>
          <h2 id="benchmark-heading" className="section-title">
            Analisis Tolok Ukur
          </h2>
          <p className="section-subtitle">
            Waktu eksekusi empiris (ms) dan jumlah perbandingan pada ukuran dataset yang meningkat.
          </p>
        </div>

        <div className="benchmark-filters">
          <label className="filter-field" htmlFor="dataset-size-filter">
            <span>Ukuran Dataset</span>
            <select
              id="dataset-size-filter"
              value={datasetSize}
              onChange={(event) =>
                setDatasetSize(event.target.value === 'all' ? 'all' : Number(event.target.value))
              }
            >
              <option value="all">
                Semua Ukuran (100–{formatInteger(BENCHMARK_SIZES[BENCHMARK_SIZES.length - 1])})
              </option>
              {sizeOptions.map((size) => (
                <option key={size} value={size}>
                  {formatInteger(size)}
                </option>
              ))}
            </select>
          </label>

          <label className="filter-field" htmlFor="scenario-filter">
            <span>Skenario</span>
            <select
              id="scenario-filter"
              value={scenario}
              onChange={(event) => setScenario(event.target.value)}
            >
              <option value="all">Semua Skenario</option>
              <option value="best">Kasus Terbaik</option>
              <option value="average">Kasus Rata-rata</option>
              <option value="worst">Kasus Terburuk</option>
            </select>
          </label>
        </div>
      </div>

      {status === 'running' ? (
        <div className="benchmark-state" role="status" aria-live="polite">
          <span className="spinner" />
          <div>
            <p className="benchmark-state-title">Mengumpulkan hasil pengukuran aktual…</p>
            <p className="benchmark-state-text">
              {progress
                ? `${progress.phase === 'preprocessing' ? 'Pra-pengurutan Bubble Sort' : 'Pengukuran pencarian'} · ukuran ${formatInteger(progress.currentSize)} · ${progress.completed} dari ${progress.total} ukuran dataset selesai`
                : 'Menyiapkan sampel deterministik dan pemanasan.'}
            </p>
          </div>
        </div>
      ) : null}

      {status === 'error' ? (
        <div className="benchmark-state benchmark-state-error" role="alert">
          <div>
            <p className="benchmark-state-title">Pengukuran tidak dapat diselesaikan.</p>
            <p className="benchmark-state-text">{error}</p>
          </div>
          <button
            type="button"
            className="retry-button"
            onClick={() => {
              setStatus('running')
              setResults(null)
              setProgress(null)
              setError(null)
              setAttempt((previous) => previous + 1)
            }}
          >
            Ulangi pengukuran
          </button>
        </div>
      ) : null}

      {status === 'done' && results
        ? visibleScenarios.map((item) => {
            const points = []

            for (let index = 0; index < results.points[item.key].length; index += 1) {
              const point = results.points[item.key][index]
              if (datasetSize === 'all' || point.size === datasetSize) {
                points.push(point)
              }
            }

            return (
              <article key={item.key} className="chart-card">
                <div className="chart-head">
                  <h3 className="chart-title">{item.title}</h3>
                  <div className="chart-legend">
                    <span className="legend-item">
                      <span className="legend-line linear" />
                      Pencarian Linear
                    </span>
                    <span className="legend-item">
                      <span className="legend-line binary" />
                      Pencarian Biner
                    </span>
                  </div>
                </div>
                <BenchmarkChart points={points} title={item.title} />
              </article>
            )
          })
        : null}

      {status === 'done' && analysis ? (
        <div className="preprocess-panel">
          <div className="preprocess-head">
            <div>
              <h3>Biaya Pra-pengurutan &amp; Titik Impas</h3>
              <p>Waktu Bubble Sort dipisahkan dari waktu eksekusi pencarian.</p>
            </div>
            <span className="formula-pill">Q = waktu pengurutan / (Linear − Biner)</span>
          </div>

          <div className="preprocess-grid">
            <div className="preprocess-cell">
              <span>Waktu Bubble Sort</span>
              <strong>{formatMilliseconds(analysis.sortingTime)}</strong>
            </div>
            <div className="preprocess-cell">
              <span>Perbandingan Pengurutan</span>
              <strong>{formatInteger(analysis.sortingComparisons)}</strong>
            </div>
            <div className="preprocess-cell">
              <span>Pertukaran Pengurutan</span>
              <strong>{formatInteger(analysis.sortingSwaps)}</strong>
            </div>
            <div className="preprocess-cell">
              <span>Rata-rata Linear ({formatInteger(analysis.size)})</span>
              <strong>{formatMilliseconds(analysis.linearTime)}</strong>
            </div>
            <div className="preprocess-cell">
              <span>Rata-rata Biner ({formatInteger(analysis.size)})</span>
              <strong>{formatMilliseconds(analysis.binaryTime)}</strong>
            </div>
            <div className="preprocess-cell">
              <span>Titik Impas Q</span>
              <strong>
                {analysis.searches == null
                  ? 'Tidak berlaku'
                  : analysis.searches < 10
                    ? `≈ ${analysis.searches.toFixed(3)} pencarian`
                    : `≈ ${formatInteger(analysis.searches)} pencarian`}
              </strong>
            </div>
          </div>

          <p className="preprocess-note">{buildConclusion(analysis)}</p>
        </div>
      ) : null}
    </section>
  )
}
