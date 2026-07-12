import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { graphFromDirectory } from './src/analyze-repo.mjs';
import { validateConfig } from './src/config.mjs';
import { analyzeGraph, serializeResults } from './src/results.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const cacheDir = path.join(root, '.cache');
const graphsDir = path.join(root, 'results', 'graphs');
const config = validateConfig(JSON.parse(readFileSync(path.join(root, 'repos.json'), 'utf8')));
const onlyIndex = process.argv.indexOf('--only');
const only = onlyIndex === -1 ? null : process.argv[onlyIndex + 1];
const selected = only ? config.filter(({ name }) => name === only) : config;

if (selected.length === 0) throw new Error(`unknown target: ${only}`);
mkdirSync(cacheDir, { recursive: true });
mkdirSync(graphsDir, { recursive: true });

function git(args, cwd = root) {
  return execFileSync('git', args, { cwd, stdio: ['ignore', 'pipe', 'inherit'] })
    .toString().trim();
}

function checkout(target) {
  if (target.local) return path.join(root, target.local);
  const directory = path.join(cacheDir, target.name);
  if (!existsSync(path.join(directory, '.git'))) {
    mkdirSync(directory, { recursive: true });
    git(['init', '--quiet'], directory);
    git(['remote', 'add', 'origin', target.repo], directory);
  }
  git(['fetch', '--quiet', '--depth', '1', 'origin', target.commit], directory);
  git(['-c', 'advice.detachedHead=false', 'checkout', '--quiet', '--detach', 'FETCH_HEAD'], directory);
  const actual = git(['rev-parse', 'HEAD'], directory);
  if (actual !== target.commit) throw new Error(`${target.name}: expected ${target.commit}, got ${actual}`);
  return directory;
}

const results = [];
for (const target of selected) {
  process.stderr.write(`madge ${target.name} (${target.source})\n`);
  try {
    const checkoutRoot = checkout(target);
    const graph = await graphFromDirectory(path.join(checkoutRoot, target.source), target);
    const measured = analyzeGraph(target.name, graph, {
      release: target.release,
      commit: target.commit ?? 'local',
      source: target.source,
      edges: Object.values(graph).reduce((sum, dependencies) => sum + dependencies.length, 0),
    });
    const { graph: ignored, ...result } = measured;
    results.push(result);
    writeFileSync(path.join(graphsDir, `${target.name}.json`), serializeResults(graph));
    process.stderr.write(
      `  files=${result.files} modules=${result.modules} layers=${result.layers} `
      + `dl=${(result.dl * 100).toFixed(2)}% pc=${(result.pc * 100).toFixed(2)}%\n`,
    );
  } catch (error) {
    process.stderr.write(`FAILED ${target.name}: ${error.message}\n`);
    process.exitCode = 1;
  }
}

if (process.exitCode) throw new Error('analysis failed; no aggregate results written');
results.sort((left, right) => right.dl - left.dl || left.name.localeCompare(right.name));
const output = serializeResults(results);
writeFileSync(path.join(root, 'results', 'results.json'), output);
process.stdout.write(output);
