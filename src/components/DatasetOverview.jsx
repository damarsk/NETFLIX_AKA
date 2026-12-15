import { formatInteger } from '../utils/formatters.js'
import { GridIcon, ListIcon, SortIcon } from './Icons.jsx'

export default function DatasetOverview({ stats, isLoading }) {
  const totalRecords = stats ? formatInteger(stats.totalRecords) : '—'
  const uniqueTitles = stats ? formatInteger(stats.uniqueTitles) : '—'
  const breakdown = stats
    ? `${formatInteger(stats.totalMovies)} film dan ${formatInteger(stats.totalTVShows)} serial TV`
    : 'Baris katalog Netflix yang terindeks'

  return (
    <section className="stats-grid" aria-label="Ringkasan dataset">
      <article className="stat-card" title={breakdown}>
        <div className="stat-top">
          <span className="stat-label">Total Data</span>
          <span className="stat-icon">
            <ListIcon />
          </span>
        </div>
        <p className={isLoading ? 'stat-value is-loading' : 'stat-value'}>{totalRecords}</p>
        <p className="stat-sub">
          {isLoading ? 'Memuat dataset…' : 'Baris katalog Netflix yang terindeks'}
        </p>
      </article>

      <article className="stat-card" title={breakdown}>
        <div className="stat-top">
          <span className="stat-label">Judul Unik</span>
          <span className="stat-icon">
            <GridIcon />
          </span>
        </div>
        <p className={isLoading ? 'stat-value is-loading' : 'stat-value'}>{uniqueTitles}</p>
        <p className="stat-sub">
          {isLoading ? 'Membaca data…' : 'Film & serial TV berbeda'}
        </p>
      </article>

      <article className="stat-card" title="Berkas CSV sudah terurut berdasarkan judul ternormalisasi">
        <div className="stat-top">
          <span className="stat-label">Status Data</span>
          <span className="stat-icon">
            <SortIcon />
          </span>
        </div>
        <p className="stat-value">Terurut</p>
        <p className="stat-sub">Siap untuk Pencarian Biner</p>
      </article>
    </section>
  )
}
