import { useState } from 'react'
import {
  formatDateAdded,
  formatDuration,
  formatInteger,
  formatMilliseconds,
  formatRecordType,
} from '../utils/formatters.js'
import { CheckIcon, ChevronIcon } from './Icons.jsx'

function ComparisonTable({ comparison }) {
  return (
    <div className="comparison-block">
      <div className="comparison-grid comparison-head">
        <span>Algoritma</span>
        <span>Perbandingan</span>
        <span>Waktu Eksekusi</span>
        <span>Status</span>
      </div>
      <div className="comparison-grid">
        <span className="comparison-name">Pencarian Linear</span>
        <span>{formatInteger(comparison.linear.comparisons)}</span>
        <span>{formatMilliseconds(comparison.linear.executionTime)}</span>
        <span className={comparison.linear.found ? 'status-text-found' : 'status-text-missing'}>
          {comparison.linear.found ? 'Ditemukan' : 'Tidak Ditemukan'}
        </span>
      </div>
      <div className="comparison-grid">
        <span className="comparison-name">Pencarian Biner (Rekursif)</span>
        <span>{formatInteger(comparison.binary.comparisons)}</span>
        <span>{formatMilliseconds(comparison.binary.executionTime)}</span>
        <span className={comparison.binary.found ? 'status-text-found' : 'status-text-missing'}>
          {comparison.binary.found ? 'Ditemukan' : 'Tidak Ditemukan'}
        </span>
      </div>
      <p className="comparison-note">
        {comparison.agree
          ? 'Kedua strategi mengembalikan data yang sama dari dataset asli.'
          : 'Strategi mengembalikan hasil yang berbeda untuk kueri ini.'}
      </p>
    </div>
  )
}

function RecordDetails({ record }) {
  return (
    <div className="record-extra">
      <div className="record-extra-grid">
        {record.rating ? (
          <div>
            <span className="metric-label">Rating</span>
            <span className="metric-value">{record.rating}</span>
          </div>
        ) : null}
        {record.country ? (
          <div>
            <span className="metric-label">Negara</span>
            <span className="metric-value">{record.country}</span>
          </div>
        ) : null}
        {record.director ? (
          <div>
            <span className="metric-label">Sutradara</span>
            <span className="metric-value">{record.director}</span>
          </div>
        ) : null}
        {record.cast ? (
          <div>
            <span className="metric-label">Pemeran</span>
            <span className="metric-value">{record.cast}</span>
          </div>
        ) : null}
        {record.date_added ? (
          <div>
            <span className="metric-label">Tanggal Ditambahkan</span>
            <span className="metric-value">{formatDateAdded(record.date_added)}</span>
          </div>
        ) : null}
        <div>
          <span className="metric-label">ID Data</span>
          <span className="metric-value">{record.show_id}</span>
        </div>
        <div>
          <span className="metric-label">Indeks Asli</span>
          <span className="metric-value">{record.originalIndex}</span>
        </div>
      </div>
      {record.description ? (
        <div className="record-description">
          <span className="metric-label">Deskripsi</span>
          <p>{record.description}</p>
        </div>
      ) : null}
    </div>
  )
}

export default function SearchResult({ result, comparison, query }) {
  const [detailsOpen, setDetailsOpen] = useState(false)
  const isComparison = comparison !== null
  const primary = isComparison ? comparison.linear : result
  const record = isComparison
    ? comparison.linear.record || comparison.binary.record
    : result.record
  const found = isComparison
    ? comparison.linear.found && comparison.binary.found
    : result.found

  return (
    <article className="result-card" aria-live="polite">
      <div className="result-top">
        <div className="result-badges">
          <span className={found ? 'status-badge found' : 'status-badge not-found'}>
            {found ? <CheckIcon /> : null}
            {found ? 'Ditemukan' : 'Tidak Ditemukan'}
          </span>
          {record ? <span className="type-badge">{formatRecordType(record.type)}</span> : null}
          {isComparison ? (
            <span className={comparison.agree ? 'match-badge' : 'match-badge mismatch'}>
              {comparison.agree ? 'Hasil algoritma sama' : 'Hasil berbeda'}
            </span>
          ) : null}
        </div>
        <div className="algorithm-meta">
          <span>Algoritma:</span>
          <span className="algorithm-pill">
            {isComparison ? 'Pencarian Linear + Biner' : primary.algorithm}
          </span>
        </div>
      </div>

      {record ? (
        <h3 className="result-title">{record.title}</h3>
      ) : (
        <h3 className="result-title result-title-missing">
          Tidak ada judul yang cocok dengan “{query}”.
        </h3>
      )}

      <div className="result-metrics">
        <div className="metric metric-genre">
          <span className="metric-label">Genre (listed_in)</span>
          <span className="metric-value">{record ? record.listed_in || '—' : '—'}</span>
        </div>
        <div className="metric">
          <span className="metric-label">Tahun Rilis</span>
          <span className="metric-value">{record ? record.release_year || '—' : '—'}</span>
        </div>
        <div className="metric">
          <span className="metric-label">Durasi</span>
          <span className="metric-value">{record ? formatDuration(record.duration) : '—'}</span>
        </div>
        <div className="metric">
          <span className="metric-label">
            {isComparison ? 'Perbandingan (Linear / Biner)' : 'Perbandingan'}
          </span>
          <span className="metric-value metric-number">
            {isComparison
              ? `${formatInteger(comparison.linear.comparisons)} / ${formatInteger(
                  comparison.binary.comparisons,
                )}`
              : formatInteger(primary.comparisons)}
          </span>
        </div>
        <div className="metric">
          <span className="metric-label">
            {isComparison ? 'Waktu Eksekusi (Linear / Biner)' : 'Waktu Eksekusi'}
          </span>
          <span className="metric-value metric-number">
            {isComparison
              ? `${formatMilliseconds(comparison.linear.executionTime).replace(
                  ' ms',
                  '',
                )} / ${formatMilliseconds(comparison.binary.executionTime)}`
              : formatMilliseconds(primary.executionTime)}
          </span>
        </div>
      </div>

      {isComparison ? <ComparisonTable comparison={comparison} /> : null}

      {record ? (
        <>
          <button
            type="button"
            className="details-toggle"
            onClick={() => setDetailsOpen((previous) => !previous)}
            aria-expanded={detailsOpen}
          >
            <span>{detailsOpen ? 'Sembunyikan detail data' : 'Lihat detail data'}</span>
            <ChevronIcon open={detailsOpen} />
          </button>
          {detailsOpen ? <RecordDetails record={record} /> : null}
        </>
      ) : (
        <p className="missing-note">
          Dataset tidak memiliki data dengan judul ternormalisasi yang sama persis dengan kueri ini.
        </p>
      )}
    </article>
  )
}
