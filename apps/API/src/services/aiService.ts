
export interface AIMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AIRequest {
  systemPrompt: string;
  messages: AIMessage[];
}

export interface AIResponse {
  success: boolean;
  provider: string | null;
  model: string | null;
  content?: string;
  error?: string;
}

const REQUEST_TIMEOUT = 60000;
const MAX_RESPONSE_SIZE = 1024 * 1024;
const MAX_OUTPUT_CHARACTERS = 12000;

const GROQ_BASE_URL = "https://api.groq.com/openai/v1";

export function getAIConfiguration() {
  const provider = process.env.AI_PROVIDER?.trim().toLowerCase() || "";
  const apiKey = process.env.AI_API_KEY?.trim() || "";
  const model = process.env.AI_MODEL?.trim() || "";
  const baseURL = process.env.AI_BASE_URL?.trim() || "";

  const configured =
    provider === "groq" &&
    Boolean(apiKey) &&
    Boolean(model) &&
    baseURL.replace(/\/+$/, "") === GROQ_BASE_URL;

  return {
    configured,
    provider: provider || null,
    model: model || null,
    baseURL: configured ? GROQ_BASE_URL : ""
  };
}

async function readLimitedResponse(
  response: Response
): Promise<string> {
  const reader = response.body?.getReader();

  if (!reader) {
    throw new Error("AI provider returned an empty response.");
  }

  const chunks: Uint8Array[] = [];
  let totalSize = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      totalSize += value.byteLength;

      if (totalSize > MAX_RESPONSE_SIZE) {
        await reader.cancel();
        throw new Error("AI response exceeded the size limit.");
      }

      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const combined = new Uint8Array(totalSize);
  let offset = 0;

  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return new TextDecoder().decode(combined);
}

export async function generateAIResponse(
  request: AIRequest
): Promise<AIResponse> {
  const configuration = getAIConfiguration();

  if (!configuration.configured) {
    return {
      success: false,
      provider: configuration.provider,
      model: configuration.model,
      error: "Groq AI configuration is incomplete or invalid."
    };
  }

  try {
    const apiKey = process.env.AI_API_KEY?.trim();

    const response = await fetch(
      `${GROQ_BASE_URL}/chat/completions`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: configuration.model,
          messages: [
            {
              role: "system",
              content: request.systemPrompt
            },
            ...request.messages
          ],
          temperature: 0.7,
          max_tokens: 1200
        }),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT)
      }
    );

    if (!response.ok) {
      console.error(
        `Groq request failed with HTTP ${response.status}.`
      );

      let errorMessage = "The AI provider could not process the request.";

      if (response.status === 401 || response.status === 403) {
        errorMessage = "Groq rejected the API credentials.";
      } else if (response.status === 429) {
        errorMessage = "Groq usage limit reached. Please try again later.";
      } else if (response.status >= 500) {
        errorMessage = "Groq is temporarily unavailable.";
      }

      return {
        success: false,
        provider: "groq",
        model: configuration.model,
        error: errorMessage
      };
    }

    const contentLength = Number(
      response.headers.get("content-length") || 0
    );

    if (
      Number.isFinite(contentLength) &&
      contentLength > MAX_RESPONSE_SIZE
    ) {
      return {
        success: false,
        provider: "groq",
        model: configuration.model,
        error: "AI response exceeded the size limit."
      };
    }

    const responseText = await readLimitedResponse(response);
    const result = JSON.parse(responseText);

    const content = result?.choices?.[0]?.message?.content;

    if (typeof content !== "string" || !content.trim()) {
      return {
        success: false,
        provider: "groq",
        model: configuration.model,
        error: "Groq returned an empty response."
      };
    }

    return {
      success: true,
      provider: "groq",
      model: configuration.model,
      content: content.trim().slice(0, MAX_OUTPUT_CHARACTERS)
    };

  } catch (error) {
    console.error(
      "Groq connection error:",
      error instanceof Error ? error.name : "Unknown error"
    );

    return {
      success: false,
      provider: "groq",
      model: configuration.model,
      error:
        error instanceof Error && error.name === "TimeoutError"
          ? "The AI request timed out."
          : error instanceof Error &&
              error.message.includes("size limit")
            ? "The AI response exceeded the size limit."
            : "Unable to connect to Groq."
    };
  }
}
