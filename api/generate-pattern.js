'use strict';

const Anthropic = require('@anthropic-ai/sdk');
const { generatePattern, SKILL_CONFIGS, YARN_CONFIGS } = require('../backend/patternGenerator');

// Instantiated once per cold start — reused across warm invocations
function makeClient() {
  const opts = { apiKey: process.env.ANTHROPIC_API_KEY };
  if (process.env.ANTHROPIC_BASE_URL) opts.baseURL = process.env.ANTHROPIC_BASE_URL;
  return new Anthropic(opts);
}

let _client;
function getClient() {
  if (!_client) _client = makeClient();
  return _client;
}

module.exports = async function handler(req, res) {
  // Handle CORS pre-flight
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Vercel auto-parses application/json bodies; guard against edge cases
  const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
  const { messages, skillLevel = 'beginner', yarnType = null } = body;

  // ── Validation ──────────────────────────────────────────────────────────────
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

  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: 'ANTHROPIC_API_KEY is not configured' });
  }

  // ── SSE streaming ───────────────────────────────────────────────────────────
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // prevent proxy buffering

  try {
    for await (const chunk of generatePattern(getClient(), { messages, skillLevel, yarnType })) {
      res.write(`data: ${JSON.stringify({ text: chunk })}\n\n`);
    }
    res.write('data: [DONE]\n\n');
    res.end();
  } catch (error) {
    console.error('Pattern generation error:', error);
    res.write(`data: ${JSON.stringify({ error: error.message || 'Failed to generate pattern' })}\n\n`);
    res.end();
  }
};
