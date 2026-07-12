export function normalizeGraph(input) {
  const nodes = new Set(Object.keys(input));
  for (const dependencies of Object.values(input)) {
    for (const dependency of dependencies) nodes.add(dependency);
  }

  return new Map([...nodes].sort().map((node) => [
    node,
    new Set([...(input[node] ?? [])].sort()),
  ]));
}

export function condenseGraph(graph) {
  let nextIndex = 0;
  const indices = new Map();
  const lowLinks = new Map();
  const stack = [];
  const onStack = new Set();
  const found = [];

  function visit(node) {
    indices.set(node, nextIndex);
    lowLinks.set(node, nextIndex);
    nextIndex += 1;
    stack.push(node);
    onStack.add(node);

    for (const dependency of graph.get(node)) {
      if (!indices.has(dependency)) {
        visit(dependency);
        lowLinks.set(node, Math.min(lowLinks.get(node), lowLinks.get(dependency)));
      } else if (onStack.has(dependency)) {
        lowLinks.set(node, Math.min(lowLinks.get(node), indices.get(dependency)));
      }
    }

    if (lowLinks.get(node) === indices.get(node)) {
      const files = [];
      let current;
      do {
        current = stack.pop();
        onStack.delete(current);
        files.push(current);
      } while (current !== node);
      found.push(files.sort());
    }
  }

  for (const node of graph.keys()) {
    if (!indices.has(node)) visit(node);
  }

  const sortedComponents = found.sort((left, right) => left[0].localeCompare(right[0]));
  const componentByFile = new Map();
  sortedComponents.forEach((files, id) => {
    for (const file of files) componentByFile.set(file, id);
  });

  const components = sortedComponents.map((files, id) => {
    const dependencies = new Set();
    for (const file of files) {
      for (const dependency of graph.get(file)) {
        const dependencyId = componentByFile.get(dependency);
        if (dependencyId !== id) dependencies.add(dependencyId);
      }
    }
    return { id, files, dependencies: new Set([...dependencies].sort((a, b) => a - b)) };
  });

  return { components, componentByFile };
}

export function buildModules(graph) {
  const { components } = condenseGraph(graph);
  const layerMemo = new Map();

  function layerOf(id) {
    if (layerMemo.has(id)) return layerMemo.get(id);
    const dependencies = components[id].dependencies;
    const layer = dependencies.size === 0
      ? 0
      : 1 + Math.max(...[...dependencies].map(layerOf));
    layerMemo.set(id, layer);
    return layer;
  }

  const reverse = new Map(components.map(({ id }) => [id, new Set()]));
  for (const component of components) {
    for (const dependency of component.dependencies) reverse.get(dependency).add(component.id);
  }

  function dependentComponentIds(id) {
    const visited = new Set();
    const pending = [...reverse.get(id)];
    while (pending.length > 0) {
      const current = pending.pop();
      if (visited.has(current)) continue;
      visited.add(current);
      pending.push(...reverse.get(current));
    }
    return [...visited].sort((a, b) => a - b);
  }

  const layers = new Map(components.map(({ id }) => [id, layerOf(id)]));
  const modules = components.map((component) => {
    const layer = layers.get(component.id);
    const dependents = dependentComponentIds(component.id)
      .flatMap((id) => components[id].files)
      .sort();
    const filesBelow = components
      .filter(({ id }) => layers.get(id) > layer)
      .reduce((sum, { files }) => sum + files.length, 0);

    return {
      id: component.id,
      files: component.files,
      dependencies: component.dependencies,
      layer,
      dependents: new Set(dependents),
      filesBelow,
    };
  });

  return {
    modules,
    totalFiles: graph.size,
    lastLayer: Math.max(0, ...modules.map(({ layer }) => layer)),
  };
}
