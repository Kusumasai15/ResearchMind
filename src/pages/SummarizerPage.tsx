import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  FileText,
  RefreshCw,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { LoadingState } from '../components/ui/LoadingState';
import type { ResearchDocument, StructuredSummary } from '../types/research';
import { buildCompactPaperContext } from '../utils/chunking';
import { generatePaperSummary } from '../services/aiClient';
import { exportSummaryToPdf } from '../services/pdfExport';
import { formatShortDate } from '../utils/validation';

interface SummarizerPageProps {
  documents: ResearchDocument[];
  summaries: StructuredSummary[];
  activeDocumentId: string | null;
  onSelectDocument: (id: string) => void;
  onSaveSummary: (summary: StructuredSummary) => Promise<void>;
}

const SUMMARY_FIELDS: Array<{ key: keyof StructuredSummary; label: string }> = [
  { key: 'researchObjective', label: 'Research Objective' },
  { key: 'problemStatement', label: 'Problem Statement' },
  { key: 'methodology', label: 'Methodology' },
  { key: 'dataset', label: 'Dataset' },
  { key: 'algorithms', label: 'Algorithms' },
  { key: 'results', label: 'Results' },
  { key: 'limitations', label: 'Limitations' },
  { key: 'futureScope', label: 'Future Scope' },
];

