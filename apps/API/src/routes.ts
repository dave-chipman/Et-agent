
import { Router } from "express";
import fs from "node:fs";
import path from "node:path";

const router = Router();

const projectRoot = path.resolve(process.cwd(), "../..");

const companyProfilePath = path.join(
  projectRoot,
  "knowledge",
  "et-tech-profile.json"
);

// System status
router.get("/status", (_req, res) => {
  res.json({
    success: true,
    application: "ET Autopilot",
    company: "E.T Tech",
    status: "operational",
    version: "1.0.0"
  });
});

// Company intelligence
router.get("/company", (_req, res) => {
  try {
    if (!fs.existsSync(companyProfilePath)) {
      return res.status(404).json({
        success: false,
        error: "Company profile not found."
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
    console.error("Company intelligence error:", error);

    return res.status(500).json({
      success: false,
      error: "Unable to retrieve company information."
    });
  }
});

// Planned modules
router.get("/modules", (_req, res) => {
  res.json({
    success: true,
    modules: [
      { id: "company-intelligence", name: "Company Intelligence", status: "foundation" },
      { id: "market-intelligence", name: "Market Intelligence", status: "planned" },
      { id: "content-engine", name: "Content Engine", status: "foundation" },
      { id: "growth-engine", name: "Growth Engine", status: "planned" },
      { id: "customer-engagement", name: "Customer Engagement", status: "planned" },
      { id: "performance-intelligence", name: "Performance Intelligence", status: "planned" }
    ]
  });
});

export default router;
