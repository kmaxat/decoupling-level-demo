export class InvalidItemError extends Error {
  constructor(field) { super(`invalid item: missing ${field}`); this.name = 'InvalidItemError'; }
}
