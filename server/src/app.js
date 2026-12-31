import express from "express";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import path from "node:path";
import { fileURLToPath } from "node:url";
import fs from "node:fs";

import healthRoutes from "./routes/health.routes.js";
import communitiesRoutes from "./routes/communities.routes.js";
import authRoutes from "./routes/auth.routes.js";
import errandsRoutes from "./routes/errands.routes.js";
import usersRoutes from "./routes/users.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import { requireAllowedOrigin } from "./middleware/origin.js";
import { apiNotFoundHandler, errorHandler } from "./middleware/error.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp({ env, socketPublisher = null }) {
  const app = express();

  if (env.trustProxy) {
    app.set("trust proxy", 1);
  }

  app.locals.env = env;
  app.locals.socketPublisher = socketPublisher;

  app.use(
    helmet({
      contentSecurityPolicy: env.isProd
        ? {
            directives: {
              defaultSrc: ["'self'"],
              scriptSrc: ["'self'"],
              styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
              imgSrc: ["'self'", "data:"],
              connectSrc: ["'self'", "ws:", "wss:"],
              fontSrc: ["'self'", "data:", "https://fonts.gstatic.com"],
              objectSrc: ["'none'"],
              frameAncestors: ["'none'"],
            },
          }
        : false,
    })
  );

  app.use(cookieParser());
  app.use(express.json({ limit: "100kb" }));

  // API v1 routes
  const api = express.Router();
  api.use(requireAllowedOrigin);
  api.use("/health", healthRoutes);
  api.use("/communities", communitiesRoutes);
  api.use("/auth", authRoutes);
  api.use("/errands", errandsRoutes);
  api.use("/users", usersRoutes);
  api.use("/admin", adminRoutes);
  api.use(apiNotFoundHandler);

  app.use("/api/v1", api);

  // Production static SPA serving (single origin)
  if (env.isProd) {
    const clientDistPath = path.resolve(__dirname, "../../client/dist");
    if (fs.existsSync(clientDistPath)) {
      app.use(express.static(clientDistPath));
      app.get("/{*splat}", (req, res, next) => {
        if (req.path.startsWith("/api") || req.path.startsWith("/socket.io")) {
          return next();
        }
        res.sendFile(path.join(clientDistPath, "index.html"));
      });
    }
  }

  app.use(errorHandler);
  return app;
}
