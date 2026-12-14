# Netflix Search Analysis

A React + Vite application that searches the Netflix Movies and TV Shows dataset with a live
Linear Search and a recursive Binary Search. Bubble Sort is the only sorting algorithm and is used
as one-time preprocessing for Binary Search. Every statistic, timing, comparison count, and
benchmark chart is produced from the real CSV in the browser.

No backend, database, external API, chart library, or sorting/searching library is used.

## Run

```bash
npm install
npm run dev
npm run build
```

The development server prints the local URL. The production build is written to `dist/`.

Optional:

```bash
npm run preview
npm run lint
```

## Dataset

The file `public/data/netflix_titles.csv` is fetched at runtime from `/data/netflix_titles.csv`.
A custom CSV parser handles quoted commas, escaped double quotes, multiline fields, LF, and CRLF line
endings. Each record keeps its original zero-based CSV index, and its title is normalized once while
the dataset loads.

## Algorithms

- `LinearSearchStrategy`: iterative scan over the original dataset order.
- `BubbleSort`: manual nested loops, early termination, ascending normalized title order, and
  tie-breaking by original index. It operates on a copy and never mutates the source records.
- `BinarySearchStrategy`: recursive search over the Bubble Sort result. When a duplicate title is
  found it continues to the leftmost equal entry, which is the record with the smallest original
  index because ties are ordered that way.
- `SearchContext`: strategy-pattern wrapper shared by both search strategies.

Bubble Sort runs once in a Web Worker when the dataset loads, so Binary Search can reuse the sorted
copy without sorting again on each lookup. The UI stays responsive while preprocessing runs.

## Benchmark

The benchmark worker measures dataset sizes `100, 250, 400, 550, 700, 850, 1000, 8807`. Smaller
sizes are deterministic seeded samples drawn from the full dataset. For every size, it samples once,
runs Bubble Sort on a copy, then measures both search strategies with warm-up runs, adaptive
batching, and repeated timings. Best, average, and worst cases use the same subset for each size.
Sorting time stays separate from search time.

Charts are rendered with inline SVG. Hovering a chart shows the actual search timings and
comparison counts for both algorithms, plus the subset's Bubble Sort preprocessing cost. A
break-even estimate is computed as:

```text
Q = Bubble Sort time / (Linear Search time - Binary Search time)
```

If the denominator is zero or negative, the UI reports that the break-even point is not applicable.

## Structure

```text
src/
├── algorithms/
│   ├── BinarySearchStrategy.js
│   ├── BubbleSort.js
│   ├── LinearSearchStrategy.js
│   └── SearchContext.js
├── components/
│   ├── AlgorithmPerformance.jsx
│   ├── BenchmarkAnalysis.jsx
│   ├── BenchmarkChart.jsx
│   ├── DatasetOverview.jsx
│   ├── Icons.jsx
│   ├── SearchResult.jsx
│   └── SearchSection.jsx
├── hooks/
│   └── useNetflixDataset.js
├── services/
│   ├── benchmarkService.js
│   ├── csvParser.js
│   └── datasetService.js
├── utils/
│   ├── formatters.js
│   ├── normalizeTitle.js
│   └── randomGenerator.js
├── workers/
│   ├── benchmarkWorker.js
│   └── sortWorker.js
├── App.jsx
├── index.css
└── main.jsx
```
