import express from 'express';
import runGraph from './ai/graph.ai.js';

const app = express();

app.use(express.json({ limit: '1mb' }));

app.use((_req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    res.header('Access-Control-Allow-Methods', 'POST, OPTIONS');
    next();
});

app.options('/api/battle', (_req, res) => res.sendStatus(204));

app.post('/api/battle', async (req, res) => {
    const problem = typeof req.body?.problem === 'string' ? req.body.problem.trim() : '';

    if (!problem) {
        return res.status(400).json({ error: 'problem is required' });
    }

    try {
        const result = await runGraph(problem);
        return res.json(result);
    } catch (error) {
        console.error('Battle graph failed:', error);
        return res.status(500).json({ error: 'Failed to evaluate the battle' });
    }
});

export default app;