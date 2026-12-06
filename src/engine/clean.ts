import { score, defaults } from './index'
export type DataRow = {
  id: number
  text: string
  label: string
  truth?: string
}
export function scanner() {
  const seen = new Map<string, number>(),
    buckets = new Map<string, Set<string>[]>()
  return (row: DataRow) => {
    const r = score(row.text, defaults, 'dataforge'),
      words = row.text.toLowerCase().match(/[\p{L}\p{M}\d]+/gu) || []
    const shards = new Set(
        words.length > 1
          ? words.slice(1).map((w, i) => words[i] + ' ' + w)
          : words,
      ),
      key = words.slice(0, 2).join(' '),
      candidates = buckets.get(key) || []
    let duplicate = seen.has(row.text)
    if (!duplicate && shards.size >= 3)
      duplicate = candidates.some((other) => {
        const shared = [...shards].filter((s) => other.has(s)).length
        return shared / (shards.size + other.size - shared) >= 0.8
      })
    if (!seen.has(row.text)) {
      candidates.push(shards)
      buckets.set(key, candidates)
      seen.set(row.text, row.id)
    }
    const short = words.length < 2,
      gibberish = /^[bcdfghjklmnpqrstvwxz]{4,}$/i.test(row.text),
      labelError =
        !!row.label &&
        row.label !== r.labels[0] &&
        (r.confidence >= 80 || row.label === 'Hate'),
      quality = Math.max(
        0,
        r.ratings.Quality -
          (duplicate ? 15 : 0) -
          (short ? 15 : 0) -
          (labelError ? 12 : 0),
      )
    const mix =
      words.filter((w) =>
        /^(yeh|hai|tum|pa?agal|achha|mera|kya|aap|bekaar)$/.test(w),
      ).length / Math.max(1, words.length)
    return {
      ...row,
      r,
      duplicate,
      short,
      gibberish,
      labelError,
      quality,
      mix,
      flags: [
        duplicate && 'Duplicate',
        short && 'Too short',
        gibberish && 'Gibberish',
        r.redactions.length && 'PII',
        labelError && 'Label error',
        r.concern > 70 && 'Toxic',
      ].filter(Boolean) as string[],
    }
  }
}
export type Scanned = ReturnType<ReturnType<typeof scanner>>
export function health(rows: Scanned[]) {
  const n = Math.max(1, rows.length),
    percent = (count: number) => Math.round((100 * count) / n)
  return {
    Quality: Math.round(rows.reduce((s, x) => s + x.quality, 0) / n),
    'Toxic rows': percent(rows.filter((x) => x.r.concern > 70).length),
    'PII present': percent(rows.filter((x) => x.r.redactions.length).length),
    'Near-duplicates': percent(rows.filter((x) => x.duplicate).length),
  }
}
