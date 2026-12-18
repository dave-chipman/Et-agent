
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { getStore } from "@netlify/blobs";

export interface ContentIdea {
  id: string;
  text: string;
  platform: string;
  createdAt: string;
}

const dataDirectory = path.resolve(process.cwd(), "data");
const dataFile = path.join(dataDirectory, "content-ideas.json");

const useNetlifyStorage = process.env.NETLIFY === "true";

const blobStore = useNetlifyStorage
  ? getStore("et-autopilot-content")
  : null;

function ensureLocalStorage(): void {
  fs.mkdirSync(dataDirectory, { recursive: true });

  if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, "[]", "utf-8");
  }
}

function readLocalStorage(): ContentIdea[] {
  ensureLocalStorage();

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

function writeLocalStorage(ideas: ContentIdea[]): void {
  ensureLocalStorage();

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

export async function getContentIdeas(): Promise<ContentIdea[]> {
  if (!blobStore) {
    return readLocalStorage();
  }

  const { blobs } = await blobStore.list({
    prefix: "idea-"
  });

  const ideas = await Promise.all(
    blobs.map(async (blob) => {
      const idea = await blobStore.get(blob.key, {
        type: "json"
      });

      return idea as ContentIdea | null;
    })
  );

  return ideas
    .filter((idea): idea is ContentIdea => idea !== null)
    .sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
}

export async function saveContentIdea(
  text: string,
  platform: string
): Promise<ContentIdea> {
  const cleanText = text.trim();
  const cleanPlatform = platform.trim();

  if (!cleanText || !cleanPlatform) {
    throw new Error("Content text and platform are required.");
  }

  const newIdea: ContentIdea = {
    id: randomUUID(),
    text: cleanText,
    platform: cleanPlatform,
    createdAt: new Date().toISOString()
  };

  if (blobStore) {
    await blobStore.set(
      `idea-${newIdea.id}`,
      JSON.stringify(newIdea)
    );
  } else {
    const ideas = readLocalStorage();
    ideas.unshift(newIdea);
    writeLocalStorage(ideas);
  }

  return newIdea;
}

export async function deleteContentIdea(
  id: string
): Promise<boolean> {
  if (blobStore) {
    const key = `idea-${id}`;

    const existing = await blobStore.get(key);

    if (existing === null) {
      return false;
    }

    await blobStore.delete(key);
    return true;
  }

  const ideas = readLocalStorage();

  const updatedIdeas = ideas.filter(
    (idea) => idea.id !== id
  );

  if (updatedIdeas.length === ideas.length) {
    return false;
  }

  writeLocalStorage(updatedIdeas);

  return true;
}
