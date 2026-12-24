import { AppError } from "../utils/errors.js";

export function apiNotFoundHandler(req, res) {
  res.status(404).json({
    error: {
      code: "NOT_FOUND",
      message: "Endpoint not found",
    },
  });
}

export function errorHandler(err, req, res, _next) {
  if (err instanceof AppError) {
    const payload = {
      code: err.code,
      message: err.message,
    };
    if (err.details && err.details.length > 0) {
      payload.details = err.details;
    }
    return res.status(err.status).json({ error: payload });
  }

  // Express JSON body too large
  if (err?.type === "entity.too.large" || err?.status === 413) {
    return res.status(413).json({
      error: {
        code: "PAYLOAD_TOO_LARGE",
        message: "Request payload exceeds the 100 KB limit",
      },
    });
  }

  // Malformed JSON
  if (err?.type === "entity.parse.failed" || (err instanceof SyntaxError && err?.status === 400)) {
    return res.status(400).json({
      error: {
        code: "VALIDATION_ERROR",
        message: "Malformed JSON request body",
      },
    });
  }

  // MongoDB duplicate key
  if (err?.code === 11000) {
    return res.status(409).json({
      error: {
        code: "CONFLICT",
        message: "Resource already exists",
      },
    });
  }

  console.error(`[Error] ${req.method} ${req.path}:`, err?.message || "Unknown error");
  return res.status(500).json({
    error: {
      code: "INTERNAL_ERROR",
      message: "An unexpected error occurred",
    },
  });
}
