import { normalizeGraph } from './graph.mjs';

export function calculatePropagationCost(input) {
  const graph = input instanceof Map ? input : normalizeGraph(input);
  let reachablePairs = 0;

  for (const start of graph.keys()) {
    const reached = new Set([start]);
    const pending = [...graph.get(start)];
    while (pending.length > 0) {
      const current = pending.pop();
      if (reached.has(current)) continue;
      reached.add(current);
      pending.push(...graph.get(current));
    }
    reachablePairs += reached.size;
  }

  const possiblePairs = graph.size ** 2;
  return {
    value: possiblePairs === 0 ? 0 : reachablePairs / possiblePairs,
    reachablePairs,
    possiblePairs,
  };
}
