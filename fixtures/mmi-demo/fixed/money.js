export const toCents = (dollars) => Math.round(dollars * 100);
export const format = (cents) => `$${(cents / 100).toFixed(2)}`;
