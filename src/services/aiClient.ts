import type {
  CitationReference,
  ComparisonDimension,
  CommonThemeItem,
  GapEvidenceItem,
  GapHypothesisItem,
} from '../types/research';

export interface HealthStatus {
  ok: boolean;
  model: string;
  apiKeyConfigured: boolean;
}

export interface ChatApiResponse {
  answer: string;
  notFoundInPaper: boolean;
  citations: CitationReference[];
  suggestedFollowUps: string[];
  modelUsed: string;
}

export interface SummarizeApiResponse {
  researchObjective: string;
  problemStatement: string;
  methodology: string;
  dataset: string;
  algorithms: string;
  results: string;
  limitations: string;
  futureScope: string;
  keyTakeaways: string[];
  modelUsed: string;
}

export interface CompareApiResponse {
  synthesisOverview: string;
  dimensions: ComparisonDimension[];
  modelUsed: string;
}

export interface GapsApiResponse {
  commonThemes: CommonThemeItem[];
  evidenceFound: GapEvidenceItem[];
  aiHypotheses: GapHypothesisItem[];
  underexploredTopics: string[];
  missingMethodologies: string[];
  modelUsed: string;
}

async function postJson<T>(url: string, body: unknown, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      (data && typeof data.error === 'string' && data.error) ||
      `Request failed with status ${response.status}`;
    throw new Error(message);
  }
  return data as T;
}

export async function fetchApiHealth(): Promise<HealthStatus> {
  const res = await fetch('/api/health');
  if (!res.ok) {
    throw new Error('Unable to reach ResearchMind server.');
  }
  return (await res.json()) as HealthStatus;
}

export async function askResearchQuestion(params: {
  documentId: string;
  documentTitle: string;
  question: string;
  passages: Array<{ pageNumber: number; text: string }>;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  responseLength: 'concise' | 'detailed';
  signal?: AbortSignal;
}): Promise<ChatApiResponse> {
  const { signal, ...payload } = params;
  return postJson<ChatApiResponse>('/api/ai/chat', payload, signal);
}

export async function generatePaperSummary(params: {
  documentTitle: string;
  compactContext: string;
  totalPages: number;
  forceRegenerate?: boolean;
  signal?: AbortSignal;
}): Promise<SummarizeApiResponse> {
  const { signal, ...payload } = params;
  return postJson<SummarizeApiResponse>('/api/ai/summarize', payload, signal);
}

export async function comparePapersRequest(params: {
  papers: Array<{ id: string; title: string; context: string }>;
  forceRegenerate?: boolean;
  signal?: AbortSignal;
}): Promise<CompareApiResponse> {
  const { signal, ...payload } = params;
  return postJson<CompareApiResponse>('/api/ai/compare', payload, signal);
}

export async function analyzeResearchGapsRequest(params: {
  papers: Array<{ id: string; title: string; context: string }>;
  forceRegenerate?: boolean;
  signal?: AbortSignal;
}): Promise<GapsApiResponse> {
  const { signal, ...payload } = params;
  return postJson<GapsApiResponse>('/api/ai/gaps', payload, signal);
}
