import { createHash } from 'node:crypto';
import express from 'express';
import type { Request, Response } from 'express';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const DEFAULT_MODEL = 'gemini-4-hydrogen';
const ALLOWED_MODELS = new Set([
  'gemini-4-hydrogen',
  'gemini-3.1-flash-lite',
  'gemini-4-neon',
  'gemini-4-argon',
]);

function resolveModel(): string {
  const configured = process.env.GEMINI_MODEL?.trim();
  if (configured && ALLOWED_MODELS.has(configured)) {
    return configured;
  }
  return DEFAULT_MODEL;
}

function getApiKey(): string | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return key;
}

function createGeminiClient(): GoogleGenAI {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw Object.assign(
      new Error(
        'Gemini API key is not configured. Configure GEMINI_API_KEY in Settings > Secrets or your .env file.'
      ),
      { statusCode: 503 }
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// In-flight coalescing + short TTL cache to eliminate duplicate Gemini calls
const inFlightRequests = new Map<string, Promise<unknown>>();
const responseCache = new Map<string, { expiresAt: number; payload: unknown }>();
const CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_CACHE_ENTRIES = 60;

function makeRequestKey(endpoint: string, body: unknown): string {
  return createHash('sha256')
    .update(endpoint + ':' + JSON.stringify(body))
    .digest('hex');
}

async function runDeduplicated<T>(
  endpoint: string,
  cachePayload: unknown,
  bypassCache: boolean,
  fn: () => Promise<T>
): Promise<T> {
  const key = makeRequestKey(endpoint, cachePayload);

  if (!bypassCache) {
    const cached = responseCache.get(key);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.payload as T;
    }
    if (cached) {
      responseCache.delete(key);
    }
  }

  const existing = inFlightRequests.get(key);
  if (existing) {
    return existing as Promise<T>;
  }

  const promise = fn()
    .then((result) => {
      if (responseCache.size >= MAX_CACHE_ENTRIES) {
        const oldestKey = responseCache.keys().next().value;
        if (oldestKey) responseCache.delete(oldestKey);
      }
      responseCache.set(key, {
        expiresAt: Date.now() + CACHE_TTL_MS,
        payload: result,
      });
      return result;
    })
    .finally(() => {
      inFlightRequests.delete(key);
    });

  inFlightRequests.set(key, promise);
  return promise;
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  if (err && typeof err === 'object' && 'statusCode' in err) {
    const statusCode = Number((err as { statusCode?: number }).statusCode) || 500;
    const message = err instanceof Error ? err.message : 'Request failed.';
    return { status: statusCode, message };
  }

  const rawMsg = err instanceof Error ? err.message : String(err);
  if (rawMsg.includes('API_KEY_INVALID') || rawMsg.includes('PERMISSION_DENIED')) {
    return {
      status: 403,
      message: 'Gemini API authentication failed. Please check GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (rawMsg.includes('RESOURCE_EXHAUSTED') || rawMsg.includes('429')) {
    return {
      status: 429,
      message: 'Gemini API quota exceeded. Please wait before retrying or check your API plan.',
    };
  }
  if (rawMsg.includes('NOT_FOUND') || rawMsg.includes('404')) {
    return {
      status: 404,
      message: `Configured Gemini model (${resolveModel()}) was not found.`,
    };
  }
  return {
    status: 500,
    message: rawMsg || 'Unexpected error calling Gemini API.',
  };
}

interface PassageInput {
  pageNumber: number;
  text: string;
}

interface ChatHistoryInput {
  role: 'user' | 'assistant';
  content: string;
}

export function createAiRouter(): express.Router {
  const router = express.Router();

  router.get('/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      model: resolveModel(),
      apiKeyConfigured: Boolean(getApiKey()),
    });
  });

  router.post('/ai/chat', async (req: Request, res: Response) => {
    try {
      const {
        documentId,
        documentTitle,
        question,
        passages,
        history,
        responseLength = 'concise',
      } = req.body ?? {};

      if (typeof documentTitle !== 'string' || !documentTitle.trim()) {
        return res.status(400).json({ error: 'documentTitle is required.' });
      }
      if (typeof question !== 'string' || !question.trim()) {
        return res.status(400).json({ error: 'question is required.' });
      }
      if (!Array.isArray(passages) || passages.length === 0) {
        return res.status(400).json({ error: 'Relevant document passages are required.' });
      }

      const safePassages: PassageInput[] = passages
        .slice(0, 8)
        .filter(
          (p): p is PassageInput =>
            p && typeof p.pageNumber === 'number' && typeof p.text === 'string' && p.text.trim().length > 0
        )
        .map((p) => ({
          pageNumber: Math.max(1, Math.floor(p.pageNumber)),
          text: p.text.slice(0, 2200),
        }));

      if (safePassages.length === 0) {
        return res.status(400).json({ error: 'No valid document passages were provided.' });
      }

      const validPages = new Set(safePassages.map((p) => p.pageNumber));
      const safeHistory: ChatHistoryInput[] = Array.isArray(history)
        ? history
            .slice(-4)
            .filter(
              (h): h is ChatHistoryInput =>
                h && (h.role === 'user' || h.role === 'assistant') && typeof h.content === 'string'
            )
            .map((h) => ({ role: h.role, content: h.content.slice(0, 800) }))
        : [];

      const model = resolveModel();
      const lengthDirective =
        responseLength === 'detailed'
          ? 'Provide a thorough academic explanation (2-4 concise paragraphs) grounded strictly in the provided passages.'
          : 'Keep the answer concise and direct (1-2 crisp paragraphs, under 220 words) grounded strictly in the provided passages.';

      const result = await runDeduplicated(
        'chat',
        { documentId, question: question.trim(), safePassages, safeHistory, responseLength, model },
        false,
        async () => {
          const ai = createGeminiClient();
          const passagesBlock = safePassages
            .map((p) => `[Page ${p.pageNumber}]\n${p.text}`)
            .join('\n\n---\n\n');
          const historyBlock =
            safeHistory.length > 0
              ? `Recent conversation:\n${safeHistory
                  .map((m) => `${m.role.toUpperCase()}: ${m.content}`)
                  .join('\n')}\n\n`
              : '';

          const prompt = [
            `Paper Title: ${documentTitle.trim().slice(0, 200)}`,
            historyBlock,
            `Extracted Paper Passages:\n${passagesBlock}`,
            `\nResearcher Question: ${question.trim().slice(0, 1000)}`,
          ].join('\n');

          const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              systemInstruction: [
                'You are ResearchMind, a strict academic research assistant.',
                lengthDirective,
                'CRITICAL GROUNDING RULES:',
                '1. Answer ONLY using facts explicitly present in the provided [Page N] passages.',
                '2. NEVER fabricate citations, page numbers, statistics, or quotations.',
                '3. Only cite pageNumber values that exist in the provided [Page N] headers.',
                '4. Each citation quote must be a verbatim short excerpt from that page.',
                '5. If the passages do not contain enough information to answer the question, set notFoundInPaper to true and clearly state what is missing rather than guessing.',
                '6. Provide 2-3 concise suggestedFollowUps questions relevant to this paper.',
              ].join('\n'),
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  answer: { type: Type.STRING },
                  notFoundInPaper: { type: Type.BOOLEAN },
                  citations: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        pageNumber: { type: Type.INTEGER },
                        quote: { type: Type.STRING },
                        relevance: { type: Type.STRING },
                      },
                      required: ['pageNumber', 'quote', 'relevance'],
                    },
                  },
                  suggestedFollowUps: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
                required: ['answer', 'notFoundInPaper', 'citations', 'suggestedFollowUps'],
              },
            },
          });

          const parsed = JSON.parse((response.text ?? '{}').trim()) as {
            answer?: string;
            notFoundInPaper?: boolean;
            citations?: Array<{ pageNumber: number; quote: string; relevance: string }>;
            suggestedFollowUps?: string[];
          };

          const verifiedCitations = (parsed.citations ?? []).filter((c) =>
            validPages.has(c.pageNumber)
          );

          return {
            answer: parsed.answer ?? 'Unable to generate an answer from the provided excerpts.',
            notFoundInPaper: Boolean(parsed.notFoundInPaper),
            citations: verifiedCitations,
            suggestedFollowUps: (parsed.suggestedFollowUps ?? []).slice(0, 3),
            modelUsed: model,
          };
        }
      );

      return res.json(result);
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      return res.status(status).json({ error: message });
    }
  });

  router.post('/ai/summarize', async (req: Request, res: Response) => {
    try {
      const { documentTitle, compactContext, totalPages, forceRegenerate = false } = req.body ?? {};
      if (typeof documentTitle !== 'string' || !documentTitle.trim()) {
        return res.status(400).json({ error: 'documentTitle is required.' });
      }
      if (typeof compactContext !== 'string' || compactContext.trim().length < 20) {
        return res.status(400).json({ error: 'Extracted document context is required.' });
      }

      const model = resolveModel();
      const safeContext = compactContext.slice(0, 24000);

      const result = await runDeduplicated(
        'summarize',
        { documentTitle: documentTitle.trim(), safeContext, model },
        Boolean(forceRegenerate),
        async () => {
          const ai = createGeminiClient();
          const response = await ai.models.generateContent({
            model,
            contents: `Paper Title: ${documentTitle.trim()}\nTotal Pages: ${Number(totalPages) || 'Unknown'}\n\nCompact Extracted Content:\n${safeContext}`,
            config: {
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              systemInstruction: [
                'You are ResearchMind, an academic paper summarizer.',
                'Synthesize a crisp, structured academic summary strictly from the provided paper excerpts.',
                'For each of the 8 sections (researchObjective, problemStatement, methodology, dataset, algorithms, results, limitations, futureScope), write 2-4 clear, factual sentences. If a section is not explicitly detailed in the paper (for example, no dataset in a theoretical paper), explicitly state "Not specified in the provided paper excerpts." rather than inventing details.',
                'Include 3-5 concise keyTakeaways.',
              ].join('\n'),
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  researchObjective: { type: Type.STRING },
                  problemStatement: { type: Type.STRING },
                  methodology: { type: Type.STRING },
                  dataset: { type: Type.STRING },
                  algorithms: { type: Type.STRING },
                  results: { type: Type.STRING },
                  limitations: { type: Type.STRING },
                  futureScope: { type: Type.STRING },
                  keyTakeaways: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
                required: [
                  'researchObjective',
                  'problemStatement',
                  'methodology',
                  'dataset',
                  'algorithms',
                  'results',
                  'limitations',
                  'futureScope',
                  'keyTakeaways',
                ],
              },
            },
          });

          const parsed = JSON.parse((response.text ?? '{}').trim());
          return {
            ...parsed,
            modelUsed: model,
          };
        }
      );

      return res.json(result);
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      return res.status(status).json({ error: message });
    }
  });

  router.post('/ai/compare', async (req: Request, res: Response) => {
    try {
      const { papers, forceRegenerate = false } = req.body ?? {};
      if (!Array.isArray(papers) || papers.length < 2) {
        return res.status(400).json({ error: 'Select at least 2 papers to compare.' });
      }

      const safePapers = papers.slice(0, 5).map((p) => ({
        id: String(p.id ?? ''),
        title: String(p.title ?? 'Untitled Paper').slice(0, 180),
        context: String(p.context ?? '').slice(0, 7500),
      }));

      if (safePapers.some((p) => !p.id || p.context.trim().length < 20)) {
        return res.status(400).json({ error: 'Each selected paper must have extracted content.' });
      }

      const model = resolveModel();
      const result = await runDeduplicated(
        'compare',
        { safePapers, model },
        Boolean(forceRegenerate),
        async () => {
          const ai = createGeminiClient();
          const formatted = safePapers
            .map((p, idx) => `=== PAPER ${idx + 1} (ID: ${p.id}) ===\nTitle: ${p.title}\n${p.context}`)
            .join('\n\n');

          const response = await ai.models.generateContent({
            model,
            contents: formatted,
            config: {
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              systemInstruction: [
                'You are ResearchMind, an academic comparative analyzer.',
                'Compare the provided papers across 7 structured dimensions: Research Objectives, Methodologies, Algorithms, Datasets, Performance Results, Limitations, and Research Contributions.',
                'Only report facts found in each paper. When a paper lacks a field, write "Not specified in paper."',
                'Return concise, parallel entries for each paperId in each dimension so they render cleanly in a comparison table, plus a short 2-3 sentence synthesisOverview.',
              ].join('\n'),
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  synthesisOverview: { type: Type.STRING },
                  dimensions: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        dimension: { type: Type.STRING },
                        entries: {
                          type: Type.ARRAY,
                          items: {
                            type: Type.OBJECT,
                            properties: {
                              paperId: { type: Type.STRING },
                              paperTitle: { type: Type.STRING },
                              summary: { type: Type.STRING },
                            },
                            required: ['paperId', 'paperTitle', 'summary'],
                          },
                        },
                      },
                      required: ['dimension', 'entries'],
                    },
                  },
                },
                required: ['synthesisOverview', 'dimensions'],
              },
            },
          });

          const parsed = JSON.parse((response.text ?? '{}').trim());
          return {
            ...parsed,
            modelUsed: model,
          };
        }
      );

      return res.json(result);
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      return res.status(status).json({ error: message });
    }
  });

  router.post('/ai/gaps', async (req: Request, res: Response) => {
    try {
      const { papers, forceRegenerate = false } = req.body ?? {};
      if (!Array.isArray(papers) || papers.length < 1) {
        return res.status(400).json({ error: 'Select at least 1 paper for research gap analysis.' });
      }

      const safePapers = papers.slice(0, 6).map((p) => ({
        id: String(p.id ?? ''),
        title: String(p.title ?? 'Untitled Paper').slice(0, 180),
        context: String(p.context ?? '').slice(0, 7000),
      }));

      const validPaperIds = new Set(safePapers.map((p) => p.id));
      const model = resolveModel();

      const result = await runDeduplicated(
        'gaps',
        { safePapers, model },
        Boolean(forceRegenerate),
        async () => {
          const ai = createGeminiClient();
          const formatted = safePapers
            .map((p, idx) => `=== PAPER ${idx + 1} (ID: ${p.id}) ===\nTitle: ${p.title}\n${p.context}`)
            .join('\n\n');

          const response = await ai.models.generateContent({
            model,
            contents: formatted,
            config: {
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              systemInstruction: [
                'You are ResearchMind, a scholarly research gap analyst.',
                'CRITICAL EPISTEMIC RULE: You MUST strictly separate:',
                '1. evidenceFound: Direct limitations, open problems, or future directions explicitly stated in the uploaded papers, with exact paperId, paperTitle, supporting pageNumbers from [Page N] markers, and a verbatim evidenceExcerpt.',
                '2. aiHypotheses: Speculative AI-generated hypotheses, underexplored intersections, and proposed future research directions inferred across the corpus. NEVER present AI hypotheses as proven facts or directly cited gaps.',
                'Also return commonThemes, underexploredTopics, and missingMethodologies grounded cleanly.',
              ].join('\n'),
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  commonThemes: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        theme: { type: Type.STRING },
                        description: { type: Type.STRING },
                        supportingPaperIds: {
                          type: Type.ARRAY,
                          items: { type: Type.STRING },
                        },
                      },
                      required: ['theme', 'description', 'supportingPaperIds'],
                    },
                  },
                  evidenceFound: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        paperId: { type: Type.STRING },
                        paperTitle: { type: Type.STRING },
                        pageNumbers: {
                          type: Type.ARRAY,
                          items: { type: Type.INTEGER },
                        },
                        category: { type: Type.STRING },
                        observation: { type: Type.STRING },
                        evidenceExcerpt: { type: Type.STRING },
                      },
                      required: [
                        'paperId',
                        'paperTitle',
                        'pageNumbers',
                        'category',
                        'observation',
                        'evidenceExcerpt',
                      ],
                    },
                  },
                  aiHypotheses: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING },
                        hypothesis: { type: Type.STRING },
                        rationale: { type: Type.STRING },
                        potentialDirection: { type: Type.STRING },
                        groundedInPaperIds: {
                          type: Type.ARRAY,
                          items: { type: Type.STRING },
                        },
                      },
                      required: [
                        'title',
                        'hypothesis',
                        'rationale',
                        'potentialDirection',
                        'groundedInPaperIds',
                      ],
                    },
                  },
                  underexploredTopics: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  missingMethodologies: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
                required: [
                  'commonThemes',
                  'evidenceFound',
                  'aiHypotheses',
                  'underexploredTopics',
                  'missingMethodologies',
                ],
              },
            },
          });

          const parsed = JSON.parse((response.text ?? '{}').trim()) as {
            commonThemes?: Array<{ theme: string; description: string; supportingPaperIds: string[] }>;
            evidenceFound?: Array<{
              paperId: string;
              paperTitle: string;
              pageNumbers: number[];
              category: string;
              observation: string;
              evidenceExcerpt: string;
            }>;
            aiHypotheses?: Array<{
              title: string;
              hypothesis: string;
              rationale: string;
              potentialDirection: string;
              groundedInPaperIds: string[];
            }>;
            underexploredTopics?: string[];
            missingMethodologies?: string[];
          };

          const filteredEvidence = (parsed.evidenceFound ?? []).filter((ev) =>
            validPaperIds.has(ev.paperId)
          );

          return {
            commonThemes: parsed.commonThemes ?? [],
            evidenceFound: filteredEvidence,
            aiHypotheses: parsed.aiHypotheses ?? [],
            underexploredTopics: parsed.underexploredTopics ?? [],
            missingMethodologies: parsed.missingMethodologies ?? [],
            modelUsed: model,
          };
        }
      );

      return res.json(result);
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      return res.status(status).json({ error: message });
    }
  });

  return router;
}
