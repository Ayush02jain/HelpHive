import { validationError, invalidIdError } from "../utils/errors.js";

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

export function validateObjectId(paramName = "id") {
  return (req, _res, next) => {
    const val = req.params[paramName];
    if (!val || !OBJECT_ID_REGEX.test(val)) {
      return next(invalidIdError(`Invalid ${paramName}`));
    }
    return next();
  };
}

function formatZodIssues(issues) {
  return issues.map((issue) => ({
    field: issue.path.join(".") || "body",
    message: issue.message,
  }));
}

export function validateBody(schema) {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return next(
        validationError("Validation failed", formatZodIssues(parsed.error.issues))
      );
    }
    req.validatedBody = parsed.data;
    return next();
  };
}

export function validateQuery(schema) {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req.query ?? {});
    if (!parsed.success) {
      return next(
        validationError("Invalid query parameters", formatZodIssues(parsed.error.issues))
      );
    }
    req.validatedQuery = parsed.data;
    return next();
  };
}
