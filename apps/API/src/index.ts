
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";

import apiRoutes from "./routes.js";
import { generalRateLimit } from "./middleware/rateLimit.js";

// Resolve project root
const projectRoot = path.resolve(process.cwd(), "../..");

// Load environment variables
dotenv.config({
  path: path.join(projectRoot, ".env")
});

// Create Express application
const app = express();

// Allowed frontend origin
const allowedOrigin =
  process.env.FRONTEND_URL || "http://localhost:5173";

// CORS protection
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests without an Origin header
    if (!origin || origin === allowedOrigin) {
      return callback(null, true);
    }

    return callback(new Error("Origin not allowed by CORS."));
  },
  methods: ["GET", "POST", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

// Request body protection
app.use(express.json({
  limit: "1mb"
}));

// Health check with rate limiting
app.get("/api/health", generalRateLimit, (_req, res) => {
  res.json({
    success: true,
    status: "ok",
    application: "ET Autopilot",
    version: "1.0.0",
    environment: process.env.NODE_ENV || "development"
  });
});

// Company profile
const companyProfilePath = path.join(
  projectRoot,
  "knowledge",
  "et-tech-profile.json"
);

app.get("/api/company-profile", (_req, res) => {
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

// Root endpoint
app.get("/", (_req, res) => {
  res.json({
    application: "ET Autopilot",
    company: "E.T Tech",
    status: "running",
    api: "/api",
    health: "/api/health"
  });
});

// Application API routes
app.use("/api", apiRoutes);

// Unknown API route handler
app.use("/api", (_req, res) => {
  res.status(404).json({
    success: false,
    error: "API endpoint not found."
  });
});

// General error handler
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

// Start server
const PORT = Number(process.env.API_PORT || 4000);

app.listen(PORT, "0.0.0.0", () => {
  console.log("--------------------------------");
  console.log("ET AUTOPILOT BACKEND");
  console.log("--------------------------------");
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
  console.log("Health: /api/health");
  console.log("Company profile: /api/company-profile");
  console.log("--------------------------------");
});
