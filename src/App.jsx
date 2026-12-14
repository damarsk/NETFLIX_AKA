import { useNetflixDataset } from './hooks/useNetflixDataset.js'
import AlgorithmPerformance from './components/AlgorithmPerformance.jsx'
import BenchmarkAnalysis from './components/BenchmarkAnalysis.jsx'
import DatasetOverview from './components/DatasetOverview.jsx'
import SearchSection from './components/SearchSection.jsx'

function LoadingPanel({ status }) {
  return (
    <div className="app-state" role="status" aria-live="polite">
      <span className="spinner" />
      <div>
        <p className="app-state-title">
          {status === 'loading' ? 'Memuat dataset Netflix…' : 'Menyiapkan indeks pencarian…'}
        </p>
        <p className="app-state-text">
          {status === 'loading'
            ? 'Mengambil dan mengurai public/data/netflix_titles.csv di peramban.'
            : 'Bubble Sort mengurutkan salinan dataset di proses latar belakang. Data asli tidak diubah.'}
        </p>
      </div>
    </div>
  )
}

function ErrorPanel({ message, onRetry }) {
  return (
    <div className="app-state app-state-error" role="alert">
      <div>
        <p className="app-state-title">Dataset tidak dapat disiapkan.</p>
        <p className="app-state-text">{message}</p>
      </div>
      <button type="button" className="retry-button" onClick={onRetry}>
        Muat ulang
      </button>
    </div>
  )
}

export default function App() {
  const { status, records, sortedRecords, stats, sortMetrics, error, reload } = useNetflixDataset()
  const isReady = status === 'ready'
  const isLoading = status === 'loading' || status === 'sorting'

  return (
    <main className="app-shell">
      <header className="page-header">
        <div>
          <h1>Analisis Pencarian Netflix</h1>
          <p className="page-subtitle">Analisis Kompleksitas Algoritma</p>
        </div>
        <div className="page-credits">
          <span>Damar Syahada Kusuma (103022500007)</span>
          <span>Alfin Achsani (1030225.......)</span>
        </div>
      </header>

      <DatasetOverview
        stats={stats}
        isLoading={status === 'loading'}
        sortMetrics={sortMetrics}
      />

      {isLoading ? <LoadingPanel status={status} /> : null}

      {status === 'error' ? <ErrorPanel message={error} onRetry={reload} /> : null}

      {isReady ? (
        <>
          <SearchSection records={records} sortedRecords={sortedRecords} isReady={isReady} />
          <AlgorithmPerformance />
          <BenchmarkAnalysis records={records} />
        </>
      ) : null}
    </main>
  )
}
