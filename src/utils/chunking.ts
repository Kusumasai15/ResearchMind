import type { CitationReference, PageText } from '../types/research';

export interface TextChunk {
  id: string;
  pageNumber: number;
  text: string;
  chunkIndex: number;
}

/**
 * Deterministic lightweight FNV-1a style hash for document content fingerprinting.
 * Used to avoid regenerating summaries/comparisons when document text is unchanged.
 */
export function computeContentHash(title: string, pages: PageText[]): string {
  const input =
    title +
    '::' +
    pages.map((p) => `${p.pageNumber}:${p.text}`).join('|');
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

export function computeCorpusHash(parts: string[]): string {
  const sorted = [...parts].sort().join('||');
  let h = 0x811c9dc5;
  for (let i = 0; i < sorted.length; i++) {
    h ^= sorted.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

/**
 * Splits extracted PDF pages into overlapping chunks while preserving exact page numbers.
 */
export function chunkPages(
  pages: PageText[],
  maxCharsPerChunk = 1600,
  overlapChars = 180
): TextChunk[] {
  const chunks: TextChunk[] = [];
  let chunkIndex = 0;

  for (const page of pages) {
    const cleaned = page.text.replace(/\s+/g, ' ').trim();
    if (!cleaned) continue;

    if (cleaned.length <= maxCharsPerChunk) {
      chunks.push({
        id: `p${page.pageNumber}-c${chunkIndex}`,
        pageNumber: page.pageNumber,
        text: cleaned,
        chunkIndex: chunkIndex++,
      });
      continue;
    }

    let start = 0;
    while (start < cleaned.length) {
      let end = Math.min(start + maxCharsPerChunk, cleaned.length);
      if (end < cleaned.length) {
        const lastSpace = cleaned.lastIndexOf(' ', end);
        if (lastSpace > start + maxCharsPerChunk * 0.6) {
          end = lastSpace;
        }
      }

      const slice = cleaned.slice(start, end).trim();
      if (slice) {
        chunks.push({
          id: `p${page.pageNumber}-c${chunkIndex}`,
          pageNumber: page.pageNumber,
          text: slice,
          chunkIndex: chunkIndex++,
        });
      }

      if (end >= cleaned.length) break;
      start = Math.max(end - overlapChars, start + 1);
    }
  }

  return chunks;
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'are', 'was', 'were',
  'have', 'has', 'had', 'not', 'but', 'what', 'which', 'when', 'where', 'who',
  'how', 'why', 'can', 'could', 'would', 'should', 'into', 'about', 'their',
  'there', 'they', 'them', 'paper', 'study', 'research', 'does', 'did',
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
}

/**
 * Retrieves the top-k most relevant page-aware chunks for a user question
 * so Gemini only receives compact, high-signal context rather than full PDFs.
 */
export function retrieveRelevantPassages(
  query: string,
  pages: PageText[],
  topK = 5,
  maxTotalChars = 9000
): Array<{ pageNumber: number; text: string; score: number }> {
  const chunks = chunkPages(pages, 1600, 150);
  if (chunks.length === 0) return [];

  const queryTerms = tokenize(query);
  const queryLower = query.toLowerCase().trim();

  const scored = chunks.map((chunk) => {
    const chunkLower = chunk.text.toLowerCase();
    let score = 0;

    if (queryLower.length > 4 && chunkLower.includes(queryLower)) {
      score += 12;
    }

    for (const term of queryTerms) {
      let occurrences = 0;
      let idx = chunkLower.indexOf(term);
      while (idx !== -1 && occurrences < 6) {
        occurrences++;
        idx = chunkLower.indexOf(term, idx + term.length);
      }
      if (occurrences > 0) {
        score += 2 + Math.log2(1 + occurrences);
      }
    }

    // Slight boost for early overview pages (page 1-2) and concluding pages
    if (chunk.pageNumber <= 2) score += 0.6;
    if (
      /abstract|conclusion|limitation|result|method|dataset|algorithm|future/i.test(
        chunk.text
      )
    ) {
      score += 0.8;
    }

    return {
      pageNumber: chunk.pageNumber,
      text: chunk.text,
      score,
    };
  });

  scored.sort((a, b) => b.score - a.score || a.pageNumber - b.pageNumber);

  const selected: Array<{ pageNumber: number; text: string; score: number }> = [];
  let charBudget = 0;

  for (const item of scored) {
    if (selected.length >= topK) break;
    if (charBudget + item.text.length > maxTotalChars && selected.length > 0) {
      continue;
    }
    selected.push(item);
    charBudget += item.text.length;
  }

  // Sort chronologically by pageNumber for coherent reading order
  return selected.sort((a, b) => a.pageNumber - b.pageNumber);
}

/**
 * Builds a compact page-marked representation of a paper for summarization,
 * comparison, or gap analysis—prioritizing key academic sections and staying
 * within strict character budgets to minimize Gemini token usage.
 */
export function buildCompactPaperContext(
  pages: PageText[],
  maxTotalChars = 14000
): { context: string; includedPages: number[] } {
  if (pages.length === 0) {
    return { context: '', includedPages: [] };
  }

  const prioritized = pages.map((page, index) => {
    let priority = 1;
    if (index === 0 || index === 1) priority += 5; // Title, abstract, intro
    if (index >= pages.length - 2) priority += 4; // Results, limitations, conclusion
    if (
      /abstract|introduction|methodology|method|algorithm|dataset|experiment|result|evaluation|limitation|conclusion|future work/i.test(
        page.text
      )
    ) {
      priority += 3;
    }
    return { page, priority };
  });

  prioritized.sort((a, b) => b.priority - a.priority || a.page.pageNumber - b.page.pageNumber);

  const chosen: PageText[] = [];
  let totalChars = 0;

  for (const item of prioritized) {
    const trimmed = item.page.text.replace(/\s+/g, ' ').trim();
    if (!trimmed) continue;
    const perPageLimit = Math.min(trimmed.length, 2600);
    if (totalChars + perPageLimit > maxTotalChars && chosen.length > 0) {
      continue;
    }
    chosen.push({
      ...item.page,
      text: trimmed.slice(0, perPageLimit),
    });
    totalChars += perPageLimit;
  }

  chosen.sort((a, b) => a.pageNumber - b.pageNumber);

  const context = chosen
    .map((p) => `[Page ${p.pageNumber}]\n${p.text}`)
    .join('\n\n');

  return {
    context,
    includedPages: chosen.map((p) => p.pageNumber),
  };
}

export function sanitizeCitations(
  citations: CitationReference[],
  validPages: number[]
): CitationReference[] {
  const validSet = new Set(validPages);
  return citations.filter((c) => validSet.has(c.pageNumber) && c.quote.trim().length > 0);
}
