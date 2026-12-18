
import fs from "node:fs";
import path from "node:path";

const projectRoot = path.resolve(process.cwd(), "../..");

const knowledgeDirectory = path.join(
  projectRoot,
  "knowledge"
);

const profilePath = path.join(
  knowledgeDirectory,
  "et-tech-profile.json"
);

const companyProfilePath = path.join(
  knowledgeDirectory,
  "ET-TECH-COMPANY-PROFILE.md"
);

const agentRulesPath = path.join(
  knowledgeDirectory,
  "ET-AUTOPILOT-AGENT-RULES.md"
);

function readTextFile(filePath: string): string {
  if (!fs.existsSync(filePath)) {
    throw new Error(
      `Required knowledge file is missing: ${path.basename(filePath)}`
    );
  }

  const content = fs.readFileSync(filePath, "utf-8").trim();

  if (!content) {
    throw new Error(
      `Knowledge file is empty: ${path.basename(filePath)}`
    );
  }

  return content;
}

function readCompanyProfile(): Record<string, unknown> {
  const profileText = readTextFile(profilePath);

  let profile: unknown;

  try {
    profile = JSON.parse(profileText);
  } catch {
    throw new Error(
      "The E.T Tech company profile contains invalid JSON."
    );
  }

  if (
    typeof profile !== "object" ||
    profile === null ||
    Array.isArray(profile)
  ) {
    throw new Error(
      "The E.T Tech company profile must contain a JSON object."
    );
  }

  return profile as Record<string, unknown>;
}

export function getCompanyKnowledge() {
  const profile = readCompanyProfile();

  const companyDescription = readTextFile(
    companyProfilePath
  );

  const agentRules = readTextFile(
    agentRulesPath
  );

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
