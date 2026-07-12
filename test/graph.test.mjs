import test from 'node:test';
import assert from 'node:assert/strict';

import { buildModules, condenseGraph, normalizeGraph } from '../src/graph.mjs';

test('normalization adds imported nodes and sorts edges', () => {
  const graph = normalizeGraph({ z: ['b', 'a'], a: [] });

  assert.deepEqual([...graph.keys()], ['a', 'b', 'z']);
  assert.deepEqual([...graph.get('z')], ['a', 'b']);
});

test('strongly connected files condense into one component', () => {
  const condensed = condenseGraph(normalizeGraph({ a: ['b'], b: ['a'], c: ['a'] }));

  assert.deepEqual(condensed.components.map((component) => component.files), [['a', 'b'], ['c']]);
  assert.deepEqual([...condensed.components[1].dependencies], [0]);
});

test('dependencies occupy upper layers and importers lower layers', () => {
  const { modules } = buildModules(normalizeGraph({ a: ['b'], b: ['c'], c: [] }));
  const byFile = new Map(modules.map((module) => [module.files[0], module]));

  assert.equal(byFile.get('c').layer, 0);
  assert.equal(byFile.get('b').layer, 1);
  assert.equal(byFile.get('a').layer, 2);
  assert.deepEqual([...byFile.get('c').dependents], ['a', 'b']);
  assert.equal(byFile.get('c').filesBelow, 2);
});

test('branching dependents are counted once', () => {
  const { modules } = buildModules(normalizeGraph({ a: ['core'], b: ['core'], c: ['a', 'b'], core: [] }));
  const core = modules.find((module) => module.files.includes('core'));

  assert.deepEqual([...core.dependents], ['a', 'b', 'c']);
  assert.equal(core.filesBelow, 3);
});
