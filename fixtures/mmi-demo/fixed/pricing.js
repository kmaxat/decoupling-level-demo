import { toCents } from './money.js';
import { discountFor } from './discount.js';
import { taxFor } from './tax.js';
import { InvalidItemError } from './errors.js';
export function priceLine(item, isBigSpender = false) {
  if (!item || !item.name) throw new InvalidItemError('name');
  const base = toCents(item.price);
  const net = base - discountFor(base, isBigSpender);
  return net + taxFor(net, item.region || 'NL');
}