export function SummarizerPage({
  documents,
  summaries,
  activeDocumentId,
  onSelectDocument,
  onSaveSummary,
}: SummarizerPageProps) {
  const completedDocs = useMemo(
    () => documents.filter((d) => d.status === 'completed'),
    [documents]
  );

  const selectedDoc =
    completedDocs.find((d) => d.id === activeDocumentId) ?? completedDocs[0] ?? null;

  const cachedSummary = useMemo(() => {
    if (!selectedDoc) return null;
    const match = summaries.find((s) => s.documentId === selectedDoc.id);
    if (!match || match.contentHash !== selectedDoc.contentHash) return null;
    return match;
  }, [selectedDoc, summaries]);

  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async (forceRegenerate: boolean) => {
    if (!selectedDoc || isGenerating) return;
    if (cachedSummary && !forceRegenerate) return;

    setErrorMsg(null);
    setIsGenerating(true);

    try {
      const compact = buildCompactPaperContext(selectedDoc.pages, 18000);
      const result = await generatePaperSummary({
        documentTitle: selectedDoc.title,
        compactContext: compact.context,
        totalPages: selectedDoc.pageCount,
        forceRegenerate,
      });

      const structured: StructuredSummary = {
        documentId: selectedDoc.id,
        contentHash: selectedDoc.contentHash,
        generatedAt: new Date().toISOString(),
        modelUsed: result.modelUsed,
        researchObjective: result.researchObjective,
        problemStatement: result.problemStatement,
        methodology: result.methodology,
        dataset: result.dataset,
        algorithms: result.algorithms,
        results: result.results,
        limitations: result.limitations,
        futureScope: result.futureScope,
        keyTakeaways: result.keyTakeaways ?? [],
      };
      await onSaveSummary(structured);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to generate summary.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async () => {
    if (!selectedDoc || !cachedSummary) return;
    const text = [
      selectedDoc.title,
      '',
      ...SUMMARY_FIELDS.map(
        ({ key, label }) => `${label}:\n${String(cachedSummary[key] ?? '')}\n`
      ),
      'Key Takeaways:',
      ...cachedSummary.keyTakeaways.map((t) => `- ${t}`),
    ].join('\n');
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
            Paper Summarizer
          </h1>
          <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
            Generate structured 8-part academic summaries. Cached summaries are reused
            automatically unless you request regeneration.
          </p>
        </div>

        {selectedDoc && cachedSummary && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              variant="secondary"
              size="sm"
              icon={
                copied ? (
                  <Check
                    className="w-4 h-4 text-emerald-700 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                ) : (
                  <Copy className="w-4 h-4" aria-hidden="true" />
                )
              }
              onClick={() => void handleCopy()}
            >
              {copied ? 'Copied' : 'Copy Summary'}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              icon={<Download className="w-4 h-4" aria-hidden="true" />}
              onClick={() => exportSummaryToPdf(selectedDoc.title, cachedSummary)}
            >
              Download PDF
            </Button>
            <Button
              variant="secondary"
              size="sm"
              loading={isGenerating}
              icon={<RefreshCw className="w-4 h-4" aria-hidden="true" />}
              onClick={() => void handleGenerate(true)}
            >
              Regenerate
            </Button>
          </div>
        )}
      </div>

      {/* Document Selector */}
      <Card>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex-1 min-w-0">
            <label
              htmlFor="summarizer-doc-select"
              className="block text-xs font-medium text-[#0F172A] dark:text-[#F8FAFC] mb-1.5"
            >
              Select Research Paper
            </label>
            <select
              id="summarizer-doc-select"
              value={selectedDoc?.id ?? ''}
              onChange={(e) => {
                onSelectDocument(e.target.value);
                setErrorMsg(null);
              }}
              className="w-full h-10 px-3 text-sm bg-white dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#263244] rounded-lg text-[#0F172A] dark:text-[#F8FAFC] focus:outline-none focus:border-[#6366F1] dark:focus:border-[#818CF8]"
            >
              {completedDocs.length === 0 ? (
                <option value="">No completed papers available</option>
              ) : (
                completedDocs.map((doc) => (
                  <option key={doc.id} value={doc.id}>
                    {doc.title} ({doc.pageCount} pages)
                  </option>
                ))
              )}
            </select>
          </div>

          {selectedDoc && !cachedSummary && (
            <Button
              loading={isGenerating}
              icon={<FileText className="w-4 h-4" aria-hidden="true" />}
              onClick={() => void handleGenerate(false)}
            >
              Generate Structured Summary
            </Button>
          )}
        </div>
      </Card>

      {errorMsg && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-sm text-rose-800 dark:text-rose-200 flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {isGenerating ? (
        <LoadingState
          title="Generating structured research summary…"
          subtitle="Extracting objectives, methodology, datasets, algorithms, results, and limitations via Gemini."
        />
      ) : !selectedDoc ? (
        <Card className="text-center py-12">
          <p className="text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC]">
            No paper selected
          </p>
          <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
            Upload a research PDF in My Documents to generate a structured summary.
          </p>
        </Card>
      ) : !cachedSummary ? (
        <Card className="text-center py-12">
          <FileText
            className="w-8 h-8 text-[#64748B]/40 dark:text-[#94A3B8]/40 mx-auto mb-3"
            aria-hidden="true"
          />
          <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            Ready to summarize "{selectedDoc.title}"
          </p>
          <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8] max-w-md mx-auto">
            To preserve your Gemini API credits, summaries are only generated when requested
            and cached locally for instant future access.
          </p>
          <Button className="mt-5" onClick={() => void handleGenerate(false)}>
            Generate Structured Summary
          </Button>
        </Card>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B] dark:text-[#94A3B8] px-1">
            <span>
              Cached for {selectedDoc.title} · Generated{' '}
              {formatShortDate(cachedSummary.generatedAt)}
            </span>
            <span className="font-mono">Model: {cachedSummary.modelUsed}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {SUMMARY_FIELDS.map(({ key, label }) => (
              <Card key={key}>
                <h2 className="text-xs font-semibold text-[#6366F1] dark:text-[#818CF8]">
                  {label}
                </h2>
                <p className="mt-2 text-sm text-[#0F172A] dark:text-[#F8FAFC] leading-relaxed whitespace-pre-wrap">
                  {String(cachedSummary[key] ?? 'Not specified.')}
                </p>
              </Card>
            ))}
          </div>

          {cachedSummary.keyTakeaways.length > 0 && (
            <Card>
              <h2 className="text-xs font-semibold text-[#6366F1] dark:text-[#818CF8]">
                Key Takeaways
              </h2>
              <ul className="mt-3 space-y-2 list-disc list-inside text-sm text-[#0F172A] dark:text-[#F8FAFC]">
                {cachedSummary.keyTakeaways.map((item, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {item}
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
