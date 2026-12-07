import { useMemo, useState } from 'react';
import { AlertCircle, GitCompare, RefreshCw } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { LoadingState } from '../components/ui/LoadingState';
import type {
  PaperComparisonResult,
  ResearchDocument,
  StructuredSummary,
} from '../types/research';
import { buildCompactPaperContext, computeCorpusHash } from '../utils/chunking';
import { comparePapersRequest } from '../services/aiClient';
import { formatShortDate } from '../utils/validation';

interface ComparePageProps {
  documents: ResearchDocument[];
  summaries: StructuredSummary[];
  comparisons: PaperComparisonResult[];
  onSaveComparison: (result: PaperComparisonResult) => Promise<void>;
}

export function ComparePage({
  documents,
  summaries,
  comparisons,
  onSaveComparison,
}: ComparePageProps) {
  const completedDocs = useMemo(
    () => documents.filter((d) => d.status === 'completed'),
    [documents]
  );

  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    completedDocs.slice(0, 2).map((d) => d.id)
  );
  const [isComparing, setIsComparing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selectedDocs = useMemo(
    () => completedDocs.filter((d) => selectedIds.includes(d.id)),
    [completedDocs, selectedIds]
  );

  const corpusHash = useMemo(
    () => computeCorpusHash(selectedDocs.map((d) => `${d.id}:${d.contentHash}`)),
    [selectedDocs]
  );

  const cachedComparison = useMemo(
    () => comparisons.find((c) => c.corpusHash === corpusHash) ?? null,
    [comparisons, corpusHash]
  );

  const toggleSelection = (id: string) => {
    setErrorMsg(null);
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 5) {
        setErrorMsg('You can compare up to 5 papers at once to stay within compact token limits.');
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleCompare = async (forceRegenerate: boolean) => {
    if (selectedDocs.length < 2) {
      setErrorMsg('Select at least 2 papers to generate a comparison.');
      return;
    }
    if (cachedComparison && !forceRegenerate) return;

    setErrorMsg(null);
    setIsComparing(true);

    try {
      const payloadPapers = selectedDocs.map((doc) => {
        const existingSummary = summaries.find(
          (s) => s.documentId === doc.id && s.contentHash === doc.contentHash
        );
        if (existingSummary) {
          return {
            id: doc.id,
            title: doc.title,
            context: [
              `Objective: ${existingSummary.researchObjective}`,
              `Problem: ${existingSummary.problemStatement}`,
              `Methodology: ${existingSummary.methodology}`,
              `Dataset: ${existingSummary.dataset}`,
              `Algorithms: ${existingSummary.algorithms}`,
              `Results: ${existingSummary.results}`,
              `Limitations: ${existingSummary.limitations}`,
              `Future Scope: ${existingSummary.futureScope}`,
            ].join('\n'),
          };
        }
        return {
          id: doc.id,
          title: doc.title,
          context: buildCompactPaperContext(doc.pages, 6500).context,
        };
      });

      const response = await comparePapersRequest({
        papers: payloadPapers,
        forceRegenerate,
      });

      const record: PaperComparisonResult = {
        id: `cmp-${corpusHash}`,
        paperIds: selectedDocs.map((d) => d.id),
        paperTitles: selectedDocs.map((d) => d.title),
        corpusHash,
        generatedAt: new Date().toISOString(),
        modelUsed: response.modelUsed,
        synthesisOverview: response.synthesisOverview,
        dimensions: response.dimensions,
      };
      await onSaveComparison(record);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Comparison request failed.');
    } finally {
      setIsComparing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
            Paper Comparison
          </h1>
          <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
            Select two or more papers to compare objectives, methodologies, algorithms,
            datasets, results, limitations, and contributions.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {cachedComparison && (
            <Button
              variant="secondary"
              size="sm"
              loading={isComparing}
              icon={<RefreshCw className="w-4 h-4" aria-hidden="true" />}
              onClick={() => void handleCompare(true)}
            >
              Regenerate
            </Button>
          )}
          {!cachedComparison && (
            <Button
              loading={isComparing}
              disabled={selectedDocs.length < 2}
              icon={<GitCompare className="w-4 h-4" aria-hidden="true" />}
              onClick={() => void handleCompare(false)}
            >
              Compare {selectedDocs.length} Papers
            </Button>
          )}
        </div>
      </div>

      {/* Paper Selection Checklist */}
      <Card>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
            Select Papers to Compare ({selectedDocs.length} selected, min. 2)
          </h2>
        </div>

        {completedDocs.length < 2 ? (
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
            At least 2 completed documents are required for comparison.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {completedDocs.map((doc) => {
              const checked = selectedIds.includes(doc.id);
              return (
                <label
                  key={doc.id}
                  className={`flex items-start gap-2.5 p-3 rounded-lg border cursor-pointer transition-colors ${
                    checked
                      ? 'border-[#6366F1] dark:border-[#818CF8] bg-indigo-50/50 dark:bg-[#1E293B]'
                      : 'border-[#E2E8F0] dark:border-[#263244] hover:bg-slate-50 dark:hover:bg-[#1E293B]/50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleSelection(doc.id)}
                    className="mt-0.5 rounded border-[#E2E8F0] dark:border-[#263244] text-[#6366F1] focus:ring-[#6366F1]"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] line-clamp-2">
                      {doc.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                      {doc.pageCount} pages · {doc.category}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        )}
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

      {isComparing ? (
        <LoadingState
          title="Comparing selected research papers…"
          subtitle="Aligning objectives, algorithms, datasets, metrics, and limitations."
        />
      ) : !cachedComparison ? (
        <Card className="text-center py-12">
          <GitCompare
            className="w-8 h-8 text-[#64748B]/40 dark:text-[#94A3B8]/40 mx-auto mb-3"
            aria-hidden="true"
          />
          <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            Select papers above and run comparison
          </p>
          <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8] max-w-md mx-auto">
            Cached summaries are reused automatically to minimize Gemini API token usage.
          </p>
        </Card>
      ) : (
        <div className="space-y-6">
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <h2 className="text-xs font-semibold text-[#6366F1] dark:text-[#818CF8]">
                Comparative Synthesis
              </h2>
              <span className="text-xs text-[#64748B] dark:text-[#94A3B8] font-mono">
                {formatShortDate(cachedComparison.generatedAt)} · {cachedComparison.modelUsed}
              </span>
            </div>
            <p className="text-sm text-[#0F172A] dark:text-[#F8FAFC] leading-relaxed">
              {cachedComparison.synthesisOverview}
            </p>
          </Card>

          <Card padding="none">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F0] dark:border-[#263244] bg-[#F8FAFC] dark:bg-[#0F172A] text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    <th className="py-3.5 px-5 w-48">Criterion</th>
                    {selectedDocs.map((doc) => (
                      <th key={doc.id} className="py-3.5 px-4 min-w-[220px]">
                        {doc.title}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#263244] text-xs leading-relaxed">
                  {cachedComparison.dimensions.map((dim) => (
                    <tr
                      key={dim.dimension}
                      className="align-top hover:bg-slate-50/60 dark:hover:bg-[#1E293B]/35"
                    >
                      <td className="py-4 px-5 font-semibold text-[#0F172A] dark:text-[#F8FAFC] bg-[#F8FAFC]/60 dark:bg-[#0F172A]/60">
                        {dim.dimension}
                      </td>
                      {selectedDocs.map((doc) => {
                        const entry =
                          dim.entries.find((e) => e.paperId === doc.id) ??
                          dim.entries.find((e) =>
                            e.paperTitle.toLowerCase().includes(doc.title.slice(0, 18).toLowerCase())
                          );
                        return (
                          <td
                            key={doc.id}
                            className="py-4 px-4 text-[#0F172A] dark:text-[#F8FAFC]"
                          >
                            {entry?.summary ?? 'Not specified in paper.'}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
