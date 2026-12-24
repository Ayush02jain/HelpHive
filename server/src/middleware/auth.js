import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { unauthenticatedError, forbiddenError } from "../utils/errors.js";

export const SESSION_COOKIE_NAME = "helphive_session";

export async function requireAuth(req, _res, next) {
  try {
    const token = req.cookies?.[SESSION_COOKIE_NAME];
    if (!token) {
      return next(unauthenticatedError());
    }

    const { jwtSecret, jwtIssuer, jwtAudience } = req.app.locals.env;
    const payload = jwt.verify(token, jwtSecret, {
      algorithms: ["HS256"],
      issuer: jwtIssuer,
      audience: jwtAudience,
    });

    if (!payload?.sub) {
      return next(unauthenticatedError());
    }

    const user = await User.findById(payload.sub);
    if (!user) {
      return next(unauthenticatedError());
    }

    req.user = user;
    req.tokenExp = payload.exp;
    return next();
  } catch {
    return next(unauthenticatedError("Session expired or invalid"));
  }
}

export function requireAdmin(req, _res, next) {
  if (!req.user || req.user.role !== "ADMIN") {
    return next(forbiddenError("Admin access required"));
  }
  return next();
}
