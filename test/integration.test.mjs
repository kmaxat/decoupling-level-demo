import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { graphFromDirectory } from '../src/analyze-repo.mjs';
import { analyzeGraph } from '../src/results.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('fixed MMI fixture has eight files and higher DL than broken', async () => {
  const brokenGraph = await graphFromDirectory(path.join(root, 'fixtures/mmi-demo/broken'));
  const fixedGraph = await graphFromDirectory(path.join(root, 'fixtures/mmi-demo/fixed'));
  const broken = analyzeGraph('mmi-demo-broken', brokenGraph, { release: 'fixture' });
  const fixed = analyzeGraph('mmi-demo-fixed', fixedGraph, { release: 'fixture' });

  assert.equal(broken.files, 8);
  assert.equal(fixed.files, 8);
  assert.ok(fixed.dl > broken.dl);
});
