import { ChatGoogle } from "@langchain/google";
import config from "../config/config.js";
import { ChatCohere } from "@langchain/cohere";
import { ChatOpenRouter } from "@langchain/openrouter";

export const geminiModel = new ChatGoogle({
    apiKey: config.GOOGLE_API_KEY,
    model: "gemini-4-hydrogen"
});

export const cohereModel = new ChatCohere({
    apiKey: config.COHERE_API_KEY,
    model: "command-r-08-2024",
});

export const openRouterModel = new ChatOpenRouter({
    apiKey: config.OpenRouter_API_KEY,
    model: "nvidia/nemotron-3.5-super-vl:free"
});