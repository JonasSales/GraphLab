export class UnionFind {
  private readonly parents = new Map<string, string>()
  private readonly sizes = new Map<string, number>()
  constructor(ids: string[]) {
    for (const id of ids) {
      this.parents.set(id, id)
      this.sizes.set(id, 1)
    }
  }

  find(id: string): string {
    const parent = this.parents.get(id)
    if (parent === undefined) throw new Error('Vértice fora da estrutura Union-Find.')
    if (parent === id) return id
    const root = this.find(parent)
    this.parents.set(id, root)
    return root
  }

  union(a: string, b: string) {
    let rootA = this.find(a), rootB = this.find(b)
    if (rootA === rootB) return false
    if ((this.sizes.get(rootA) ?? 0) < (this.sizes.get(rootB) ?? 0)) [rootA, rootB] = [rootB, rootA]
    this.parents.set(rootB, rootA)
    this.sizes.set(rootA, (this.sizes.get(rootA) ?? 0) + (this.sizes.get(rootB) ?? 0))
    return true
  }

  groups(ids: string[]) {
    const groups = new Map<string, string[]>()
    for (const id of ids) {
      const root = this.find(id)
      const members = groups.get(root)
      if (members) members.push(id)
      else groups.set(root, [id])
    }
    return [...groups.values()]
  }
}
