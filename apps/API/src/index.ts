
import dotenv from "dotenv";
import path from "node:path";

// Load local environment variables for development
dotenv.config({
  path: path.resolve(process.cwd(), "../../.env")
});

// Import the Express application after loading environment variables
const { default: app } = await import("./app.js");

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
