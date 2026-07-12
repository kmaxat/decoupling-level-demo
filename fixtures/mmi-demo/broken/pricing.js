import { cartCents } from './cart.js';
import { applyDiscount } from './discount.js';
import { calcTax } from './utils.js';
export function priceItem(item) {
  const discount = applyDiscount(item.price);
  const price = discount.ok ? discount.value : item.price;
  return price + calcTax(price, item.country || 'NL');
}
export const bigSpender = () => cartCents() > 10000;
