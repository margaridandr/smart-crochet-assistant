# Smart Crochet Assistant

An AI-powered crochet pattern generator built with React and Claude. Describe what you want to make and get a complete, structured crochet pattern with materials, instructions, tips, and more.

## Features

- **AI Pattern Generation** — Describe any project and receive a complete pattern
- **Pattern Adjustment** — Refine generated patterns with natural language feedback
- **Pattern Library** — Browse curated starter patterns by difficulty and type
- **History** — All generated patterns saved locally in your browser
- **Color Palettes** — Curated yarn color inspiration for any project mood

## Architecture

```
smart-crochet-assistant/
├── api/                    # Vercel Serverless Functions (production backend)
│   ├── generate-pattern.js
│   ├── adjust-pattern.js
│   ├── config.js
│   └── health.js
├── backend/                # Core logic (imported by api/ functions)
│   ├── patternGenerator.js
│   ├── adjustmentGenerator.js
│   ├── server.js           # Express server (local dev only)
│   └── .env.example
├── frontend/               # React app (Create React App + CRACO)
│   └── src/
│       ├── pages/
│       ├── components/
│       └── context/
├── vercel.json             # Vercel build + routing config
└── package.json            # Root deps (@anthropic-ai/sdk)
```

In production, requests to `/generate-pattern`, `/adjust-pattern`, `/config`, and `/health` are rewritten by Vercel to the corresponding serverless functions in `/api/`. The React app is served as a static build from `frontend/build/`.

In local development, the React dev server proxies API calls to the Express server running on port 3001 (configured via `"proxy": "http://localhost:3001"` in `frontend/package.json`).

---

## Local Development

### Prerequisites

- Node.js 18+
- An Anthropic API key (or a compatible proxy URL)

### Setup

1. **Clone the repo**

   ```bash
   git clone <repo-url>
   cd smart-crochet-assistant
   ```

2. **Set up environment variables**

   ```bash
   cp backend/.env.example backend/.env
   ```

   Edit `backend/.env`:

   ```env
   ANTHROPIC_API_KEY=your_api_key_here
   # Optional: override the API base URL (e.g. for an Azure proxy)
   # ANTHROPIC_BASE_URL=https://your-proxy.example.com/api/anthropic
   PORT=3001
   ```

3. **Install dependencies**

   ```bash
   # Root deps (Anthropic SDK for serverless functions)
   npm install

   # Backend deps
   cd backend && npm install && cd ..

   # Frontend deps
   cd frontend && npm install && cd ..
   ```

   Or use the convenience script from the root:

   ```bash
   npm run install:all
   ```

4. **Run the development servers**

   In one terminal, start the backend:

   ```bash
   npm run dev:backend
   ```

   In another terminal, start the frontend:

   ```bash
   npm run dev:frontend
   ```

   The app will be available at **http://localhost:3000**.

---

## Deployment on Vercel

### Option A — Vercel Dashboard (recommended)

1. Push your code to a GitHub, GitLab, or Bitbucket repository.
2. Go to [vercel.com](https://vercel.com) and click **Add New Project**.
3. Import your repository.
4. Vercel will auto-detect the configuration from `vercel.json`. No framework preset changes needed.
5. Under **Environment Variables**, add:

   | Name | Value | Required |
   |------|-------|----------|
   | `ANTHROPIC_API_KEY` | Your Anthropic API key | Yes |
   | `ANTHROPIC_BASE_URL` | Custom proxy base URL | No (omit to use api.anthropic.com) |

6. Click **Deploy**.

### Option B — Vercel CLI

1. Install the Vercel CLI:

   ```bash
   npm install -g vercel
   ```

2. From the project root, run:

   ```bash
   vercel
   ```

   Follow the prompts to link or create a project.

3. Set environment variables:

   ```bash
   vercel env add ANTHROPIC_API_KEY
   # Enter your key when prompted

   # Optional proxy URL
   vercel env add ANTHROPIC_BASE_URL
   ```

4. Deploy to production:

   ```bash
   vercel --prod
   ```

### What Vercel does

- Runs `cd frontend && npm install && npx craco build` to produce the static React build
- Deploys `frontend/build/` as the static output directory
- Wraps each `api/*.js` file as a Node.js serverless function
- Applies the URL rewrites in `vercel.json` so `/generate-pattern` → `/api/generate-pattern`, etc.

---

## Environment Variables Reference

| Variable | Description | Default |
|----------|-------------|---------|
| `ANTHROPIC_API_KEY` | Anthropic API key for Claude | — |
| `ANTHROPIC_BASE_URL` | Override the API base URL (e.g. corporate proxy) | `https://api.anthropic.com` |
| `PORT` | Port for the local Express dev server | `3001` |

`PORT` is only used by the local Express server (`backend/server.js`). It has no effect on Vercel.

---

## Build Notes

The frontend uses [CRACO](https://github.com/dilanx/craco) to customize the Create React App webpack config without ejecting. The only override is disabling webpack 5's `ModuleConcatenationPlugin` (`optimization.concatenateModules = false`), which prevents a code generation error when bundling files that contain emoji characters encoded as Unicode surrogate pairs.
