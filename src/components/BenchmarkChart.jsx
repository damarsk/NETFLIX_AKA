import { useState } from 'react'
import { formatAxisTime, formatInteger, formatMilliseconds } from '../utils/formatters.js'

const VIEW_WIDTH = 1000
const VIEW_HEIGHT = 228
const MARGIN_LEFT = 58
const MARGIN_RIGHT = 18
const MARGIN_TOP = 18
const MARGIN_BOTTOM = 38
const PLOT_WIDTH = VIEW_WIDTH - MARGIN_LEFT - MARGIN_RIGHT
const PLOT_HEIGHT = VIEW_HEIGHT - MARGIN_TOP - MARGIN_BOTTOM

function buildScale(values) {
  let maximum = 0

  for (let index = 0; index < values.length; index += 1) {
    if (values[index] > maximum) {
      maximum = values[index]
    }
  }

  if (!(maximum > 0)) {
    maximum = 0.001
  }

  const rough = maximum / 4
  const exponent = Math.floor(Math.log10(rough))
  const base = Math.pow(10, exponent)
  const fraction = rough / base
  let niceFraction = 10

  if (fraction <= 1) {
    niceFraction = 1
  } else if (fraction <= 2) {
    niceFraction = 2
  } else if (fraction <= 5) {
    niceFraction = 5
  }

  const step = niceFraction * base
  let steps = Math.ceil(maximum / step)

  if (steps < 4) {
    steps = 4
  }

  return {
    maximum: step * steps,
    step,
    steps,
  }
}

function axisDecimals(step) {
  if (step >= 1) {
    return 0
  }
  if (step >= 0.1) {
    return 1
  }
  if (step >= 0.01) {
    return 2
  }
  if (step >= 0.001) {
    return 3
  }
  return Math.max(4, Math.ceil(-Math.log10(step)))
}

function buildPath(points, xFor, yFor, selector) {
  let path = ''

  for (let index = 0; index < points.length; index += 1) {
    const x = xFor(index)
    const y = yFor(selector(points[index]))
    path += `${index === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)} `
  }

  return path.trim()
}

