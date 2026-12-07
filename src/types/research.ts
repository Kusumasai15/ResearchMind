export type ProcessingStatus = 'uploading' | 'processing' | 'completed' | 'failed';

export type ScreenRoute =
  | 'landing'
  | 'auth'
  | 'dashboard'
  | 'documents'
  | 'chat'
  | 'summarizer'
  | 'compare'
  | 'gaps'
  | 'history'
  | 'settings';

export interface PageText {
  pageNumber: number;
  text: string;
  wordCount: number;
}

export interface ResearchDocument {
  id: string;
  title: string;
  fileName: string;
  fileSizeBytes: number;
  uploadedAt: string;
  pageCount: number;
  status: ProcessingStatus;
  errorMessage?: string;
  contentHash: string;
  authors?: string;
  category: string;
  pages: PageText[];
  isSample?: boolean;
  hasPdfBlob?: boolean;
}

export interface CitationReference {
  pageNumber: number;
  quote: string;
  relevance: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  citations?: CitationReference[];
  notFoundInPaper?: boolean;
  suggestedFollowUps?: string[];
  modelUsed?: string;
  error?: string;
}

export interface Conversation {
  id: string;
  title: string;
  documentId: string;
  documentTitle: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface StructuredSummary {
  documentId: string;
  contentHash: string;
  generatedAt: string;
  modelUsed: string;
  researchObjective: string;
  problemStatement: string;
  methodology: string;
  dataset: string;
  algorithms: string;
  results: string;
  limitations: string;
  futureScope: string;
  keyTakeaways: string[];
}

export interface ComparisonEntry {
  paperId: string;
  paperTitle: string;
  summary: string;
}

export interface ComparisonDimension {
  dimension: string;
  entries: ComparisonEntry[];
}

export interface PaperComparisonResult {
  id: string;
  paperIds: string[];
  paperTitles: string[];
  corpusHash: string;
  generatedAt: string;
  modelUsed: string;
  synthesisOverview: string;
  dimensions: ComparisonDimension[];
}

export interface GapEvidenceItem {
  paperId: string;
  paperTitle: string;
  pageNumbers: number[];
  category: string;
  observation: string;
  evidenceExcerpt: string;
}

export interface GapHypothesisItem {
  title: string;
  hypothesis: string;
  rationale: string;
  potentialDirection: string;
  groundedInPaperIds: string[];
}

export interface CommonThemeItem {
  theme: string;
  description: string;
  supportingPaperIds: string[];
}

export interface ResearchGapResult {
  id: string;
  paperIds: string[];
  paperTitles: string[];
  corpusHash: string;
  generatedAt: string;
  modelUsed: string;
  commonThemes: CommonThemeItem[];
  evidenceFound: GapEvidenceItem[];
  aiHypotheses: GapHypothesisItem[];
  underexploredTopics: string[];
  missingMethodologies: string[];
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  institution: string;
  role: string;
  isDemoUser: boolean;
}

export interface UserPreferences {
  responseLength: 'concise' | 'detailed';
  citationStyle: 'APA' | 'IEEE' | 'MLA';
  autoSuggestQuestions: boolean;
}

export interface WorkspaceNotification {
  id: string;
  title: string;
  detail: string;
  createdAt: string;
  read: boolean;
}
