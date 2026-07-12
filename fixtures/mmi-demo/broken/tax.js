import { COUNTRIES } from './utils.js';
export const compute_tax = (country, amount) => COUNTRIES[country] === undefined ? 0 : amount * COUNTRIES[country];
