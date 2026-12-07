import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCompactPaperContext,
  chunkPages,
  computeContentHash,
  computeCorpusHash,
  retrieveRelevantPassages,
  sanitizeCitations,
} from './chunking';
import type { PageText } from '../types/research';

const samplePages: PageText[] = [
  {
    pageNumber: 1,
    wordCount: 45,
    text: 'Abstract: We evaluate Sparse Retrieval-Augmented Generation (SRAG) on biomedical QA benchmarks. Existing dense retrievers fail on rare clinical terminology.',
  },
  {
    pageNumber: 2,
    wordCount: 40,
    text: 'Methodology: Our hybrid index combines BM25 lexical scoring with cross-encoder reranking across 4.2 million PubMed abstracts.',
  },
  {
    pageNumber: 3,
    wordCount: 38,
    text: 'Results: SRAG achieves 78.4% F1 on BioASQ, outperforming baseline DPR by 6.2 points while cutting latency by 31%.',
  },
  {
    pageNumber: 4,
    wordCount: 36,
    text: 'Limitations and Future Work: Our benchmark only covers English abstracts; multilingual clinical validation remains unexplored.',
  },
];

test('computeContentHash is deterministic and changes on edit', () => {
  const h1 = computeContentHash('Paper A', samplePages);
  const h2 = computeContentHash('Paper A', samplePages);
  const h3 = computeContentHash('Paper A', [
    ...samplePages.slice(0, 3),
    { pageNumber: 4, wordCount: 5, text: 'Different conclusion.' },
  ]);
  assert.equal(h1, h2);
  assert.notEqual(h1, h3);
});

test('computeCorpusHash is order-independent for identical paper sets', () => {
  assert.equal(computeCorpusHash(['a:1', 'b:2']), computeCorpusHash(['b:2', 'a:1']));
});

test('chunkPages preserves page numbers and splits oversized pages cleanly', () => {
  const longText = Array.from({ length: 120 }, (_, i) => `token${i} evaluation metric`).join(' ');
  const chunks = chunkPages([{ pageNumber: 7, text: longText, wordCount: 360 }], 500, 60);
  assert.ok(chunks.length >= 3);
  assert.ok(chunks.every((c) => c.pageNumber === 7));
});

test('retrieveRelevantPassages prioritizes matching pages and respects char budget', () => {
  const hits = retrieveRelevantPassages('What F1 score did SRAG achieve on BioASQ?', samplePages, 2, 1000);
  assert.equal(hits.length, 2);
  assert.ok(hits.some((h) => h.pageNumber === 3));
});

test('buildCompactPaperContext includes page markers and respects character limit', () => {
  const compact = buildCompactPaperContext(samplePages, 500);
  assert.ok(compact.context.includes('[Page 1]'));
  assert.ok(compact.includedPages.length >= 1);
  assert.ok(compact.context.length <= 650);
});

test('sanitizeCitations drops fabricated page numbers', () => {
  const cleaned = sanitizeCitations(
    [
      { pageNumber: 3, quote: '78.4% F1 on BioASQ', relevance: 'Direct result' },
      { pageNumber: 99, quote: 'Hallucinated quote', relevance: 'Invalid page' },
    ],
    [1, 2, 3, 4]
  );
  assert.equal(cleaned.length, 1);
  assert.equal(cleaned[0].pageNumber, 3);
});
