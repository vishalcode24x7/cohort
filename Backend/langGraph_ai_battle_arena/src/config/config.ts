import { config as dotenvConfig } from "dotenv";

dotenvConfig();

type CONFIG = {
    readonly GOOGLE_API_KEY: string;
    readonly COHERE_API_KEY: string;
    readonly OpenRouter_API_KEY: string;
}

const config: CONFIG = {
    GOOGLE_API_KEY: process.env.GOOGLE_API_KEY || "",
    COHERE_API_KEY: process.env.COHERE_API_KEY || "",
    OpenRouter_API_KEY: process.env.OpenRouter_API_KEY || "",
}



export default config;