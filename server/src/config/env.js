import dotenv from "dotenv";

dotenv.config({
  path: new URL("../../.env", import.meta.url),
});

export const env = {
  port: Number(process.env.PORT) || 3000,
  corsOrigin: (
    process.env.CORS_ORIGIN || "http://localhost:5173"
  )
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
};