import { validateItem } from './validation.js';
export const loadPricing = (item) => validateItem(item) ? item.price : 0;
