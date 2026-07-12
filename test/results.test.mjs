import test from 'node:test';
import assert from 'node:assert/strict';

import { serializeResults } from '../src/results.mjs';

test('serializes results and nested graph keys deterministically', () => {
  const serialized = serializeResults([
    { name: 'zeta', graph: { z: ['b', 'a'], a: [] } },
    { name: 'alpha', graph: { c: [], b: [] } },
  ]);

  assert.equal(serialized, `[
  {
    "graph": {
      "b": [],
      "c": []
    },
    "name": "alpha"
  },
  {
    "graph": {
      "a": [],
      "z": [
        "a",
        "b"
      ]
    },
    "name": "zeta"
  }
]
`);
});
