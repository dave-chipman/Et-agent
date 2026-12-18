
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const currentDirectory = path.dirname(
  fileURLToPath(import.meta.url)
);

const possibleDirectories = [
  path.resolve(currentDirectory, "../../../../knowledge"),
  path.resolve(process.cwd(), "knowledge"),
  path.resolve(process.cwd(), "../../knowledge")
];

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
