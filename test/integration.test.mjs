import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { graphFromDirectory } from '../src/analyze-repo.mjs';
import { analyzeGraph } from '../src/results.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('MMI fixtures expose the measured negative DL result', async () => {
  const brokenGraph = await graphFromDirectory(path.join(root, 'fixtures/mmi-demo/broken'));
  const fixedGraph = await graphFromDirectory(path.join(root, 'fixtures/mmi-demo/fixed'));
  const broken = analyzeGraph('mmi-demo-broken', brokenGraph, { release: 'fixture' });
  const fixed = analyzeGraph('mmi-demo-fixed', fixedGraph, { release: 'fixture' });

  assert.equal(broken.files, 8);
  assert.equal(fixed.files, 8);
  assert.equal(broken.modules, 5);
  assert.equal(fixed.modules, 8);
  assert.equal(broken.dl, 0.125);
  assert.equal(fixed.dl, 0.125);
  assert.equal(broken.pc, 0.578125);
  assert.equal(fixed.pc, 0.46875);
});
