import "./config/env.js";
import express from "express";
import cors from "cors";

import { env } from "./config/env.js";

const app = express();

// basic configurations
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));

app.use(
  cors({
    origin: env.corsOrigin,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "options"],
    allowedHeaders: ["Authorization", "Content-Type"],
  }),
);

// imports
import authRouter from "./routes/auth.route.js";
import healthCheckRouter from "./routes/healthCheck.route.js";
import matchRouter from "./routes/match.route.js";
import { errorHandler } from "./middlewares/error.middleware.js";

app.use("/api", healthCheckRouter);
app.use("/api/auth", authRouter);
app.use("/api/matches", matchRouter);

// Error handling middleware - MUST BE LAST
app.use(errorHandler);

export default app;
