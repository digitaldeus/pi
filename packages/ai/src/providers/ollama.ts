import { openAICompletionsApi } from "../api/openai-completions.lazy.ts";
import { createProvider, type Provider } from "../models.ts";
import { OLLAMA_MODELS } from "./ollama.models.ts";

export function ollamaProvider(): Provider<"openai-completions"> {
	return createProvider({
		id: "ollama",
		name: "Ollama",
		baseUrl: "http://localhost:11434/v1",
		auth: {},
		models: Object.values(OLLAMA_MODELS),
		api: openAICompletionsApi(),
	});
}
