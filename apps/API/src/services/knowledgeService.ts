
import fs from "node:fs";
import path from "node:path";

const projectRoot = path.resolve(process.cwd(), "../..");

const profilePath = path.join(
  projectRoot,
  "knowledge",
  "et-tech-profile.json"
);

const companyProfilePath = path.join(
  projectRoot,
  "knowledge",
  "ET-TECH-COMPANY-PROFILE.md"
);

const agentRulesPath = path.join(
  projectRoot,
  "knowledge",
  "ET-AUTOPILOT-AGENT-RULES.md"
);

function readTextFile(filePath: string): string {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Knowledge file not found: ${path.basename(filePath)}`);
  }

  return fs.readFileSync(filePath, "utf-8");
}

export function getCompanyKnowledge() {
  const profileText = readTextFile(profilePath);
  const profile = JSON.parse(profileText);

  const companyDescription = readTextFile(companyProfilePath);
  const agentRules = readTextFile(agentRulesPath);

  return {
    company: profile,
    companyReference: companyDescription,
    agentOperatingRules: agentRules,
    loadedAt: new Date().toISOString()
  };
}

export function getAgentOperatingRules(): string {
  return readTextFile(agentRulesPath);
}
