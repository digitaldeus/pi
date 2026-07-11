import { openAICompletionsApi } from "../api/openai-completions.lazy.ts";
import { createProvider, type Provider } from "../models.ts";
import type { Model } from "../types.ts";

interface OllamaTagEntry {
	name: string;
	details?: {
		family?: string;
		parameter_size?: string;
	};
}

interface OllamaTagsResponse {
	models: OllamaTagEntry[];
}

interface OllamaShowResponse {
	details: {
		parent_model: string;
		format: string;
		family: string;
		families: string[] | null;
		parameter_size: string;
		quantization_level: string;
	};
	model_info: Record<string, unknown>;
	capabilities: string[];
	modified_at: string;
}

function friendlyName(id: string): string {
	const parts = id.split(":");
	const base = parts[0] ?? id;
	const tag = parts[1];
	const capitalized = base.charAt(0).toUpperCase() + base.slice(1);
	return tag ? `${capitalized} ${tag.toUpperCase()}` : capitalized;
}

function inferContextWindow(modelInfo: Record<string, unknown>): number {
	// Try common context window keys from Ollama model_info
	const ctxKeys = [
		"llama.context_length",
		"llama.context_window",
		"mistral.context_length",
		"qwen2.context_length",
		"gemma2.context_length",
		"phi3.context_length",
	];
	for (const key of ctxKeys) {
		const val = modelInfo[key];
		if (typeof val === "number" && val > 0) return val;
	}
	return 32768; // conservative default
}

function inferMaxTokens(modelInfo: Record<string, unknown>, contextWindow: number): number {
	// Default to half the context window, capped at 8192 for conservative default
	return Math.min(Math.floor(contextWindow / 2), 8192);
}

async function discoverOllamaModels(baseUrl: string): Promise<readonly Model<"openai-completions">[]> {
	const tagsRes = await fetch(`${baseUrl.replace(/\/v1\/?$/, "")}/api/tags`);
	if (!tagsRes.ok) {
		throw new Error(`Ollama /api/tags returned HTTP ${tagsRes.status}`);
	}
	const { models: entries } = (await tagsRes.json()) as OllamaTagsResponse;

	const models: Model<"openai-completions">[] = [];

	for (const entry of entries) {
		let contextWindow = 32768;
		let maxTokens = 8192;
		let vision = false;

		try {
			const showRes = await fetch(`${baseUrl.replace(/\/v1\/?$/, "")}/api/show`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ name: entry.name }),
			});

			if (showRes.ok) {
				const show = (await showRes.json()) as OllamaShowResponse;
				contextWindow = inferContextWindow(show.model_info);
				maxTokens = inferMaxTokens(show.model_info, contextWindow);
				vision = show.capabilities.includes("vision");
			}
		} catch {
			// /api/show failed — use defaults
		}

		models.push({
			id: entry.name,
			name: friendlyName(entry.name),
			api: "openai-completions",
			provider: "ollama",
			baseUrl: `${baseUrl.replace(/\/v1\/?$/, "")}/v1`,
			reasoning: false,
			input: vision ? ["text", "image"] : ["text"],
			cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
			contextWindow,
			maxTokens,
		});
	}

	return models;
}

export function ollamaProvider(): Provider<"openai-completions"> {
	return createProvider({
		id: "ollama",
		name: "Ollama",
		baseUrl: "http://localhost:11434/v1",
		auth: {},
		models: [],
		refreshModels: () => discoverOllamaModels("http://localhost:11434/v1"),
		api: openAICompletionsApi(),
	});
}
