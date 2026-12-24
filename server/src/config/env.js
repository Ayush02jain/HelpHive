import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

function requireEnv(name, fallback) {
  const val = process.env[name] ?? fallback;
  if (!val) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return val;
}

export function loadEnv() {
  const nodeEnv = process.env.NODE_ENV || "development";
  const isTest = nodeEnv === "test";
  const isProd = nodeEnv === "production";

  const jwtSecret = requireEnv(
    "JWT_SECRET",
    isTest ? "test-only-jwt-secret-at-least-32-characters-long" : undefined
  );

  if (isProd && jwtSecret.length < 32) {
    throw new Error("JWT_SECRET must be at least 32 characters in production");
  }

  return {
    nodeEnv,
    isProd,
    isTest,
    port: Number(process.env.PORT || 5000),
    mongodbUri: isTest
      ? process.env.MONGODB_TEST_URI || ""
      : requireEnv("MONGODB_URI"),
    jwtSecret,
    jwtIssuer: requireEnv("JWT_ISSUER", "helphive"),
    jwtAudience: requireEnv("JWT_AUDIENCE", "helphive-web"),
    clientOrigin: requireEnv("CLIENT_ORIGIN", "http://localhost:5173").replace(/\/$/, ""),
    allowSeed: process.env.ALLOW_SEED === "true",
    trustProxy: process.env.TRUST_PROXY === "true",
  };
}
