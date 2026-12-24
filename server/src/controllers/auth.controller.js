import {
  registerUser,
  loginUser,
  getSessionCookieOptions,
  getClearCookieOptions,
} from "../services/auth.service.js";
import { SESSION_COOKIE_NAME } from "../middleware/auth.js";
import { toMeDTO } from "../utils/dto.js";

export async function registerHandler(req, res, next) {
  try {
    const env = req.app.locals.env;
    const { user, token } = await registerUser(req.validatedBody, env);
    res.cookie(SESSION_COOKIE_NAME, token, getSessionCookieOptions(env));
    res.status(201).json({ data: user });
  } catch (err) {
    next(err);
  }
}

export async function loginHandler(req, res, next) {
  try {
    const env = req.app.locals.env;
    const { user, token } = await loginUser(req.validatedBody, env);
    res.cookie(SESSION_COOKIE_NAME, token, getSessionCookieOptions(env));
    res.status(200).json({ data: user });
  } catch (err) {
    next(err);
  }
}

export async function logoutHandler(req, res) {
  const env = req.app.locals.env;
  res.clearCookie(SESSION_COOKIE_NAME, getClearCookieOptions(env));

  const socketPublisher = req.app.locals.socketPublisher;
  if (socketPublisher && req.cookies?.[SESSION_COOKIE_NAME]) {
    socketPublisher.disconnectUserByToken?.(req.cookies[SESSION_COOKIE_NAME]);
  }

  res.status(200).json({ data: { loggedOut: true } });
}

export async function meHandler(req, res) {
  res.status(200).json({ data: toMeDTO(req.user) });
}
