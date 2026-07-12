import test from 'node:test';
import assert from 'node:assert/strict';

import { calculatePropagationCost } from '../src/pc.mjs';

for (const [name, graph, expectedPairs] of [
  ['isolated nodes', { a: [], b: [] }, 2],
  ['one-way chain', { a: ['b'], b: [] }, 3],
  ['cycle', { a: ['b'], b: ['a'] }, 4],
]) {
  test(`${name} reaches ${expectedPairs} of four ordered pairs`, () => {
    const result = calculatePropagationCost(graph);

    assert.equal(result.reachablePairs, expectedPairs);
    assert.equal(result.possiblePairs, 4);
    assert.equal(result.value, expectedPairs / 4);
  });
}
