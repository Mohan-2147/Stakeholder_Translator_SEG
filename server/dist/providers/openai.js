import OpenAI from "openai";
import { AuthenticationError } from "../utils/errors.js";
import { logger } from "../utils/logger.js";
/** Default models per provider — used when the request doesn't specify a model. */
const DEFAULT_MODELS = {
    openai: "gpt-4o",
    deepseek: "deepseek-chat",
    mistral: "mistral-large-latest",
    groq: "llama-3.3-70b-versatile",
    gemini: "gemini-2.0-flash",
    nvidia: "meta/llama-3.3-70b-instruct",
    custom: "gpt-4o-mini",
};
/** Default base URLs per provider — used when the request doesn't specify a baseUrl. */
const DEFAULT_BASE_URLS = {
    openai: "https://api.openai.com/v1",
    deepseek: "https://api.deepseek.com/v1",
    mistral: "https://api.mistral.ai/v1",
    groq: "https://api.groq.com/openai/v1",
    gemini: "https://generativelanguage.googleapis.com/v1beta/openai",
    nvidia: "https://integrate.api.nvidia.com/v1",
    custom: "",
};
function toOpenAIMessages(messages) {
    const out = [];
    for (const m of messages) {
        if (m.role === "user") {
            out.push({ role: "user", content: m.content });
        }
        else if (m.role === "assistant") {
            const msg = {
                role: "assistant",
                content: m.content || null,
            };
            if (m.toolCalls && m.toolCalls.length > 0) {
                msg.tool_calls = m.toolCalls.map((tc) => ({
                    id: tc.id,
                    type: "function",
                    function: {
                        name: tc.name,
                        arguments: JSON.stringify(tc.input),
                    },
                }));
            }
            out.push(msg);
        }
        else if (m.role === "tool_result") {
            out.push({
                role: "tool",
                tool_call_id: m.toolCallId,
                content: m.content,
            });
        }
    }
    return out;
}
class OpenAICompatibleProvider {
    name;
    client;
    model;
    constructor(providerName, apiKey, model, baseUrl) {
        this.name = providerName;
        this.model = model || DEFAULT_MODELS[providerName] || DEFAULT_MODELS.custom;
        const resolvedBaseUrl = baseUrl || DEFAULT_BASE_URLS[providerName] || undefined;
        this.client = new OpenAI({
            apiKey,
            ...(resolvedBaseUrl ? { baseURL: resolvedBaseUrl } : {}),
        });
    }
    async run(messages, tools) {
        const start = Date.now();
        let response;
        try {
            response = await this.client.chat.completions.create({
                model: this.model,
                messages: toOpenAIMessages(messages),
                ...(tools.length
                    ? {
                        tools: tools.map((t) => ({
                            type: "function",
                            function: {
                                name: t.name,
                                description: t.description,
                                parameters: t.inputSchema,
                            },
                        })),
                    }
                    : {}),
            });
        }
        catch (err) {
            if (err?.status === 401 || err?.status === 403)
                throw new AuthenticationError(err?.message);
            throw err;
        }
        logger.providerCall({
            provider: `${this.name}-api`,
            latencyMs: Date.now() - start,
            promptTokens: response.usage?.prompt_tokens,
            completionTokens: response.usage?.completion_tokens,
        });
        const choice = response.choices?.[0];
        const toolCalls = [];
        let content = "";
        if (choice?.message?.content)
            content = choice.message.content;
        for (const tc of (choice?.message?.tool_calls || [])) {
            let input = {};
            try {
                input = JSON.parse(tc.function?.arguments || "{}");
            }
            catch {
                input = { raw: tc.function?.arguments };
            }
            toolCalls.push({ id: tc.id, name: tc.function?.name || "unknown", input });
        }
        return {
            content,
            toolCalls,
            stopReason: toolCalls.length > 0 ? "tool_use" : "end",
            usage: {
                promptTokens: response.usage?.prompt_tokens,
                completionTokens: response.usage?.completion_tokens,
            },
        };
    }
}
export function createOpenAICompatibleProvider(providerName, apiKey, model, baseUrl) {
    if (!apiKey)
        throw new AuthenticationError(`No API key provided for ${providerName} API mode.`);
    return new OpenAICompatibleProvider(providerName, apiKey, model, baseUrl);
}
