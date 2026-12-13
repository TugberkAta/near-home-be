/* eslint-disable max-classes-per-file */

// handleAPIError answers 404
class NotFoundError extends Error {}

// handleAPIError answers 409 with the code, so clients can explain the refusal
class ConflictError extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}

module.exports = { ConflictError, NotFoundError };
