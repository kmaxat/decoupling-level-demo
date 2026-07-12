import { bigSpender } from './pricing.js';
import { round } from './utils.js';
export const applyDiscount = (price) => price <= 0
  ? { ok: false, value: 0 }
  : { ok: true, value: round(price * (bigSpender() ? 0.8 : 0.9)) };
