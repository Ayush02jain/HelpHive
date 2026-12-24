import { AppError } from "../utils/errors.js";

const UNSAFE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export function requireAllowedOrigin(req, res, next) {
  if (!UNSAFE_METHODS.has(req.method)) {
    return next();
  }

  const origin = req.get("origin");
  const allowedOrigin = req.app.locals.env.clientOrigin;

  if (!origin || origin !== allowedOrigin) {
    return next(
      new AppError(403, "INVALID_ORIGIN", "Request origin is not allowed")
    );
  }

  return next();
}
