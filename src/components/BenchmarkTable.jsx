import { formatInteger, formatMillisecondsValue } from '../utils/formatters.js'

export default function BenchmarkTable({ points }) {
  if (!points || points.length === 0) {
    return null
  }

  return (
    <div className="benchmark-table-wrap">
      <table
        className="benchmark-table"
        aria-label="Waktu eksekusi Linear dan Biner berdasarkan ukuran dataset"
      >
        <thead>
          <tr>
            <th scope="col">n</th>
            {points.map((point) => (
              <th key={point.size} scope="col">
                {formatInteger(point.size)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className="table-row-linear">
            <th scope="row">Linear (ms)</th>
            {points.map((point) => (
              <td key={point.size}>{formatMillisecondsValue(point.linear.time)}</td>
            ))}
          </tr>
          <tr className="table-row-binary">
            <th scope="row">Biner (ms)</th>
            {points.map((point) => (
              <td key={point.size}>{formatMillisecondsValue(point.binary.time)}</td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  )
}
