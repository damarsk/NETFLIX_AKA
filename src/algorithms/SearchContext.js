export class SearchContext {
  constructor(strategy) {
    this.strategy = strategy
  }

  setStrategy(strategy) {
    this.strategy = strategy
  }

  execute(data, query) {
    return this.strategy.search(data, query)
  }

  getAlgorithmName() {
    return this.strategy.name
  }
}
