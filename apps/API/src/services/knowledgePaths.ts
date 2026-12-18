
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const currentDirectory = path.dirname(
  fileURLToPath(import.meta.url)
);

function getAncestors(directory: string): string[] {
  const paths: string[] = [];
  let current = path.resolve(directory);

  for (let i = 0; i < 6; i++) {
    paths.push(current);

    const parent = path.dirname(current);

    if (parent === current) break;

    current = parent;
  }

  return paths;
}

const searchDirectories = [
  ...getAncestors(process.cwd()),
  ...getAncestors(currentDirectory)
];

const uniqueDirectories = [...new Set(searchDirectories)];

const projectRoot = uniqueDirectories.find((directory) =>
  fs.existsSync(
    path.join(directory, "knowledge", "et-tech-profile.json")
  )
);

if (!projectRoot) {
  throw new Error(
    "E.T Tech knowledge directory could not be located."
  );
}

export const knowledgeDirectory = path.join(
  projectRoot,
  "knowledge"
);
