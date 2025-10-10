const RGA = require('../src/crdt/rga');


test('simple convergence in-memory', () => {
const a = new RGA(), b = new RGA(), c = new RGA();
const ops = [];
ops.push(a.insertSegment('HEAD', 'A'));
ops.push(b.insertSegment('HEAD', 'B'));
ops.push(c.insertSegment('HEAD', 'C'));
// random delivery
ops.sort(() => Math.random() - 0.5);
ops.forEach(op => { a.applyOp(op); b.applyOp(op); c.applyOp(op); });
expect(a.visible()).toEqual(b.visible());
expect(b.visible()).toEqual(c.visible());
});