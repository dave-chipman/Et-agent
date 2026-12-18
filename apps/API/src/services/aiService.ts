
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

export function getAIConfiguration() {
  const provider = process.env.AI_PROVIDER?.trim() || "";
  const apiKey = process.env.AI_API_KEY?.trim() || "";
  const model = process.env.AI_MODEL?.trim() || "";
  const baseURL = process.env.AI_BASE_URL?.trim() || "";

  return {
    configured: Boolean(provider && apiKey && model && baseURL),
    provider: provider || null,
    model: model || null,
    baseURL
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
      error: "AI provider configuration is incomplete."
    };
  }

  try {
    const endpoint =
      `${configuration.baseURL.replace(/\/+$/, "")}/chat/completions`;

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
        temperature: 0.7
      }),
      signal: AbortSignal.timeout(60000)
    });

    if (!response.ok) {
      const errorText = await response.text();

      console.error("AI provider error:", errorText);

      return {
        success: false,
        provider: configuration.provider,
        model: configuration.model,
        error: `AI provider returned HTTP ${response.status}.`
      };
    }

    const result = await response.json();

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
      content: content.trim()
    };
  } catch (error) {
    console.error("AI connection error:", error);

    return {
      success: false,
      provider: configuration.provider,
      model: configuration.model,
      error:
        error instanceof Error && error.name === "TimeoutError"
          ? "The AI request timed out."
          : "Unable to connect to the AI provider."
    };
  }
}
