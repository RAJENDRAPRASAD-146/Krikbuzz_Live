import express from "express";
import cors from "cors";

const app = express();

// basic configurations
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));

app.use(
  cors({
    origin: process.env.CORS_ORIGIN?.split(",") || "http://localhost:5273",
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "options"],
    allowedHeaders: ["Authorization", "Content-Type"],
  }),
);

// imports
import healthCheckRouter from "./routes/healthCheck.route.js";

app.use("/api/healthCheck", healthCheckRouter);

export default app;
