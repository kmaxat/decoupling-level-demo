import test from 'node:test';
import assert from 'node:assert/strict';

import { calculateDecouplingLevel } from '../src/dl.mjs';

function independentModules(count, size) {
  return Array.from({ length: count }, (_, moduleIndex) => ({
    files: Array.from({ length: size }, (_, fileIndex) =>
      `module-${moduleIndex}/file-${fileIndex}.js`),
    layer: 0,
    dependents: new Set(),
    filesBelow: 0,
  }));
}

for (const [count, size, expected] of [
  [25, 4, 100],
  [4, 25, 50],
  [2, 50, 41],
  [1, 100, 35],
]) {
  test(`${count} independent modules of ${size} files score ${expected}%`, () => {
    const { value } = calculateDecouplingLevel(independentModules(count, size));

    assert.equal(Math.round(value * 100), expected);
  });
}
