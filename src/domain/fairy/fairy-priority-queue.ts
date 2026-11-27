/** Deterministic min-heap; the caller provides its complete comparison order. */
export class FairyPriorityQueue<T> {
  constructor(private readonly compare: (a: T, b: T) => number) {}
  private readonly nodes: T[] = [];
  get length(): number {
    return this.nodes.length;
  }
  push(node: T): void {
    let index = this.nodes.length;
    this.nodes.push(node);
    while (index > 0) {
      const parent = Math.floor((index - 1) / 2);
      if (this.compare(this.nodes[parent], node) <= 0) break;
      this.nodes[index] = this.nodes[parent];
      index = parent;
    }
    this.nodes[index] = node;
  }
  pop(): T | undefined {
    const first = this.nodes[0];
    const last = this.nodes.pop();
    if (last === undefined || !this.nodes.length) return first;
    let index = 0;
    while (index * 2 + 1 < this.nodes.length) {
      let child = index * 2 + 1;
      if (
        child + 1 < this.nodes.length &&
        this.compare(this.nodes[child + 1], this.nodes[child]) < 0
      )
        child++;
      if (this.compare(last, this.nodes[child]) <= 0) break;
      this.nodes[index] = this.nodes[child];
      index = child;
    }
    this.nodes[index] = last;
    return first;
  }
}
