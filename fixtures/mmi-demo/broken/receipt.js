import { cartCents, addItem } from './cart.js';
import { priceItem } from './pricing.js';
import { compute_tax } from './tax.js';
import { formatMoney, log } from './utils.js';
import { money } from './format.js';
export function receipt(cart) {
  cart.forEach(addItem);
  const total = cartCents() / 100;
  log(`total ${formatMoney(total)}`);
  return { total: formatMoney(total), alt: money({ price: total }), tax: compute_tax('NL', total), sampleLine: priceItem(cart[0] || { name: 'x', price: 0 }) };
}
