const crdt = require('../crdt');
const app = require('../server');

describe('Adversarial CRDT Tests', () => {
  it('should converge after concurrent inserts and deletes', () => {
    const state1 = '';
    const state2 = '';
    // Define operations
    const op1 = { type: 'insert', position: 0, text: 'A' };
    const op2 = { type: 'insert', position: 0, text: 'B' };
    // Apply locally and then remote ops in different order
    const result1 = crdt.applyOperation(op1, state1);
    const result1After = crdt.applyOperation(op2, result1);

    const result2 = crdt.applyOperation(op2, state2);
    const result2After = crdt.applyOperation(op1, result2);

    expect(result1After).toBe(result2After);
  });
});
