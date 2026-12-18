
import fs from "node:fs";
import path from "node:path";

const possibleDirectories = [
  path.resolve(process.cwd(), "knowledge"),
  path.resolve(process.cwd(), "../knowledge"),
  path.resolve(process.cwd(), "../../knowledge"),
  process.env.LAMBDA_TASK_ROOT
    ? path.resolve(process.env.LAMBDA_TASK_ROOT, "knowledge")
    : ""
].filter(Boolean);

const knowledgeDirectory = possibleDirectories.find(
  (directory) =>
    fs.existsSync(
      path.join(directory, "et-tech-profile.json")
    )
);

if (!knowledgeDirectory) {
  throw new Error(
    "E.T Tech knowledge files could not be located. Check Netlify included_files configuration."
  );
}

export { knowledgeDirectory };
