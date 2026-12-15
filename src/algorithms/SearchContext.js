import { normalizeTitle } from '../utils/normalizeTitle.js'

export class SearchContext {
  constructor(strategy) {
    this.strategy = strategy
  }

  setStrategy(strategy) {
    this.strategy = strategy
  }

  execute(data, query) {
    const normalizedQuery = normalizeTitle(query)
    const start = performance.now()
    const result = this.strategy.searchNormalized(data, normalizedQuery)
    const executionTime = performance.now() - start

    return {
      ...result,
      executionTime,
      algorithm: this.strategy.name,
    }
  }

  executeNormalized(data, normalizedQuery) {
    return this.strategy.searchNormalized(data, normalizedQuery)
  }

  getAlgorithmName() {
    return this.strategy.name
  }
}
