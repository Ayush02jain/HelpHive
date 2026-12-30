import { Server } from "socket.io";
import cookie from "cookie";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { SESSION_COOKIE_NAME } from "../middleware/auth.js";

function parseCookies(cookieHeader) {
  if (!cookieHeader) return {};
  return cookie.parse(cookieHeader);
}

export function initSocketServer(httpServer, env) {
  const io = new Server(httpServer, {
    path: "/socket.io",
    allowRequest: (req, callback) => {
      const origin = req.headers.origin;
      if (origin) {
        return origin === env.clientOrigin
          ? callback(null, true)
          : callback("Origin not allowed", false);
      }

      // Browsers always send Origin on WebSocket upgrades; reject if missing
      if (req.headers.upgrade?.toLowerCase() === "websocket") {
        return callback("Origin required for WebSocket", false);
      }

      // Same-origin GET polling requests omit Origin; validate Referer if present
      const referer = req.headers.referer;
      if (referer && !referer.startsWith(`${env.clientOrigin}/`) && referer !== env.clientOrigin) {
        return callback("Referer not allowed", false);
      }

      return callback(null, true);
    },
  });

  io.use(async (socket, next) => {
    try {
      const cookies = parseCookies(socket.request.headers.cookie);
      const token = cookies[SESSION_COOKIE_NAME];
      if (!token) {
        return next(new Error("Authentication required"));
      }

      const payload = jwt.verify(token, env.jwtSecret, {
        algorithms: ["HS256"],
        issuer: env.jwtIssuer,
        audience: env.jwtAudience,
      });

      if (!payload?.sub) {
        return next(new Error("Invalid token"));
      }

      const user = await User.findById(payload.sub).lean();
      if (!user) {
        return next(new Error("User not found"));
      }

      socket.data.userId = String(user._id);
      socket.data.communityId = user.communityId;
      socket.data.tokenExp = payload.exp;
      return next();
    } catch {
      return next(new Error("Authentication failed"));
    }
  });

  io.on("connection", (socket) => {
    const { userId, communityId, tokenExp } = socket.data;
    socket.join(`community:${communityId}`);
    socket.join(`user:${userId}`);

    let expiryTimer = null;
    if (tokenExp) {
      const msUntilExpiry = tokenExp * 1000 - Date.now();
      if (msUntilExpiry <= 0) {
        socket.disconnect(true);
        return;
      }
      // Cap setTimeout to 24h max safe delay
      const delay = Math.min(msUntilExpiry, 24 * 60 * 60 * 1000);
      expiryTimer = setTimeout(() => {
        socket.disconnect(true);
      }, delay);
    }

    socket.on("disconnect", () => {
      if (expiryTimer) clearTimeout(expiryTimer);
    });
  });

  return {
    io,
    emitBoardInvalidate(communityId) {
      io.to(`community:${communityId}`).emit("board:invalidate", {});
    },
    emitErrandUpdated(userIds, payload) {
      for (const id of userIds) {
        io.to(`user:${id}`).emit("errand:updated", payload);
      }
    },
    emitProfileUpdated(userId, payload) {
      io.to(`user:${userId}`).emit("profile:updated", payload);
    },
    disconnectUserByToken(token) {
      try {
        const payload = jwt.verify(token, env.jwtSecret, {
          algorithms: ["HS256"],
          issuer: env.jwtIssuer,
          audience: env.jwtAudience,
        });
        if (payload?.sub) {
          io.in(`user:${payload.sub}`).disconnectSockets(true);
        }
      } catch {
        // Ignore invalid/expired token on logout
      }
    },
  };
}
