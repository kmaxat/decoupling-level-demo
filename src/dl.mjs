export function calculateDecouplingLevel(modules) {
  const totalFiles = modules.reduce((sum, module) => sum + module.files.length, 0);
  const lastLayer = Math.max(0, ...modules.map((module) => module.layer));

  if (totalFiles === 0) {
    return { value: 0, contributions: [] };
  }

  const contributions = modules.map((module) => {
    const share = module.files.length / totalFiles;
    let factor;

    if (module.layer < lastLayer) {
      factor = module.filesBelow === 0
        ? 0
        : 1 - module.dependents.size / module.filesBelow;
    } else {
      factor = module.files.length <= 5
        ? 1
        : Math.log(5) / Math.log(module.files.length);
    }

    return {
      files: [...module.files],
      factor,
      value: share * factor,
    };
  });

  return {
    value: contributions.reduce((sum, contribution) => sum + contribution.value, 0),
    contributions,
  };
}

export function calculateGraphDecouplingLevel(input) {
  const graph = input instanceof Map ? input : normalizeGraph(input);
  const hierarchy = buildModules(graph);
  return {
    ...calculateDecouplingLevel(hierarchy.modules),
    ...hierarchy,
  };
}
import { buildModules, normalizeGraph } from './graph.mjs';
