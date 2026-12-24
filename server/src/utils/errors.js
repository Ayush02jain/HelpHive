export class AppError extends Error {
  constructor(status, code, message, details = []) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function validationError(message = "Invalid input", details = []) {
  return new AppError(400, "VALIDATION_ERROR", message, details);
}

export function invalidIdError(message = "Invalid identifier") {
  return new AppError(400, "INVALID_ID", message);
}

export function unauthenticatedError(message = "Authentication required") {
  return new AppError(401, "UNAUTHENTICATED", message);
}

export function invalidCredentialsError() {
  return new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password");
}

export function forbiddenError(message = "You do not have permission to perform this action") {
  return new AppError(403, "FORBIDDEN", message);
}

export function notFoundError(message = "Resource not found") {
  return new AppError(404, "NOT_FOUND", message);
}

export function conflictError(code = "ERRAND_STATE_CONFLICT", message = "This request has already changed. Refresh and try again.") {
  return new AppError(409, code, message);
}
