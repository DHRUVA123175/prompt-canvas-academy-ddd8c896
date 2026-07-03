import { createOpenAICompatible } from "@ai-sdk/openai-compatible";

export function createLovableAiGatewayProvider(lovableApiKey: string) {
  return createOpenAICompatible({
    name: "lovable",
    baseURL: "https://ai.gateway.lovable.dev/v1",
    headers: {
      "Lovable-API-Key": lovableApiKey,
      "X-Lovable-AIG-SDK": "vercel-ai-sdk",
    },
  });
}

/**
 * Resolve an AI provider from environment variables.
 *
 * Priority order (first match wins) — fully open-source friendly:
 *   1. AI_PROVIDER=ollama    → local Ollama (default, 100% free & offline)
 *      - OLLAMA_BASE_URL (default http://localhost:11434/v1)
 *      - OLLAMA_MODEL    (default llama3.2)
 *   2. AI_PROVIDER=openai-compatible → any OpenAI-compatible endpoint
 *      (LM Studio, vLLM, together.ai, groq, openrouter, deepseek, etc.)
 *      - OPENAI_BASE_URL (required)
 *      - OPENAI_API_KEY  (optional, some local servers don't need it)
 *      - OPENAI_MODEL    (required)
 *   3. LOVABLE_API_KEY present → hosted Lovable AI Gateway (paid/free tier)
 *      - LOVABLE_MODEL (default google/gemini-2.5-flash)
 *
 * If nothing is configured we DEFAULT to Ollama on localhost so the app is
 * runnable out-of-the-box after `ollama pull llama3.2`.
 */
export function resolveAiProvider() {
  const explicit = (process.env.AI_PROVIDER ?? "").toLowerCase().trim();

  // 2. Explicit OpenAI-compatible endpoint
  if (explicit === "openai-compatible" || explicit === "openai") {
    const baseURL = process.env.OPENAI_BASE_URL;
    const model = process.env.OPENAI_MODEL;
    if (!baseURL || !model) {
      throw new Error(
        "AI_PROVIDER=openai-compatible requires OPENAI_BASE_URL and OPENAI_MODEL.",
      );
    }
    const provider = createOpenAICompatible({
      name: "openai-compatible",
      baseURL,
      headers: process.env.OPENAI_API_KEY
        ? { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` }
        : {},
    });
    return { model: provider(model), providerLabel: `openai-compatible:${model}` };
  }

  // 3. Hosted Lovable AI Gateway (only when explicitly configured)
  if (explicit === "lovable" || (!explicit && process.env.LOVABLE_API_KEY)) {
    const key = process.env.LOVABLE_API_KEY;
    if (!key) throw new Error("AI_PROVIDER=lovable but LOVABLE_API_KEY is missing.");
    const provider = createLovableAiGatewayProvider(key);
    const modelId = process.env.LOVABLE_MODEL ?? "google/gemini-2.5-flash";
    return { model: provider(modelId), providerLabel: `lovable:${modelId}` };
  }

  // 1. Default: local Ollama — free, open-source, no API key required.
  const baseURL = process.env.OLLAMA_BASE_URL ?? "http://localhost:11434/v1";
  const modelId = process.env.OLLAMA_MODEL ?? "llama3.2";
  const provider = createOpenAICompatible({
    name: "ollama",
    baseURL,
    headers: {},
  });
  return { model: provider(modelId), providerLabel: `ollama:${modelId}` };
}