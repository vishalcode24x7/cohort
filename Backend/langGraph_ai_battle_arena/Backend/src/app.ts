import express from 'express';
import runGraph from './ai/graph.ai.js';
import config from './config/config.js';

const app = express();

app.use(express.json({ limit: '1mb' }));

app.use((_req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Content-Type, X-Request-Id');
    res.header('Access-Control-Allow-Methods', 'POST, OPTIONS');
    next();
});

app.options('/api/battle', (_req, res) => res.sendStatus(204));

app.post('/api/battle', async (req, res) => {
    const problem = typeof req.body?.problem === 'string' ? req.body.problem.trim() : '';

    if (!problem) {
        return res.status(400).json({ error: 'problem is required' });
    }

    const missingKeys = [
        ['GOOGLE_API_KEY', config.GOOGLE_API_KEY],
        ['COHERE_API_KEY', config.COHERE_API_KEY],
        ['OPENROUTER_API_KEY', config.OPENROUTER_API_KEY],
    ]
        .filter(([, value]) => !value.trim())
        .map(([name]) => name);

    if (missingKeys.length > 0) {
        return res.status(503).json({
            error: `Configure ${missingKeys.join(', ')} in Backend/.env before using Live mode.`,
        });
    }

    try {
        const result = await runGraph(problem);
        return res.json(result);
    } catch (error) {
        console.error('Battle graph failed:', error);
        const providerMessage =
            typeof error === 'object'
            && error !== null
            && 'body' in error
            && typeof error.body === 'object'
            && error.body !== null
            && 'message' in error.body
            && typeof error.body.message === 'string'
                ? error.body.message
                : error instanceof Error
                    ? error.message
                    : 'Unknown AI provider error';

        return res.status(502).json({
            error: `AI provider request failed: ${providerMessage.slice(0, 500)}`,
        });
    }
});

export default app;