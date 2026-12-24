import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { conflictError, invalidCredentialsError } from "../utils/errors.js";
import { toMeDTO } from "../utils/dto.js";

const BCRYPT_ROUNDS = 12;
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

export function getSessionCookieOptions(env) {
  return {
    httpOnly: true,
    sameSite: "strict",
    secure: env.isProd,
    path: "/",
    maxAge: SESSION_TTL_MS,
  };
}

export function getClearCookieOptions(env) {
  return {
    httpOnly: true,
    sameSite: "strict",
    secure: env.isProd,
    path: "/",
  };
}

export function signSessionToken(user, env) {
  return jwt.sign({ sub: String(user._id) }, env.jwtSecret, {
    algorithm: "HS256",
    expiresIn: "8h",
    issuer: env.jwtIssuer,
    audience: env.jwtAudience,
  });
}

export async function registerUser({ name, email, password, communityId }, env) {
  const existing = await User.findOne({ email }).lean();
  if (existing) {
    throw conflictError("EMAIL_EXISTS", "An account with this email already exists");
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  try {
    const user = await User.create({
      name,
      email,
      passwordHash,
      communityId,
      role: "MEMBER",
    });
    const token = signSessionToken(user, env);
    return { user: toMeDTO(user), token };
  } catch (err) {
    if (err?.code === 11000) {
      throw conflictError("EMAIL_EXISTS", "An account with this email already exists");
    }
    throw err;
  }
}

export async function loginUser({ email, password }, env) {
  const user = await User.findOne({ email }).select("+passwordHash");
  if (!user) {
    throw invalidCredentialsError();
  }

  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) {
    throw invalidCredentialsError();
  }

  const token = signSessionToken(user, env);
  return { user: toMeDTO(user), token };
}
