
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";
import apiRoutes from "./routes.js";

// Resolve project root
const projectRoot = path.resolve(process.cwd(), "../..");

// Load environment variables
dotenv.config({
  path: path.join(projectRoot, ".env")
});

// Create Express application
const app = express();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173"
}));

app.use(express.json({ limit: "1mb" }));

// API routes
app.use("/api", apiRoutes);

// Company knowledge file
const companyProfilePath = path.join(
  projectRoot,
  "knowledge",
  "et-tech-profile.json"
);

// Health check
app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    status: "ok",
    application: "ET Autopilot",
    version: "1.0.0",
    environment: process.env.NODE_ENV || "development"
  });
});

// Company profile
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

// Unknown API route handler
app.use("/api", (_req, res) => {
  res.status(404).json({
    success: false,
    error: "API endpoint not found."
  });
});

// General error handler
app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("Server error:", error);

  res.status(500).json({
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
