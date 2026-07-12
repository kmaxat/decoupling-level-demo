import { loadPricing } from './pricing.js';
export const formatItem = (item) => `${item.name}: ${loadPricing(item)}`;
