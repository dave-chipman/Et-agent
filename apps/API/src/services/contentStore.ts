
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";

export interface ContentIdea {
  id: string;
  text: string;
  platform: string;
  createdAt: string;
}

const dataDirectory = path.resolve(process.cwd(), "data");
const dataFile = path.join(dataDirectory, "content-ideas.json");

function ensureStorage(): void {
  if (!fs.existsSync(dataDirectory)) {
    fs.mkdirSync(dataDirectory, { recursive: true });
  }

  if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, "[]", "utf-8");
  }
}

export function getContentIdeas(): ContentIdea[] {
  ensureStorage();

  try {
    const contents = fs.readFileSync(dataFile, "utf-8");
    const ideas = JSON.parse(contents);

    return Array.isArray(ideas) ? ideas : [];
  } catch (error) {
    console.error("Unable to read content ideas:", error);
    return [];
  }
}

export function saveContentIdea(
  text: string,
  platform: string
): ContentIdea {
  ensureStorage();

  const ideas = getContentIdeas();

  const newIdea: ContentIdea = {
    id: randomUUID(),
    text: text.trim(),
    platform: platform.trim(),
    createdAt: new Date().toISOString()
  };

  ideas.unshift(newIdea);

  fs.writeFileSync(
    dataFile,
    JSON.stringify(ideas, null, 2),
    "utf-8"
  );

  return newIdea;
}

export function deleteContentIdea(id: string): boolean {
  const ideas = getContentIdeas();
  const updatedIdeas = ideas.filter((idea) => idea.id !== id);

  if (updatedIdeas.length === ideas.length) {
    return false;
  }

  fs.writeFileSync(
    dataFile,
    JSON.stringify(updatedIdeas, null, 2),
    "utf-8"
  );

  return true;
}
