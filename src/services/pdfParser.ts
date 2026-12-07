import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { PageText } from '../types/research';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export interface ParsedPdfResult {
  title: string;
  authors?: string;
  pageCount: number;
  pages: PageText[];
}

/**
 * Extracts text page-by-page from a PDF file using PDF.js while preserving
 * exact 1-indexed page numbers for grounded academic citations.
 */
export async function extractPdfPages(
  file: File,
  onProgress?: (currentPage: number, totalPages: number) => void
): Promise<ParsedPdfResult> {
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;

  let metadataTitle = '';
  let metadataAuthor = '';
  try {
    const meta = await pdf.getMetadata();
    const info = meta?.info as Record<string, unknown> | undefined;
    if (info && typeof info.Title === 'string' && info.Title.trim()) {
      metadataTitle = info.Title.trim();
    }
    if (info && typeof info.Author === 'string' && info.Author.trim()) {
      metadataAuthor = info.Author.trim();
    }
  } catch {
    // Metadata extraction is optional; fall back to filename
  }

  const pages: PageText[] = [];
  const totalPages = pdf.numPages;

  for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    const items = content.items as Array<{ str?: string; hasEOL?: boolean }>;

    const lines: string[] = [];
    let currentLine = '';
    for (const item of items) {
      const piece = item.str ?? '';
      currentLine += (currentLine && piece && !currentLine.endsWith(' ') ? ' ' : '') + piece;
      if (item.hasEOL) {
        lines.push(currentLine.trim());
        currentLine = '';
      }
    }
    if (currentLine.trim()) {
      lines.push(currentLine.trim());
    }

    const text = lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
    const words = text ? text.split(/\s+/).filter(Boolean).length : 0;

    pages.push({
      pageNumber: pageNum,
      text: text || '[No extractable text found on this page — scanned image or figure-only page]',
      wordCount: words,
    });

    onProgress?.(pageNum, totalPages);
  }

  const fallbackTitle = file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim();
  const firstPageLines = pages[0]?.text.split('\n').map((l) => l.trim()).filter(Boolean) ?? [];
  const inferredTitle =
    metadataTitle && metadataTitle.length > 4 && !/untitled|microsoft word/i.test(metadataTitle)
      ? metadataTitle
      : firstPageLines[0] && firstPageLines[0].length >= 10 && firstPageLines[0].length <= 160
        ? firstPageLines[0]
        : fallbackTitle;

  return {
    title: inferredTitle || fallbackTitle || 'Untitled Research Paper',
    authors: metadataAuthor || undefined,
    pageCount: totalPages,
    pages,
  };
}
