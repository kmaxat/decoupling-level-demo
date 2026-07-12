import { validItem } from './model.js';
import { priceOf } from './pricing.js';
import { formatItem } from './format.js';
export const catalog = (item) => validItem(item) ? formatItem(item, priceOf(item)) : '';
