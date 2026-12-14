/**
 * Detects the LLM provider from an API key's prefix/format.
 * Returns null when the key doesn't match any known pattern.
 */
export function detectProviderFromApiKey(apiKey) {
  const key = (apiKey || "").trim();
  if (!key) return null;

  // Anthropic keys start with sk-ant-
  if (/^sk-ant-/i.test(key)) return "claude";

  // OpenAI keys are sk- followed by a long token (usually sk-proj- or sk-...)
  if (/^sk-proj-/i.test(key)) return "openai";
  if (/^sk-[A-Za-z0-9_-]{20,}$/.test(key) && !/^sk-ant-/i.test(key)) return "openai";

  // DeepSeek keys start with sk- (but we need to distinguish from OpenAI)
  // DeepSeek keys are typically sk- followed by 32-char hex-like strings
  if (/^sk-[a-f0-9]{32}$/i.test(key)) return "deepseek";

  // Mistral keys start with a long token
  if (/^[A-Za-z0-9]{32}$/.test(key)) return "mistral";

  // Groq keys start with gsk_
  if (/^gsk_/i.test(key)) return "groq";

  // Google Gemini keys are AIza...
  if (/^AIza/i.test(key)) return "gemini";

  // NVIDIA NIM keys are nvapi-...
  if (/^nvapi-/i.test(key)) return "nvidia";

  // Unknown key format — let the user pick manually
  return null;
}

/**
 * Returns the suggested model placeholder for a provider.
 */
export function providerModelPlaceholder(provider) {
  const placeholders = {
    openai: "gpt-4o",
    deepseek: "deepseek-chat",
    mistral: "mistral-large-latest",
    groq: "llama-3.3-70b-versatile",
    gemini: "gemini-2.0-flash",
    nvidia: "meta/llama-3.3-70b-instruct",
    custom: "model-name",
  };
  return placeholders[provider] || "model-name";
}