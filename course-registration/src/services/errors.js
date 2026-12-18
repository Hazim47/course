// Error type shared by the services. `code` is a stable machine-readable value,
// `message` is user-facing Arabic text, and `fields` carries server-side field errors.
export class AppError extends Error {
  constructor(code, message, fields) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.fields = fields;
  }
}
