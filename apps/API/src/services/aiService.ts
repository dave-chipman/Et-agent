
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

  return {
    configured: Boolean(provider && apiKey && model),
    provider: provider || null,
    model: model || null
  };
}

export async function generateAIResponse(
  _request: AIRequest
): Promise<AIResponse> {
  const configuration = getAIConfiguration();

  if (!configuration.configured) {
    return {
      success: false,
      provider: configuration.provider,
      model: configuration.model,
      error: "No AI provider has been configured yet."
    };
  }

  return {
    success: false,
    provider: configuration.provider,
    model: configuration.model,
    error: "The selected AI provider adapter has not been implemented yet."
  };
}
