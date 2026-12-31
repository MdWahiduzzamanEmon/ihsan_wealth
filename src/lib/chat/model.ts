import { ChatOpenAI } from "@langchain/openai";
import { SITE_URL } from "@/lib/constants";
import { OPENROUTER_BASE_URL, OPENROUTER_FALLBACK_MODELS, OPENROUTER_MODEL } from "./constants";

interface ChatModelOptions {
  apiKey: string;
  title: string;
  temperature: number;
  maxTokens: number;
}

/** The OpenRouter model every AI route uses (OpenAI-compatible). */
export function createChatModel({ apiKey, title, temperature, maxTokens }: ChatModelOptions) {
  return new ChatOpenAI({
    modelName: OPENROUTER_MODEL,
    apiKey,
    configuration: {
      baseURL: OPENROUTER_BASE_URL,
      defaultHeaders: { "HTTP-Referer": SITE_URL, "X-Title": title },
    },
    modelKwargs: { models: OPENROUTER_FALLBACK_MODELS },
    temperature,
    maxTokens,
    streaming: false,
  });
}
