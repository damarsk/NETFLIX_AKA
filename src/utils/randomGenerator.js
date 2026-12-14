export function createSeededRandom(seed) {
  let state = seed >>> 0
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

export function sampleRecords(records, size, seed) {
  if (size >= records.length) {
    return records.slice(0)
  }

  const random = createSeededRandom((seed || 8807) + size)
  const selected = new Set()

  while (selected.size < size) {
    selected.add(Math.floor(random() * records.length))
  }

  const subset = []
  for (let index = 0; index < records.length; index += 1) {
    if (selected.has(index)) {
      subset.push(records[index])
    }
  }

  return subset
}