export default function BenchmarkChart({ points, title }) {
  const [hoverIndex, setHoverIndex] = useState(null)

  if (!points || points.length === 0) {
    return (
      <div className="chart-empty">
        <p>Tidak ada data pengukuran untuk filter yang dipilih.</p>
      </div>
    )
  }

  const values = []

  for (let index = 0; index < points.length; index += 1) {
    values.push(points[index].linear.time)
    values.push(points[index].binary.time)
  }

  const scale = buildScale(values)
  const decimals = axisDecimals(scale.step)
  const xFor = (index) => {
    if (points.length === 1) {
      return MARGIN_LEFT + PLOT_WIDTH / 2
    }
    return MARGIN_LEFT + (index / (points.length - 1)) * PLOT_WIDTH
  }
  const yFor = (value) => {
    const ratio = Math.min(1, Math.max(0, value / scale.maximum))
    return MARGIN_TOP + PLOT_HEIGHT - ratio * PLOT_HEIGHT
  }

  const linearPath = buildPath(points, xFor, yFor, (point) => point.linear.time)
  const binaryPath = buildPath(points, xFor, yFor, (point) => point.binary.time)
  const ticks = []

  for (let index = 0; index <= scale.steps; index += 1) {
    const value = scale.step * index
    ticks.push({
      value,
      y: yFor(value),
      label: formatAxisTime(value, decimals),
    })
  }

  const hoveredPoint = hoverIndex === null ? null : points[hoverIndex]
  const hoverX = hoverIndex === null ? 0 : xFor(hoverIndex)
  const tooltipLeft = Math.min(88, Math.max(12, (hoverX / VIEW_WIDTH) * 100))

  const handleMouseMove = (event) => {
    const rectangle = event.currentTarget.getBoundingClientRect()

    if (rectangle.width === 0) {
      return
    }

    const pointerX = ((event.clientX - rectangle.left) / rectangle.width) * VIEW_WIDTH

    if (pointerX < MARGIN_LEFT || pointerX > VIEW_WIDTH - MARGIN_RIGHT) {
      setHoverIndex(null)
      return
    }

    let nearestIndex = 0
    let nearestDistance = Infinity

    for (let index = 0; index < points.length; index += 1) {
      const distance = Math.abs(xFor(index) - pointerX)
      if (distance < nearestDistance) {
        nearestDistance = distance
        nearestIndex = index
      }
    }

    setHoverIndex(nearestIndex)
  }

  return (
    <div className="chart-plot">
      <svg
        className="benchmark-chart"
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        role="img"
        aria-label={`${title}. Waktu eksekusi aktual dalam milidetik untuk Pencarian Linear dan Pencarian Biner.`}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoverIndex(null)}
      >
        {ticks.map((tick) => (
          <g key={tick.label}>
            <line
              x1={MARGIN_LEFT}
              x2={VIEW_WIDTH - MARGIN_RIGHT}
              y1={tick.y}
              y2={tick.y}
              stroke="#ececec"
              strokeWidth="1"
            />
            <text
              x={MARGIN_LEFT - 10}
              y={tick.y + 3}
              textAnchor="end"
              fontSize="10"
              fill="#9a9a9a"
            >
              {tick.label}
            </text>
          </g>
        ))}

        {points.map((point, index) => (
          <text
            key={`x-${point.size}`}
            x={xFor(index)}
            y={VIEW_HEIGHT - 18}
            textAnchor="middle"
            fontSize="10"
            fill="#8a8a8a"
          >
            {formatInteger(point.size)}
          </text>
        ))}

        <text
          x={14}
          y={MARGIN_TOP + PLOT_HEIGHT / 2}
          textAnchor="middle"
          fontSize="10"
          fill="#9a9a9a"
          transform={`rotate(-90 14 ${MARGIN_TOP + PLOT_HEIGHT / 2})`}
        >
          Waktu Eksekusi (ms)
        </text>

        <text
          x={MARGIN_LEFT + PLOT_WIDTH / 2}
          y={VIEW_HEIGHT - 3}
          textAnchor="middle"
          fontSize="10"
          fill="#9a9a9a"
        >
          Ukuran Dataset (n)
        </text>

        {hoverIndex !== null ? (
          <line
            x1={hoverX}
            x2={hoverX}
            y1={MARGIN_TOP}
            y2={MARGIN_TOP + PLOT_HEIGHT}
            stroke="#c9c9c9"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
        ) : null}

        <path
          d={linearPath}
          fill="none"
          stroke="#ff122c"
          strokeWidth="1.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <path
          d={binaryPath}
          fill="none"
          stroke="#e300e6"
          strokeWidth="1.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {points.map((point, index) => (
          <circle
            key={`linear-${point.size}`}
            cx={xFor(index)}
            cy={yFor(point.linear.time)}
            r={hoverIndex === index ? 4 : 2.4}
            fill="#ff122c"
            stroke="#ffffff"
            strokeWidth="1"
          />
        ))}
        {points.map((point, index) => (
          <circle
            key={`binary-${point.size}`}
            cx={xFor(index)}
            cy={yFor(point.binary.time)}
            r={hoverIndex === index ? 4 : 2.4}
            fill="#e300e6"
            stroke="#ffffff"
            strokeWidth="1"
          />
        ))}
      </svg>

      {hoveredPoint ? (
        <div className="chart-tooltip" style={{ left: `${tooltipLeft}%` }}>
          <p className="chart-tooltip-title">n = {formatInteger(hoveredPoint.size)}</p>
          <div className="chart-tooltip-row">
            <span className="tooltip-series linear">
              <span className="tooltip-dot" />
              Pencarian Linear
            </span>
            <span className="tooltip-numbers">
              <strong>{formatMilliseconds(hoveredPoint.linear.time)}</strong>
              <em>{formatInteger(hoveredPoint.linear.comparisons)} perbandingan</em>
            </span>
          </div>
          <div className="chart-tooltip-row">
            <span className="tooltip-series binary">
              <span className="tooltip-dot" />
              Pencarian Biner
            </span>
            <span className="tooltip-numbers">
              <strong>{formatMilliseconds(hoveredPoint.binary.time)}</strong>
              <em>{formatInteger(hoveredPoint.binary.comparisons)} perbandingan</em>
            </span>
          </div>
          <p className="chart-tooltip-foot">
            Bubble Sort: {formatMilliseconds(hoveredPoint.preprocess.time)} ·{' '}
            {formatInteger(hoveredPoint.preprocess.comparisons)} perbandingan
          </p>
        </div>
      ) : null}
    </div>
  )
}
