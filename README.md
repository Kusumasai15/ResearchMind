# ResearchMind – AI Research Paper Analyzer

ResearchMind is an academic research workspace built with React, Vite, Tailwind CSS, PDF.js, Express, and the Google Gemini API (`@google/genai`).

## Core Capabilities

- **PDF Upload & Page-Level Parsing**: Client-side PDF text extraction via `pdfjs-dist` preserving page numbers for grounded citations, with persistent browser storage via IndexedDB.
- **Credit-Optimized Gemini AI Integration**:
  - Single configurable model (`GEMINI_MODEL`, default `gemini-4-hydrogen`) for all AI features.
  - On-demand execution only (never called automatically on page load).
  - Top-k passage retrieval for Q&A and compact section context for summaries, comparisons, and gap analysis.
  - Content-hash caching in IndexedDB and in-flight deduplication on the server so results are never regenerated unless requested.
- **10 Complete Screens**: Landing Page, Local Demo Auth, Dashboard, Document Library, 3-Panel AI Research Chat, 8-Section Paper Summarizer (with PDF export), Multi-Paper Comparison Table, Epistemic Research Gap Analysis (separating direct paper evidence from AI hypotheses), Chat History, and Settings.

## Environment Variables

Copy `.env.example` to `.env` and configure:

| Variable | Required | Description |
| --- | --- | --- |
| `GEMINI_API_KEY` | Yes | Server-side Google Gemini API key. Never exposed to browser JavaScript. |
| `GEMINI_MODEL` | No | Gemini model identifier (defaults to `gemini-4-hydrogen`). |
| `APP_URL` | No | Deployed application base URL. |

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Testing & Verification

```bash
npm test
npm run lint
npm run build
```

## Vercel Deployment

1. Import the repository into Vercel.
2. Set `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`) in Vercel Project Environment Variables.
3. `vercel.json` routes `/api/*` to `api/index.ts` and serves the built Vite SPA from `dist/`.
