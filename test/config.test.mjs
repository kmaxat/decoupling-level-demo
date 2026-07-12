import test from 'node:test';
import assert from 'node:assert/strict';

import { validateConfig } from '../src/config.mjs';

const sha = '0123456789abcdef0123456789abcdef01234567';

test('accepts immutable upstream commits and local fixtures', () => {
  assert.doesNotThrow(() => validateConfig([
    { name: 'remote', repo: 'https://example.com/repo.git', commit: sha, release: 'v1', source: 'src' },
    { name: 'local', local: 'fixtures/example', release: 'fixture', source: '.' },
  ]));
});

test('rejects a mutable ref in the commit field', () => {
  assert.throws(() => validateConfig([
    { name: 'remote', repo: 'https://example.com/repo.git', commit: 'main', source: 'src' },
  ]), /40-character commit SHA/);
});

test('rejects duplicate names', () => {
  assert.throws(() => validateConfig([
    { name: 'same', local: 'fixtures/a', source: '.' },
    { name: 'same', local: 'fixtures/b', source: '.' },
  ]), /duplicate name/);
});

test('rejects missing source boundaries', () => {
  assert.throws(() => validateConfig([
    { name: 'remote', repo: 'https://example.com/repo.git', commit: sha },
  ]), /source boundary/);
});
