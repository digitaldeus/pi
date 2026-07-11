import { openAICompletionsApi } from "../api/openai-completions.lazy.ts";
import { envApiKeyAuth } from "../auth/helpers.ts";
import { createProvider, type Provider } from "../models.ts";
import type { Model } from "../types.ts";

interface OllamaModelEntry {
	id: string;
	name?: string;
	capabilities?: string[];
	context_length?: number;
	max_tokens?: number;
}

interface OllamaModelsResponse {
	data: OllamaModelEntry[];
}

async function discoverOllamaCloudModels(): Promise<readonly Model<"openai-completions">[]> {
	const baseUrl = (process.env.OLLAMA_API_BASE || "https://ollama.com").replace(/\/+$/, "");
	const apiKey = process.env.OLLAMA_API_KEY;

	const headers: Record<string, string> = { "Content-Type": "application/json" };
	if (apiKey) {
		headers["Authorization"] = `Bearer ${apiKey}`;
	}

	const res = await fetch(`${baseUrl}/v1/models`, { headers });
	if (!res.ok) {
		throw new Error(`Ollama Cloud /v1/models returned HTTP ${res.status}`);
	}

	const { data: entries } = (await res.json()) as OllamaModelsResponse;

	return entries.map((entry) => ({
		id: entry.id,
		name: entry.name ?? entry.id,
		api: "openai-completions" as const,
		provider: "ollama-cloud" as const,
		baseUrl: `${baseUrl}/v1`,
		reasoning: false,
		input: (entry.capabilities?.includes("vision") ? ["text", "image"] : ["text"]) as ("text" | "image")[],
		cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
		contextWindow: entry.context_length ?? 131072,
		maxTokens: entry.max_tokens ?? 131072,
	}));
}

export function ollamaCloudProvider(): Provider<"openai-completions"> {
	return createProvider({
		id: "ollama-cloud",
		name: "Ollama Cloud",
		baseUrl: "https://ollama.com/v1",
		auth: { apiKey: envApiKeyAuth("Ollama Cloud API key", ["OLLAMA_API_KEY"]) },
		models: [],
		refreshModels: () => discoverOllamaCloudModels(),
		api: openAICompletionsApi(),
	});
}
