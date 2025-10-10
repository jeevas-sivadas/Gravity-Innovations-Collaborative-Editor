import { v4 as uuidv4 } from 'uuid';

class RGA {
  constructor() {
    this.nodes = new Map();
    this.applied = new Set();
    this.head = 'HEAD';

    // Initialize head node
    this.nodes.set(this.head, { id: this.head, value: null, tombstone: false, next: [] });
  }

  // Stable sort for consistency (lexicographical)
  _stableSort(list) {
    return list.sort();
  }

  // Apply an operation (insert or delete)
  applyOp(op) {
    if (this.applied.has(op.opId)) return;
    this.applied.add(op.opId);

    if (op.type === 'ins') {
      if (!this.nodes.has(op.prevId)) {
        // Create placeholder node for prevId if missing (could request more history)
        this.nodes.set(op.prevId, { id: op.prevId, value: null, tombstone: false, next: [] });
      }

      this.nodes.set(op.elemId, { id: op.elemId, value: op.value, tombstone: false, next: [] });

      const prev = this.nodes.get(op.prevId);
      prev.next.push(op.elemId);
      prev.next = this._stableSort(prev.next);
    } else if (op.type === 'del') {
      const node = this.nodes.get(op.elemId);
      if (node) node.tombstone = true;
      else this.nodes.set(op.elemId, { id: op.elemId, value: null, tombstone: true, next: [] });
    }
  }

  // Insert a new segment after `prevId`
  insertSegment(prevId, text) {
    const elemId = `${uuidv4()}`;
    const opId = `op:${elemId}`;
    const op = { type: 'ins', opId, elemId, prevId, value: text, ts: Date.now() };
    this.applyOp(op);
    return op;
  }

  // Delete element by elemId
  deleteElem(elemId) {
    const opId = `op:del:${elemId}:${Date.now()}`;
    const op = { type: 'del', opId, elemId, ts: Date.now() };
    this.applyOp(op);
    return op;
  }

  // Compute visible text (traverse structure)
  visible() {
    const out = [];
    const traverse = (id) => {
      const node = this.nodes.get(id);
      if (!node) return;
      if (node.value !== null && !node.tombstone) out.push(node.value);
      for (const nxt of node.next) traverse(nxt);
    };
    for (const id of this.nodes.get(this.head).next) traverse(id);
    return out.join('');
  }
}

export default RGA;
