import {ChatGoogle} from "@langchain/google";
import {ChatCohere} from "@langchain/cohere";
import { ChatOpenRouter } from "@langchain/openrouter";
import config from '../config/config.js';

export const geminiModel = new ChatGoogle({
    model: "gemini-3.5-flash-lite",
    apiKey: config.GOOGLE_API_KEY,
})

export const cohereModel = new ChatCohere({
    model: "command-a-03-2025",
    apiKey: config.COHERE_API_KEY,
})

export const openRouterModel = new ChatOpenRouter({
    model: "openai/gpt-4o-mini",
    apiKey: config.OPENROUTER_API_KEY,
})