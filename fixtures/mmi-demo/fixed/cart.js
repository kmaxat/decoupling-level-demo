import { priceLine } from './pricing.js';
export function buildCart(items) {
  const lines = items.map((item) => ({ name: item.name, cents: priceLine(item) }));
  return { lines, totalCents: lines.reduce((sum, line) => sum + line.cents, 0) };
}
