export function formatInteger(value) {
  if (value == null || Number.isNaN(Number(value))) {
    return '0'
  }
  return Math.round(Number(value)).toLocaleString('en-US')
}

export function formatMilliseconds(value) {
  const numeric = Number(value)
  if (!Number.isFinite(numeric)) {
    return '0.000 ms'
  }
  const magnitude = Math.abs(numeric)
  let decimals = 3
  if (magnitude > 0 && magnitude < 0.1) {
    decimals = Math.min(6, Math.ceil(-Math.log10(magnitude)) + 2)
  }
  let text = numeric.toFixed(decimals)
  if (text.includes('.')) {
    text = text.replace(/0+$/, '')
    const fractionLength = text.length - text.indexOf('.') - 1
    if (fractionLength < 3) {
      text += '0'.repeat(3 - fractionLength)
    }
  }
  return `${text} ms`
}

export function formatAxisTime(value, decimals = 3) {
  const numeric = Number(value)
  if (!Number.isFinite(numeric)) {
    return (0).toFixed(decimals)
  }
  return numeric.toFixed(decimals)
}

export function formatRecordType(value) {
  if (value === 'Movie') {
    return 'Film'
  }
  if (value === 'TV Show') {
    return 'Serial TV'
  }
  return value || '—'
}

export function formatDuration(value) {
  const text = String(value == null ? '' : value).trim()
  if (text === '') {
    return '—'
  }
  if (text.endsWith(' Seasons')) {
    return `${text.slice(0, -8)} Musim`
  }
  if (text.endsWith(' Season')) {
    return `${text.slice(0, -7)} Musim`
  }
  if (text.endsWith(' min')) {
    return `${text.slice(0, -4)} menit`
  }
  return text
}

export function formatDateAdded(value) {
  const text = String(value == null ? '' : value).trim()
  if (text === '') {
    return ''
  }
  const date = new Date(text)
  if (Number.isNaN(date.getTime())) {
    return text
  }
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}
