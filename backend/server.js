require('dotenv').config();
const express = require('express');
const cors = require('cors');
const Anthropic = require('@anthropic-ai/sdk');
const { generatePattern, adjustPattern, SKILL_CONFIGS, YARN_CONFIGS } = require('./patternGenerator');

const app = express();
const PORT = process.env.PORT || 3001;

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
  baseURL: process.env.ANTHROPIC_BASE_URL || 'https://cst-ai-proxy.azurewebsites.net/api/anthropic',
});

app.use(cors());
app.use(express.json());

// ─── POST /generate-pattern ────────────────────────────────────────────────────
// Body: { messages, skillLevel?, yarnType? }
// messages: full conversation history — [{role:'user'|'assistant', content:string}]
// Streams back SSE text chunks; ends with "data: [DONE]"
app.post('/generate-pattern', async (req, res) => {
  const { messages, skillLevel = 'beginner', yarnType = null } = req.body;

  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'messages must be a non-empty array' });
  }

  const invalid = messages.find(
    m => !m || typeof m.role !== 'string' || typeof m.content !== 'string',
  );
  if (invalid) {
    return res.status(400).json({ error: 'Each message must have a string role and string content' });
  }

  if (!SKILL_CONFIGS[skillLevel]) {
    return res.status(400).json({
      error: `Invalid skillLevel. Must be one of: ${Object.keys(SKILL_CONFIGS).join(', ')}`,
    });
  }

  if (yarnType && !YARN_CONFIGS[yarnType]) {
    return res.status(400).json({
      error: `Invalid yarnType. Must be one of: ${Object.keys(YARN_CONFIGS).join(', ')}`,
    });
  }

  if (!process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY === 'YOUR_API_KEY') {
    return res.status(500).json({ error: 'ANTHROPIC_API_KEY is not configured' });
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    for await (const chunk of generatePattern(client, { messages, skillLevel, yarnType })) {
      res.write(`data: ${JSON.stringify({ text: chunk })}\n\n`);
    }
    res.write('data: [DONE]\n\n');
    res.end();
  } catch (error) {
    console.error('Pattern generation error:', error);
    res.write(`data: ${JSON.stringify({ error: error.message || 'Failed to generate pattern' })}\n\n`);
    res.end();
  }
});

// ─── POST /adjust-pattern ─────────────────────────────────────────────────────
// Body: { pattern, feedback, skillLevel?, yarnType? }
// Streams back SSE text chunks; ends with "data: [DONE]"
app.post('/adjust-pattern', async (req, res) => {
  const { pattern, feedback, skillLevel = 'beginner', yarnType = null } = req.body;

  if (!pattern || typeof pattern !== 'string' || !pattern.trim()) {
    return res.status(400).json({ error: 'pattern is required' });
  }

  if (!feedback || typeof feedback !== 'string' || !feedback.trim()) {
    return res.status(400).json({ error: 'feedback is required' });
  }

  if (!SKILL_CONFIGS[skillLevel]) {
    return res.status(400).json({
      error: `Invalid skillLevel. Must be one of: ${Object.keys(SKILL_CONFIGS).join(', ')}`,
    });
  }

  if (yarnType && !YARN_CONFIGS[yarnType]) {
    return res.status(400).json({
      error: `Invalid yarnType. Must be one of: ${Object.keys(YARN_CONFIGS).join(', ')}`,
    });
  }

  if (!process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY === 'YOUR_API_KEY') {
    return res.status(500).json({ error: 'ANTHROPIC_API_KEY is not configured' });
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    for await (const chunk of adjustPattern(client, {
      pattern: pattern.trim(),
      feedback: feedback.trim(),
      skillLevel,
      yarnType,
    })) {
      res.write(`data: ${JSON.stringify({ text: chunk })}\n\n`);
    }
    res.write('data: [DONE]\n\n');
    res.end();
  } catch (error) {
    console.error('Pattern adjustment error:', error);
    res.write(`data: ${JSON.stringify({ error: error.message || 'Failed to adjust pattern' })}\n\n`);
    res.end();
  }
});

// ─── GET /config ───────────────────────────────────────────────────────────────
// Returns valid skill levels and yarn types so the frontend can stay in sync
app.get('/config', (_req, res) => {
  res.json({
    skillLevels: Object.entries(SKILL_CONFIGS).map(([key, v]) => ({
      key,
      label: v.label,
      icon: v.icon,
    })),
    yarnTypes: Object.entries(YARN_CONFIGS).map(([key, v]) => ({
      key,
      label: v.label,
    })),
  });
});

// ─── GET /health ───────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => {
  console.log(`Smart Crochet Assistant backend running on http://localhost:${PORT}`);
});
