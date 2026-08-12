import { ERRORS } from './error.codes.js';
import { STATUS } from './status.codes.js';

export class AppError extends Error {
  constructor(message, code = ERRORS.INTERNAL_ERROR, statusCode = STATUS.INTERNAL_SERVER_ERROR) {
    super(message);
    this.code = code;
    this.statusCode = statusCode;
  }
}
