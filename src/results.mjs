function stable(value) {
  if (value instanceof Set) return [...value].sort().map(stable);
  if (Array.isArray(value)) {
    const items = value.map(stable);
    if (items.every((item) => typeof item !== 'object' || item === null)) return items.sort();
    if (items.every((item) => item && typeof item.name === 'string')) {
      return items.sort((left, right) => left.name.localeCompare(right.name));
    }
    return items;
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.keys(value).sort().map((key) => [key, stable(value[key])]),
    );
  }
  return value;
}

export function serializeResults(results) {
  return `${JSON.stringify(stable(results), null, 2)}\n`;
}

export function analyzeGraph(name, graph, metadata = {}) {
  const dl = calculateGraphDecouplingLevel(graph);
  const pc = calculatePropagationCost(graph);
  return {
    name,
    ...metadata,
    files: dl.totalFiles,
    modules: dl.modules.length,
    layers: dl.lastLayer + (dl.totalFiles === 0 ? 0 : 1),
    dl: dl.value,
    pc: pc.value,
    graph,
  };
}
import { calculateGraphDecouplingLevel } from './dl.mjs';
import { calculatePropagationCost } from './pc.mjs';
