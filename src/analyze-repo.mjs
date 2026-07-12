import madge from 'madge';

export async function graphFromDirectory(directory, options = {}) {
  const analysis = await madge(directory, {
    baseDir: directory,
    fileExtensions: options.fileExtensions ?? ['js', 'mjs', 'cjs', 'ts', 'tsx', 'jsx'],
    excludeRegExp: options.excludeRegExp ?? [/\.test\.[cm]?[jt]sx?$/, /\.spec\.[cm]?[jt]sx?$/],
    tsConfig: options.tsConfig,
  });
  const graph = analysis.obj();
  return Object.fromEntries(
    Object.keys(graph).sort().map((file) => [file, [...graph[file]].sort()]),
  );
}
