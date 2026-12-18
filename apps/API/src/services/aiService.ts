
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

export function getAIConfiguration() {
  const provider = process.env.AI_PROVIDER?.trim() || "";
  const apiKey = process.env.AI_API_KEY?.trim() || "";
  const model = process.env.AI_MODEL?.trim() || "";
  const baseURL = process.env.AI_BASE_URL?.trim() || "";

  let validBaseURL = false;

  try {
    const parsedURL = new URL(baseURL);

    validBaseURL =
      parsedURL.protocol === "https:" &&
      !parsedURL.username &&
      !parsedURL.password &&
      !parsedURL.search &&
      !parsedURL.hash;
  } catch {
    validBaseURL = false;
  }

  return {
    configured: Boolean(
      provider &&
      apiKey &&
      model &&
      validBaseURL
    ),
    provider: provider || null,
    model: model || null,
    baseURL: validBaseURL ? baseURL.replace(/\/+$/, "") : ""
  };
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
      error: "AI provider configuration is incomplete or invalid."
    };
  }

  try {
    const endpoint =
      `${configuration.baseURL}/chat/completions`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.AI_API_KEY}`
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
    });

    if (!response.ok) {
      // Do not log provider response bodies or credentials.
      console.error(
        `AI provider request failed with HTTP ${response.status}.`
      );

      return {
        success: false,
        provider: configuration.provider,
        model: configuration.model,
        error:
          response.status === 429
            ? "The AI provider usage limit has been reached. Please try again later."
            : `The AI provider returned HTTP ${response.status}.`
      };
    }

    const contentLength = Number(
      response.headers.get("content-length") || 0
    );

    if (contentLength > MAX_RESPONSE_SIZE) {
      return {
        success: false,
        provider: configuration.provider,
        model: configuration.model,
        error: "The AI provider response was too large."
      };
    }

    const responseText = await response.text();

    if (responseText.length > MAX_RESPONSE_SIZE) {
      return {
        success: false,
        provider: configuration.provider,
        model: configuration.model,
        error: "The AI provider response exceeded the size limit."
      };
    }

    const result = JSON.parse(responseText);

    const content = result?.choices?.[0]?.message?.content;

    if (typeof content !== "string" || !content.trim()) {
      return {
        success: false,
        provider: configuration.provider,
        model: configuration.model,
        error: "The AI provider returned an empty response."
      };
    }

    return {
      success: true,
      provider: configuration.provider,
      model: configuration.model,
      content: content.trim().slice(0, MAX_OUTPUT_CHARACTERS)
    };
  } catch (error) {
    console.error(
      "AI connection failed:",
      error instanceof Error ? error.name : "Unknown error"
    );

    return {
      success: false,
      provider: configuration.provider,
      model: configuration.model,
      error:
        error instanceof Error && error.name === "TimeoutError"
          ? "The AI request timed out. Please try again."
          : "Unable to connect to the AI provider."
    };
  }
}
