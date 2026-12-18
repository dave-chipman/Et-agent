
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Resolve project directories
const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFile);

const projectRoot = path.resolve(currentDirectory, "../../..");

// Load environment variables from the project root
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

// Company knowledge file
const companyProfilePath = path.join(
  projectRoot,
  "knowledge",
  "et-tech-profile.json"
);

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    application: "ET Autopilot",
    version: "1.0.0",
    message: "Backend is running."
  });
});

// Company profile endpoint
app.get("/api/company-profile", (_req, res) => {
  try {
    if (!fs.existsSync(companyProfilePath)) {
      return res.status(404).json({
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
    documentation: "See README.md"
  });
});

// Start server
const PORT = Number(process.env.API_PORT || 4000);

app.listen(PORT, "0.0.0.0", () => {
  console.log("--------------------------------");
  console.log("ET AUTOPILOT BACKEND");
  console.log("--------------------------------");
  console.log(`Server running on port ${PORT}`);
  console.log("Health: /api/health");
  console.log("Company profile: /api/company-profile");
  console.log("--------------------------------");
});
