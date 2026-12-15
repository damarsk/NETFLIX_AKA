import { LinearSearchStrategy } from '../algorithms/LinearSearchStrategy.js'
import { BinarySearchStrategy } from '../algorithms/BinarySearchStrategy.js'
import { SearchContext } from '../algorithms/SearchContext.js'
import { sampleRecords } from '../utils/randomGenerator.js'

export const BENCHMARK_SIZES = [100, 250, 400, 550, 700, 850, 1000]
export const BENCHMARK_SEED = 8807

const WARMUP_RUNS = 3
const MEASUREMENT_REPETITIONS = 7
const AVERAGE_TARGET_COUNT = 5
const TARGET_MINIMUM_BATCH = 1
const MAXIMUM_BATCH_ITERATIONS = 1024

function averageOf(values) {
  let total = 0
  for (let index = 0; index < values.length; index += 1) {
    total += values[index]
  }
  return values.length === 0 ? 0 : total / values.length
}

function measureSearch(context, data, normalizedQuery) {
  for (let run = 0; run < WARMUP_RUNS; run += 1) {
    context.executeNormalized(data, normalizedQuery)
  }

  let iterations = 1
  let batchResult = null
  let batchDuration = 0

  while (true) {
    const batchStart = performance.now()
    for (let run = 0; run < iterations; run += 1) {
      batchResult = context.executeNormalized(data, normalizedQuery)
    }
    batchDuration = performance.now() - batchStart

    if (batchDuration >= TARGET_MINIMUM_BATCH || iterations >= MAXIMUM_BATCH_ITERATIONS) {
      break
    }

    iterations *= 2
  }

  const samples = []

  for (let run = 0; run < MEASUREMENT_REPETITIONS; run += 1) {
    const start = performance.now()
    for (let index = 0; index < iterations; index += 1) {
      batchResult = context.executeNormalized(data, normalizedQuery)
    }
    samples.push((performance.now() - start) / iterations)
  }

  return {
    time: averageOf(samples),
    comparisons: batchResult.comparisons,
    found: batchResult.found,
    algorithm: context.getAlgorithmName(),
  }
}

function buildTitleFrequency(records) {
  const frequency = new Map()

  for (let index = 0; index < records.length; index += 1) {
    const title = records[index].normalizedTitle
    const count = frequency.get(title)
    frequency.set(title, count == null ? 1 : count + 1)
  }

  return frequency
}

function collectUniqueIndices(records, frequency) {
  const indices = []

  for (let index = 0; index < records.length; index += 1) {
    if (frequency.get(records[index].normalizedTitle) === 1) {
      indices.push(index)
    }
  }

  return indices
}

function findMiddleUniqueTitle(records, frequency) {
  const middle = Math.floor((records.length - 1) / 2)

  for (let offset = 0; offset < records.length; offset += 1) {
    const leftIndex = middle - offset
    if (leftIndex >= 0 && frequency.get(records[leftIndex].normalizedTitle) === 1) {
      return records[leftIndex].normalizedTitle
    }

    if (offset > 0) {
      const rightIndex = middle + offset
      if (rightIndex < records.length && frequency.get(records[rightIndex].normalizedTitle) === 1) {
        return records[rightIndex].normalizedTitle
      }
    }
  }

  return records[middle].normalizedTitle
}

function collectAverageTitles(records, uniqueIndices) {
  const titles = []
  const chosen = new Set()

  for (let position = 0; position < AVERAGE_TARGET_COUNT; position += 1) {
    const fraction = (position + 0.5) / AVERAGE_TARGET_COUNT
    let uniquePosition = Math.floor(fraction * uniqueIndices.length)
    if (uniquePosition >= uniqueIndices.length) {
      uniquePosition = uniqueIndices.length - 1
    }

    let title = records[uniqueIndices[uniquePosition]].normalizedTitle
    let probe = uniquePosition

    while (chosen.has(title) && probe + 1 < uniqueIndices.length) {
      probe += 1
      title = records[uniqueIndices[probe]].normalizedTitle
    }

    chosen.add(title)
    titles.push(title)
  }

  return titles
}

function createMissingQuery(frequency) {
  let query = 'netflix benchmark missing title'
  let guard = 0

  while (frequency.has(query) && guard < 1000) {
    query += ' x'
    guard += 1
  }

  return query
}

function averageMeasurements(results) {
  let totalTime = 0
  let totalComparisons = 0

  for (let index = 0; index < results.length; index += 1) {
    totalTime += results[index].time
    totalComparisons += results[index].comparisons
  }

  return {
    time: totalTime / results.length,
    comparisons: totalComparisons / results.length,
  }
}

export function runBenchmark(records, sizes, onProgress) {
  const linearContext = new SearchContext(new LinearSearchStrategy())
  const binaryContext = new SearchContext(new BinarySearchStrategy())
  const points = { best: [], average: [], worst: [] }

  for (let sizePosition = 0; sizePosition < sizes.length; sizePosition += 1) {
    const size = sizes[sizePosition]
    const subset = sampleRecords(records, size, BENCHMARK_SEED)

    if (onProgress) {
      onProgress({
        completed: sizePosition,
        total: sizes.length,
        currentSize: size,
        phase: 'searching',
      })
    }

    const frequency = buildTitleFrequency(subset)
    const uniqueIndices = collectUniqueIndices(subset, frequency)
    const averageTitles = collectAverageTitles(subset, uniqueIndices)
    const missingQuery = createMissingQuery(frequency)

    const linearBest = measureSearch(linearContext, subset, subset[0].normalizedTitle)
    const binaryBest = measureSearch(
      binaryContext,
      subset,
      findMiddleUniqueTitle(subset, frequency),
    )

    const linearAverageResults = []
    const binaryAverageResults = []

    for (let targetIndex = 0; targetIndex < averageTitles.length; targetIndex += 1) {
      const target = averageTitles[targetIndex]
      linearAverageResults.push(measureSearch(linearContext, subset, target))
      binaryAverageResults.push(measureSearch(binaryContext, subset, target))
    }

    const linearAverage = averageMeasurements(linearAverageResults)
    const binaryAverage = averageMeasurements(binaryAverageResults)

    const linearWorst = measureSearch(linearContext, subset, missingQuery)
    const binaryWorst = measureSearch(binaryContext, subset, missingQuery)

    points.best.push({
      size,
      linear: linearBest,
      binary: binaryBest,
      target: subset[0].normalizedTitle,
    })

    points.average.push({
      size,
      linear: linearAverage,
      binary: binaryAverage,
      targets: averageTitles,
    })

    points.worst.push({
      size,
      linear: linearWorst,
      binary: binaryWorst,
      target: missingQuery,
    })

    if (onProgress) {
      onProgress({
        completed: sizePosition + 1,
        total: sizes.length,
        currentSize: size,
        phase: 'complete',
      })
    }
  }

  return {
    sizes: sizes.slice(0),
    points,
    repetitions: MEASUREMENT_REPETITIONS,
    warmupRuns: WARMUP_RUNS,
  }
}
