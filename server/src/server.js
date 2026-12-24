import http from "node:http";
import { loadEnv } from "./config/env.js";
import { connectDB, disconnectDB } from "./config/db.js";
import { createApp } from "./app.js";
import { initSocketServer } from "./sockets/index.js";

async function main() {
  const env = loadEnv();
  await connectDB(env.mongodbUri);
  console.log("[HelpHive] Connected to MongoDB");

  const app = createApp({ env });
  const server = http.createServer(app);
  const socketPublisher = initSocketServer(server, env);
  app.locals.socketPublisher = socketPublisher;

  server.listen(env.port, "0.0.0.0", () => {
    console.log(`[HelpHive] Server listening on http://0.0.0.0:${env.port} (${env.nodeEnv})`);
  });

  const shutdown = async (signal) => {
    console.log(`[HelpHive] Received ${signal}, shutting down...`);
    socketPublisher.io.close();
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

main().catch((err) => {
  console.error("[HelpHive] Fatal startup error:", err);
  process.exit(1);
});
