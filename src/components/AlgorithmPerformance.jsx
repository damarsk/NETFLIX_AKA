const ALGORITHMS = [
  {
    key: 'linear',
    name: 'Pencarian Linear',
    type: 'Iteratif',
    badge: 'O(n)',
    cells: [
      { label: 'Kasus Terbaik', value: 'O(1)' },
      { label: 'Kasus Rata-rata', value: 'O(n)' },
      { label: 'Kasus Terburuk', value: 'O(n)' },
      { label: 'Kompleksitas Ruang', value: 'O(1)' },
    ],
    description:
      'Memindai data secara berurutan mulai dari indeks 0. Tidak memerlukan pra-pengurutan dan memakai memori konstan, tetapi waktu eksekusi tumbuh linear seiring ukuran dataset.',
  },
  {
    key: 'binary',
    name: 'Pencarian Biner',
    type: 'Rekursif',
    badge: 'O(log n)',
    cells: [
      { label: 'Kasus Terbaik', value: 'O(1)' },
      { label: 'Kasus Rata-rata', value: 'O(log n)' },
      { label: 'Kasus Terburuk', value: 'O(log n)' },
      { label: 'Kompleksitas Ruang', value: 'O(log n)' },
    ],
    description:
      'Membagi interval pencarian menjadi dua pada setiap panggilan rekursif. Data CSV sudah terurut berdasarkan judul sehingga tidak perlu pengurutan tambahan. Rekursi memakai ruang stack O(log n).',
  },
]

export default function AlgorithmPerformance() {
  return (
    <section className="performance-section" aria-labelledby="performance-heading">
      <h2 id="performance-heading" className="section-title">
        Performa Algoritma
      </h2>
      <p className="section-subtitle">
        Batas kompleksitas waktu dan ruang teoretis untuk setiap strategi pencarian.
      </p>

      <div className="performance-grid">
        {ALGORITHMS.map((item) => (
          <article key={item.key} className={`algorithm-card ${item.key}`}>
            <div className="algorithm-head">
              <div className="algorithm-name">
                <span className="algorithm-dot" />
                <span>{item.name}</span>
              </div>
              <span className="complexity-pill">{item.badge}</span>
            </div>
            <p className="algorithm-type">Tipe: {item.type}</p>

            <div className="complexity-grid">
              {item.cells.map((cell) => (
                <div key={cell.label} className="complexity-cell">
                  <span className="complexity-label">{cell.label}</span>
                  <span className="complexity-value">{cell.value}</span>
                </div>
              ))}
            </div>

            <p className="algorithm-description">{item.description}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
