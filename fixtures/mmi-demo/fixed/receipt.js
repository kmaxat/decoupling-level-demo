import { buildCart } from './cart.js';
import { format } from './money.js';
export function buildReceipt(items) {
  const cart = buildCart(items);
  return { lines: cart.lines.map((line) => ({ name: line.name, price: format(line.cents) })), total: format(cart.totalCents) };
}
