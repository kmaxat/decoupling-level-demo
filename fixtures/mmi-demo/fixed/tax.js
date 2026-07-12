const RATES = { NL: 0.21, DE: 0.19, US: 0 };
export const taxFor = (cents, region) => Math.round(cents * (RATES[region] || 0));
