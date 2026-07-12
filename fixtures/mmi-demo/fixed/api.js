import { catalog } from './catalog.js';
import { search } from './search.js';
export const api = (item) => search(catalog, item);
