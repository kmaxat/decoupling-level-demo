import { money } from './format.js';
export const COUNTRIES = { NL: 0.21, DE: 0.19, US: 0 };
export const log = (message) => console.log(`[shop] ${message}`);
export const calcTax = (amount, country) => amount * (COUNTRIES[country] || 0);
export const formatMoney = (amount) => `$${amount.toFixed(2)}`;
export const round = (number) => Math.round(number * 100) / 100;
export function validateItem(item) {
  if (!item || !item.name) throw new Error('invalid item');
  return money(item);
}
