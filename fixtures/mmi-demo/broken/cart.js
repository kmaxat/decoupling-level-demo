import { priceItem } from './pricing.js';
import { log, validateItem } from './utils.js';

const items = [];
export function addItem(item) {
  try { validateItem(item); } catch (error) { log(`bad item: ${error}`); return null; }
  items.push({ name: item.name, cents: Math.round(priceItem(item) * 100) });
  return items.length;
}
export const cartCents = () => items.reduce((sum, item) => sum + item.cents, 0);
export const reset = () => { items.length = 0; };
