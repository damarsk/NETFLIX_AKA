# Netflix Search Analysis

A React + Vite application that searches the Netflix Movies and TV Shows dataset with a live
Linear Search and a recursive Binary Search. The CSV file is already sorted alphabetically by title
without case sensitivity, so
Binary Search runs directly without runtime sorting. Every statistic, timing, comparison count, and
benchmark chart is produced from the real CSV in the browser.

No backend, database, external API, chart library, or searching library is used.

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
endings. Each record keeps its CSV row index. Rows are sorted by title in the CSV file itself, so no
sorting step runs in the browser. Search comparisons ignore capitalization and surrounding spaces.

## Algorithms

- `linearSearch(data, title)`: iterative scan over the dataset order.
- `binarySearch(data, title)`: recursive search directly over the pre-sorted dataset records. When a
  duplicate title is found it continues to the leftmost equal entry, which is the record with the
  smallest original index.

## Benchmark

The benchmark worker measures dataset sizes `100, 250, 400, 550, 700, 850, 1000`. Smaller sizes are
deterministic seeded samples drawn from the full dataset. Sampling preserves CSV order, so every
subset is already sorted for Binary Search. For every size, both search strategies are measured with
warm-up runs, adaptive batching, and repeated timings. Best, average, and worst cases use the same
subset for each size. Timings use `performance.now()` and cover search-function execution, including
title comparisons; CSV loading, parsing, and rendering are outside the timed region.

Charts are rendered with inline SVG. Hovering a chart shows the actual search timings and comparison
counts for both algorithms, and a compact table beneath each chart lists the measured Linear and
Binary timings for every dataset size.

## Structure

```text
src/
├── algorithms/
│   ├── binarySearch.js
│   └── linearSearch.js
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
│   ├── cleanTitle.js
│   └── randomGenerator.js
├── workers/
│   └── benchmarkWorker.js
├── App.jsx
├── index.css
└── main.jsx
```
