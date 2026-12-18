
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
  fs.mkdirSync(dataDirectory, { recursive: true });

  if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, "[]", "utf-8");
  }
}

function readStorage(): ContentIdea[] {
  ensureStorage();

  try {
    const contents = fs.readFileSync(dataFile, "utf-8");
    const parsed: unknown = JSON.parse(contents);

    if (!Array.isArray(parsed)) {
      throw new Error("Content storage must contain an array.");
    }

    const validIdeas = parsed.every((idea) => {
      return (
        typeof idea === "object" &&
        idea !== null &&
        typeof idea.id === "string" &&
        typeof idea.text === "string" &&
        typeof idea.platform === "string" &&
        typeof idea.createdAt === "string"
      );
    });

    if (!validIdeas) {
      throw new Error("Content storage contains invalid records.");
    }

    return parsed as ContentIdea[];
  } catch (error) {
    console.error("Content storage could not be read:", error);
    throw new Error(
      "Unable to read content storage. Existing data has been protected."
    );
  }
}

function writeStorage(ideas: ContentIdea[]): void {
  ensureStorage();

  const temporaryFile = path.join(
    dataDirectory,
    `content-ideas-${randomUUID()}.tmp`
  );

  try {
    fs.writeFileSync(
      temporaryFile,
      JSON.stringify(ideas, null, 2),
      "utf-8"
    );

    fs.renameSync(temporaryFile, dataFile);
  } catch (error) {
    if (fs.existsSync(temporaryFile)) {
      fs.unlinkSync(temporaryFile);
    }

    console.error("Unable to save content ideas:", error);
    throw new Error("Unable to save content ideas.");
  }
}

export function getContentIdeas(): ContentIdea[] {
  return readStorage();
}

export function saveContentIdea(
  text: string,
  platform: string
): ContentIdea {
  const cleanText = text.trim();
  const cleanPlatform = platform.trim();

  if (!cleanText || !cleanPlatform) {
    throw new Error("Content text and platform are required.");
  }

  const ideas = readStorage();

  const newIdea: ContentIdea = {
    id: randomUUID(),
    text: cleanText,
    platform: cleanPlatform,
    createdAt: new Date().toISOString()
  };

  ideas.unshift(newIdea);

  writeStorage(ideas);

  return newIdea;
}

export function deleteContentIdea(id: string): boolean {
  const ideas = readStorage();

  const updatedIdeas = ideas.filter(
    (idea) => idea.id !== id
  );

  if (updatedIdeas.length === ideas.length) {
    return false;
  }

  writeStorage(updatedIdeas);

  return true;
}
