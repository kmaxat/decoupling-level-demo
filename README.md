# decoupling-level-demo

Reproducible companion to [Decoupling Level: Measuring How Replaceable Your
Modules Are](https://kmaxat.com/blog/decoupling-level.html).

This repository implements an import-graph approximation of Decoupling Level
(DL), the architectural maintenance-complexity metric introduced by Mo, Cai,
Kazman, Xiao, and Feng at ICSE 2016. It also calculates propagation cost from
the same graphs.

## Reproduce the experiment

Node.js 22 or newer and Git are required.

```sh
npm ci
npm test
node analyze.mjs
```

The analysis fetches the exact 40-character commits in `repos.json`, runs Madge
over each listed source boundary, and rewrites:

- `results/graphs/<name>.json`: normalized import graphs;
- `results/results.json`: commits, boundaries, file/module/layer counts, DL, and
  propagation cost;
- terminal output like the checked-in `results/run.txt`.

Use `node analyze.mjs --only eslint` to run one target. Add another immutable
repository entry to `repos.json` to measure a different codebase.

## What the implementation does

An edge `A → B` means that file A imports file B. The implementation:

1. condenses each strongly connected component into one graph module;
2. places dependencies in upper layers and importers in successively lower
   layers;
3. scores an upper-layer module by the share of files below it that remain
   independent of it;
4. gives bottom-layer modules of at most five files full credit and discounts
   larger modules by `log(5) / log(module size)`;
5. weights each contribution by the module's share of all files.

The test suite reproduces the paper's illustrative 100-file series: 25 modules
of four files score 100%, four modules of 25 score 50%, two modules of 50 score
41% after rounding, and one module of 100 scores 35%.

## Results

| Codebase | Release | Files | Modules | Layers | DL | Propagation cost |
|---|---|---:|---:|---:|---:|---:|
| moment | 2.30.1 | 446 | 428 | 16 | 75.72% | 20.59% |
| chalk | v5.4.1 | 10 | 10 | 3 | 70.00% | 19.00% |
| eslint | v9.0.0 | 378 | 378 | 14 | 63.91% | 4.75% |
| axios | v1.10.0 | 61 | 61 | 12 | 62.23% | 13.33% |
| fastify | v5.4.0 | 28 | 28 | 5 | 61.17% | 17.09% |
| redux | v5.0.1 | 17 | 17 | 6 | 48.96% | 22.84% |
| vue runtime-core | v3.5.13 | 65 | 4 | 2 | 37.20% | 95.46% |
| express | v5.1.0 | 6 | 6 | 3 | 33.33% | 38.89% |
| mmi-demo broken | main@32816c7 | 8 | 5 | 4 | 12.50% | 57.81% |
| mmi-demo fixed | main@32816c7 | 8 | 8 | 5 | 12.50% | 46.88% |
| webpack | v5.99.9 | 620 | 209 | 9 | 4.06% | 66.11% |

## Limits

This is not an open-source reproduction of DV8. The paper and commercial tool
use richer class-level dependency extraction and an unpublished clustering
implementation. Here, Madge sees static JavaScript and TypeScript imports, so it
misses dependency injection, event wiring, and some dynamic imports. Treating
each condensed component as a module is a documented approximation necessitated
by the papers' ambiguity about within-layer grouping.

Absolute values therefore cannot be compared directly with values reported by
DV8 or the ICSE paper. Results also depend on the chosen source boundary. In
particular, Vue runtime-core is one cohesive package inside a larger monorepo,
not a whole application.

The equal 12.50% scores for the MMI fixtures are a real negative result. Breaking
their cycles changes component and layer counts, but under this approximation a
single bottom-layer file supplies all credited DL in both graphs. The harness
records this instead of forcing the expected ordering.

## Source

The metric is based on:

> Mo, R., Cai, Y., Kazman, R., Xiao, L., & Feng, Q. (2016). “Decoupling Level: A
> New Metric for Architectural Maintenance Complexity.” ICSE 2016.

Licensed under the MIT License.
