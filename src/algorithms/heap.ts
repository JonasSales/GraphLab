export class MinHeap<T> {
  private readonly entries: T[] = []
  constructor(private readonly compare: (a: T, b: T) => number) {}
  get size() { return this.entries.length }
  ordered() { return [...this.entries].sort(this.compare) }

  push(entry: T) {
    const values = this.entries
    let index = values.length
    values.push(entry)
    while (index > 0) {
      const parent = (index - 1) >>> 1
      if (this.compare(values[parent], entry) <= 0) break
      values[index] = values[parent]
      index = parent
    }
    values[index] = entry
  }

  pop(): T | undefined {
    const values = this.entries
    if (!values.length) return undefined
    const first = values[0]
    const last = values.pop()
    if (!values.length || last === undefined) return first
    let index = 0
    for (let left = 1; left < values.length; left = (index << 1) + 1) {
      const right = left + 1
      const candidate = right < values.length && this.compare(values[right], values[left]) < 0 ? right : left
      if (this.compare(last, values[candidate]) <= 0) break
      values[index] = values[candidate]
      index = candidate
    }
    values[index] = last
    return first
  }
}
