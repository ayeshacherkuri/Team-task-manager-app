const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const { env } = require("./config/env");
const authRoutes = require("./routes/auth");
const teamRoutes = require("./routes/teams");
const projectRoutes = require("./routes/projects");
const taskRoutes = require("./routes/tasks");
const adminRoutes = require("./routes/admin");
const { authRequired } = require("./middleware/auth");

function createCorsOptions() {
  // Railway often sits behind proxies and you may deploy frontend separately.
  // If CLIENT_ORIGIN is empty, allow all origins (NOT recommended for sensitive apps).
  if (!env.CLIENT_ORIGIN) return { origin: true, credentials: true };

  const allow = env.CLIENT_ORIGIN.split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return {
    origin(origin, cb) {
      // allow non-browser tools (no Origin)
      if (!origin) return cb(null, true);
      if (allow.includes(origin)) return cb(null, true);
      return cb(new Error("Not allowed by CORS"));
    },
    credentials: true,
  };
}

function createApp() {
  const app = express();

  app.set("trust proxy", 1);

  app.use(cors(createCorsOptions()));
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());

  app.get("/api/health", (req, res) => res.json({ ok: true, env: env.NODE_ENV }));
  app.use("/api/auth", authRoutes);
  app.use("/api/teams", authRequired, teamRoutes); // legacy alias -> projects
  app.use("/api/projects", authRequired, projectRoutes);
  app.use("/api/tasks", authRequired, taskRoutes);
  app.use("/api/admin", authRequired, adminRoutes);

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    const isZod = err && err.name === "ZodError";
    if (isZod) return res.status(400).json({ message: "Invalid input", issues: err.issues });

    const isCors = typeof err?.message === "string" && err.message.includes("CORS");
    if (isCors) return res.status(403).json({ message: "CORS blocked" });

    console.error(err);
    return res.status(500).json({ message: "Server error" });
  });

  return app;
}

module.exports = { createApp };

