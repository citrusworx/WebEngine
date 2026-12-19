/** A uniqueness conflict the host maps to 409. */
export class ConflictError extends Error {
  readonly field: string;

  constructor(field: string) {
    super(`${field} is already taken`);
    this.name = "ConflictError";
    this.field = field;
  }
}
