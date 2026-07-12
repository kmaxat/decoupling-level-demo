export function validateConfig(config) {
  if (!Array.isArray(config) || config.length === 0) {
    throw new Error('configuration must be a non-empty array');
  }

  const names = new Set();
  for (const entry of config) {
    if (!entry.name) throw new Error('every entry requires a name');
    if (names.has(entry.name)) throw new Error(`duplicate name: ${entry.name}`);
    names.add(entry.name);
    if (!entry.source) throw new Error(`${entry.name} requires a source boundary`);

    const isLocal = typeof entry.local === 'string';
    const isRemote = typeof entry.repo === 'string';
    if (isLocal === isRemote) {
      throw new Error(`${entry.name} must define exactly one of local or repo`);
    }
    if (isRemote && !/^[0-9a-f]{40}$/i.test(entry.commit ?? '')) {
      throw new Error(`${entry.name} requires a 40-character commit SHA`);
    }
  }

  return config;
}
