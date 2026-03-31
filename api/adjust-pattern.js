'use strict';

const Anthropic = require('@anthropic-ai/sdk');
const { adjustPattern, SKILL_CONFIGS, YARN_CONFIGS } = require('../backend/patternGenerator');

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
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
  const { pattern, feedback, skillLevel = 'beginner', yarnType = null } = body;

  // ── Validation ──────────────────────────────────────────────────────────────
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

  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: 'ANTHROPIC_API_KEY is not configured' });
  }

  // ── SSE streaming ───────────────────────────────────────────────────────────
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');

  try {
    for await (const chunk of adjustPattern(getClient(), {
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
};
