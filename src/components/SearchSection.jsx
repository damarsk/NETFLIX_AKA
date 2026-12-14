import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BinarySearchStrategy } from '../algorithms/BinarySearchStrategy.js'
import { LinearSearchStrategy } from '../algorithms/LinearSearchStrategy.js'
import { SearchContext } from '../algorithms/SearchContext.js'
import SearchResult from './SearchResult.jsx'
import { CloseIcon, SearchIcon } from './Icons.jsx'

const SAMPLE_QUERIES = ['Stranger Things', 'Inception', 'Squid Game']
const INITIAL_QUERY = 'Stranger Things'

export default function SearchSection({ records, sortedRecords, isReady }) {
  const [query, setQuery] = useState(INITIAL_QUERY)
  const [algorithm, setAlgorithm] = useState('binary')
  const [result, setResult] = useState(null)
  const [comparison, setComparison] = useState(null)
  const [validation, setValidation] = useState('')
  const inputRef = useRef(null)
  const initializedRef = useRef(false)

  const linearContext = useMemo(() => new SearchContext(new LinearSearchStrategy()), [])
  const binaryContext = useMemo(() => new SearchContext(new BinarySearchStrategy()), [])

  const runSearch = useCallback(
    (value, algorithmName) => {
      const trimmed = value.trim()

      if (trimmed === '') {
        setValidation('Masukkan judul yang ingin dicari.')
        setResult(null)
        setComparison(null)
        return false
      }

      if (!isReady) {
        setValidation('Dataset masih disiapkan. Mohon tunggu sebentar.')
        return false
      }

      setValidation('')
      setComparison(null)

      if (algorithmName === 'linear') {
        setResult(linearContext.execute(records, trimmed))
      } else {
        setResult(binaryContext.execute(sortedRecords, trimmed))
      }

      return true
    },
    [binaryContext, isReady, linearContext, records, sortedRecords],
  )

  useEffect(() => {
    if (isReady && !initializedRef.current) {
      initializedRef.current = true
      runSearch(INITIAL_QUERY, 'binary')
    }
  }, [isReady, runSearch])

  const handleSubmit = (event) => {
    event.preventDefault()
    runSearch(query, algorithm)
  }

  const handleSample = (sample) => {
    setQuery(sample)
    runSearch(sample, algorithm)
  }

  const handleCompare = () => {
    const trimmed = query.trim()

    if (trimmed === '') {
      setValidation('Masukkan judul yang ingin dicari.')
      setResult(null)
      setComparison(null)
      return
    }

    if (!isReady) {
      setValidation('Dataset masih disiapkan. Mohon tunggu sebentar.')
      return
    }

    setValidation('')
    setResult(null)

    const linear = linearContext.execute(records, trimmed)
    const binary = binaryContext.execute(sortedRecords, trimmed)
    const agree =
      linear.found && binary.found
        ? linear.record.show_id === binary.record.show_id &&
          linear.record.originalIndex === binary.record.originalIndex
        : linear.found === binary.found

    setComparison({ linear, binary, agree })
  }

  const handleClear = () => {
    setQuery('')
    setResult(null)
    setComparison(null)
    setValidation('')
    if (inputRef.current) {
      inputRef.current.focus()
    }
  }

  const resultKey = comparison
    ? `compare-${comparison.linear.comparisons}-${comparison.binary.comparisons}-${query}`
    : result
      ? `${result.algorithm}-${result.comparisons}-${query}`
      : 'empty'

  return (
    <section className="search-section" aria-labelledby="search-heading">
      <div className="search-head">
        <div>
          <h2 id="search-heading" className="search-title">
            Cari Katalog Netflix
          </h2>
          <p className="search-subtitle">
            Jalankan pencarian judul langsung dan ukur jumlah perbandingan serta waktu eksekusi.
          </p>
        </div>
        <div className="sample-queries">
          <span>Contoh pencarian:</span>
          {SAMPLE_QUERIES.map((sample) => (
            <button
              key={sample}
              type="button"
              className="sample-button"
              onClick={() => handleSample(sample)}
              disabled={!isReady}
            >
              {sample}
            </button>
          ))}
        </div>
      </div>

      <form className="search-form" onSubmit={handleSubmit}>
        <div className="form-field">
          <label htmlFor="title-query">Judul yang Dicari</label>
          <div className={validation ? 'input-shell has-error' : 'input-shell'}>
            <SearchIcon className="input-icon" />
            <input
              id="title-query"
              ref={inputRef}
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari berdasarkan judul persis"
              autoComplete="off"
              aria-invalid={validation !== ''}
              aria-describedby={validation ? 'search-validation' : undefined}
            />
            {query !== '' ? (
              <button
                type="button"
                className="input-clear"
                onClick={handleClear}
                aria-label="Hapus pencarian"
                title="Hapus pencarian"
              >
                <CloseIcon />
              </button>
            ) : null}
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="algorithm-select">Algoritma</label>
          <select
            id="algorithm-select"
            className="algorithm-select"
            value={algorithm}
            onChange={(event) => setAlgorithm(event.target.value)}
            disabled={!isReady}
          >
            <option value="binary">Pencarian Biner (Rekursif)</option>
            <option value="linear">Pencarian Linear</option>
          </select>
        </div>

        <div className="search-actions">
          <button type="submit" className="search-button" disabled={!isReady}>
            <SearchIcon size={15} />
            Cari
          </button>
          <button
            type="button"
            className="compare-button"
            onClick={handleCompare}
            disabled={!isReady}
          >
            Bandingkan
          </button>
        </div>
      </form>

      {validation ? (
        <p id="search-validation" className="form-error" role="alert">
          {validation}
        </p>
      ) : null}

      <div className="result-slot">
        {result || comparison ? (
          <SearchResult
            key={resultKey}
            result={result}
            comparison={comparison}
            query={query.trim()}
          />
        ) : validation ? null : (
          <div className="result-empty">
            <span className="result-empty-icon">
              <SearchIcon size={15} />
            </span>
            <div>
              <p className="result-empty-title">Siap mencari</p>
              <p className="result-empty-text">
                Masukkan judul persis atau pilih contoh pencarian untuk menjalankan pencarian
                langsung.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
