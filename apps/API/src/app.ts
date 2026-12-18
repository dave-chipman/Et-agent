
import express from "express";
import cors from "cors";
import path from "node:path";
import fs from "node:fs";

import apiRoutes from "./routes.js";
import { generalRateLimit } from "./middleware/rateLimit.js";
import { requireAuth } from "./middleware/auth.js";
import { knowledgeDirectory } from "./services/knowledgePaths.js";

const app = express();
app.set("trust proxy", 1);

const allowedOrigins = new Set(
  [
    "http://localhost:5173",
    process.env.FRONTEND_URL,
    process.env.URL,
    process.env.DEPLOY_PRIME_URL
  ].filter((value): value is string => Boolean(value))
);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.has(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Origin not allowed by CORS."));
  },
  credentials: true,
  methods: ["GET", "POST", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json({
  limit: "1mb"
}));

// Public health check
app.get("/api/health", generalRateLimit, (_req, res) => {
  res.json({
    success: true,
    status: "ok",
    application: "ET Autopilot",
    version: "1.0.0",
    environment: process.env.NODE_ENV || "development"
  });
});

// Public API root
app.get("/", (_req, res) => {
  res.json({
    application: "ET Autopilot",
    company: "E.T Tech",
    status: "running",
    api: "/api",
    health: "/api/health"
  });
});

// Protect the company profile endpoint
const companyProfilePath = path.join(
  knowledgeDirectory,
  "et-tech-profile.json"
);

app.get("/api/company-profile", requireAuth, (_req, res) => {
  try {
    if (!fs.existsSync(companyProfilePath)) {
      return res.status(404).json({
        success: false,
        error: "E.T Tech company profile was not found."
      });
    }

    const profile = JSON.parse(
      fs.readFileSync(companyProfilePath, "utf-8")
    );

    return res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    console.error("Company profile error:", error);

    return res.status(500).json({
      success: false,
      error: "Unable to load the company profile."
    });
  }
});

// Other API routes
// Login and logout remain public; routes.ts protects everything else.
app.use("/api", apiRoutes);

app.use("/api", (_req, res) => {
  res.status(404).json({
    success: false,
    error: "API endpoint not found."
  });
});

// Global error handler
app.use((
  error: unknown,
  _req: express.Request,
  res: express.Response,
  _next: express.NextFunction
) => {
  const requestError = error as {
    status?: number;
    message?: string;
  };

  console.error(
    "Server error:",
    requestError.message || "Unknown error"
  );

  if (requestError.message === "Origin not allowed by CORS.") {
    return res.status(403).json({
      success: false,
      error: "This origin is not permitted."
    });
  }

  if (
    error instanceof SyntaxError &&
    requestError.status === 400
  ) {
    return res.status(400).json({
      success: false,
      error: "Invalid JSON request body."
    });
  }

  return res.status(500).json({
    success: false,
    error: "An unexpected server error occurred."
  });
});

export default app;
