import { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookCheck,
  Compass,
  Lightbulb,
  RefreshCw,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { LoadingState } from '../components/ui/LoadingState';
import type {
  ResearchDocument,
  ResearchGapResult,
  StructuredSummary,
} from '../types/research';
import { buildCompactPaperContext, computeCorpusHash } from '../utils/chunking';
import { analyzeResearchGapsRequest } from '../services/aiClient';
import { formatShortDate } from '../utils/validation';

interface GapAnalysisPageProps {
  documents: ResearchDocument[];
  summaries: StructuredSummary[];
  gapAnalyses: ResearchGapResult[];
  onSaveGapAnalysis: (result: ResearchGapResult) => Promise<void>;
  onOpenPaperInChat?: (docId: string) => void;
}

export function GapAnalysisPage({
  documents,
  summaries,
  gapAnalyses,
  onSaveGapAnalysis,
  onOpenPaperInChat,
}: GapAnalysisPageProps) {
  const completedDocs = useMemo(
    () => documents.filter((d) => d.status === 'completed'),
    [documents]
  );

  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    completedDocs.slice(0, 3).map((d) => d.id)
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selectedDocs = useMemo(
    () => completedDocs.filter((d) => selectedIds.includes(d.id)),
    [completedDocs, selectedIds]
  );

  const corpusHash = useMemo(
    () => computeCorpusHash(selectedDocs.map((d) => `${d.id}:${d.contentHash}`)),
    [selectedDocs]
  );

  const cachedGap = useMemo(
    () => gapAnalyses.find((g) => g.corpusHash === corpusHash) ?? null,
    [gapAnalyses, corpusHash]
  );

  const toggleDoc = (id: string) => {
    setErrorMsg(null);
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 6) {
        setErrorMsg('Select up to 6 papers per gap analysis run.');
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleAnalyze = async (forceRegenerate: boolean) => {
    if (selectedDocs.length === 0) {
      setErrorMsg('Select at least 1 paper to analyze research gaps.');
      return;
    }
    if (cachedGap && !forceRegenerate) return;

    setErrorMsg(null);
    setIsAnalyzing(true);

    try {
      const payloadPapers = selectedDocs.map((doc) => {
        const existingSummary = summaries.find(
          (s) => s.documentId === doc.id && s.contentHash === doc.contentHash
        );
        const pageContext = buildCompactPaperContext(doc.pages, 5500).context;
        const summaryHeader = existingSummary
          ? `Cached Summary:\nLimitations: ${existingSummary.limitations}\nFuture Scope: ${existingSummary.futureScope}\n\n`
          : '';
        return {
          id: doc.id,
          title: doc.title,
          context: `${summaryHeader}${pageContext}`,
        };
      });

      const response = await analyzeResearchGapsRequest({
        papers: payloadPapers,
        forceRegenerate,
      });

      const record: ResearchGapResult = {
        id: `gap-${corpusHash}`,
        paperIds: selectedDocs.map((d) => d.id),
        paperTitles: selectedDocs.map((d) => d.title),
        corpusHash,
        generatedAt: new Date().toISOString(),
        modelUsed: response.modelUsed,
        commonThemes: response.commonThemes,
        evidenceFound: response.evidenceFound,
        aiHypotheses: response.aiHypotheses,
        underexploredTopics: response.underexploredTopics,
        missingMethodologies: response.missingMethodologies,
      };
      await onSaveGapAnalysis(record);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gap analysis failed.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
            Research Gap Analysis
          </h1>
          <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
            Examine common themes and future directions while strictly separating direct paper
            evidence from AI-generated hypotheses.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {cachedGap ? (
            <Button
              variant="secondary"
              size="sm"
              loading={isAnalyzing}
              icon={<RefreshCw className="w-4 h-4" aria-hidden="true" />}
              onClick={() => void handleAnalyze(true)}
            >
              Regenerate Analysis
            </Button>
          ) : (
            <Button
              loading={isAnalyzing}
              disabled={selectedDocs.length === 0}
              icon={<Compass className="w-4 h-4" aria-hidden="true" />}
              onClick={() => void handleAnalyze(false)}
            >
              Analyze Research Gaps
            </Button>
          )}
        </div>
      </div>

      {/* Paper Selector */}
      <Card>
        <h2 className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8] mb-3">
          Corpus Selection ({selectedDocs.length} paper(s) selected)
        </h2>
        {completedDocs.length === 0 ? (
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
            Upload a research paper in My Documents to run gap analysis.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {completedDocs.map((doc) => {
              const checked = selectedIds.includes(doc.id);
              return (
                <label
                  key={doc.id}
                  className={`flex items-start gap-2.5 p-3.5 rounded-xl border cursor-pointer rm-interactive-card ${
                    checked
                      ? 'border-[#6366F1] dark:border-[#818CF8] bg-indigo-50/50 dark:bg-[#1E293B]'
                      : 'border-[#E2E8F0] dark:border-[#263244] bg-white dark:bg-[#111827]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleDoc(doc.id)}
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

      {isAnalyzing ? (
        <LoadingState
          title="Analyzing literature gaps and evidence…"
          subtitle="Extracting cited limitations and distinguishing AI hypotheses from verified text."
        />
      ) : !cachedGap ? (
        <Card className="text-center py-12">
          <Compass
            className="w-8 h-8 text-[#64748B]/40 dark:text-[#94A3B8]/40 mx-auto mb-3"
            aria-hidden="true"
          />
          <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            Select papers above and run Gap Analysis
          </p>
          <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8] max-w-md mx-auto">
            Results reuse cached summaries and page excerpts, and explicitly distinguish cited
            paper evidence from speculative AI suggestions.
          </p>
        </Card>
      ) : (
        <div className="space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B] dark:text-[#94A3B8] px-1">
            <span>
              Analyzed {cachedGap.paperIds.length} paper(s) · Generated{' '}
              {formatShortDate(cachedGap.generatedAt)}
            </span>
            <span className="font-mono">Model: {cachedGap.modelUsed}</span>
          </div>

          <section aria-labelledby="direct-evidence-heading" className="space-y-4">
            <div className="flex items-start gap-3">
              <BookCheck
                className="w-5 h-5 text-emerald-700 dark:text-emerald-400 mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <div>
                <h2
                  id="direct-evidence-heading"
                  className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]"
                >
                  1. Evidence Directly Found in Uploaded Papers
                </h2>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                  Explicit limitations, unanswered questions, and future work stated by the
                  authors with supporting page references.
                </p>
              </div>
            </div>

            {cachedGap.evidenceFound.length === 0 ? (
              <Card>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                  No explicit page-cited limitation statements were extracted from the selected
                  excerpts.
                </p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {cachedGap.evidenceFound.map((ev, idx) => {
                  const matchedDoc =
                    documents.find(
                      (d) => d.title.toLowerCase() === ev.paperTitle.toLowerCase()
                    ) ?? selectedDocs[0];
                  return (
                    <Card key={idx} interactive={Boolean(matchedDoc && onOpenPaperInChat)} className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-emerald-800 dark:text-emerald-400 capitalize">
                          {ev.category.replace(/_/g, ' ')}
                        </span>
                        <span className="font-mono text-[#64748B] dark:text-[#94A3B8]">
                          {ev.pageNumbers.length > 0
                            ? `Page ${ev.pageNumbers.join(', ')}`
                            : 'Page ref unavailable'}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                        {ev.paperTitle}
                      </p>
                      <p className="text-sm text-[#0F172A] dark:text-[#F8FAFC] leading-relaxed">
                        {ev.observation}
                      </p>
                      <blockquote className="p-3 bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#263244] rounded-lg text-xs text-[#64748B] dark:text-[#94A3B8] italic leading-relaxed">
                        "{ev.evidenceExcerpt}"
                      </blockquote>
                      {matchedDoc && onOpenPaperInChat && (
                        <div className="pt-1 flex justify-end">
                          <button
                            type="button"
                            onClick={() => onOpenPaperInChat(matchedDoc.id)}
                            className="text-xs font-medium text-[#6366F1] dark:text-[#818CF8] hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1] dark:focus-visible:ring-[#818CF8]"
                          >
                            Verify in Research Chat
                          </button>
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>
            )}
          </section>

          <section aria-labelledby="ai-hypotheses-heading" className="space-y-4">
            <div className="flex items-start gap-3">
              <Lightbulb
                className="w-5 h-5 text-[#6366F1] dark:text-[#818CF8] mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <div>
                <h2
                  id="ai-hypotheses-heading"
                  className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]"
                >
                  2. AI-Generated Hypotheses & Proposed Research Directions
                </h2>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                  Synthesized suggestions and open hypotheses inferred across papers. These are
                  exploratory directions, not proven gaps explicitly claimed by the authors.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {cachedGap.aiHypotheses.map((hyp, idx) => {
                const targetDoc = selectedDocs[0] ?? completedDocs[0];
                return (
                  <Card
                    key={idx}
                    interactive={Boolean(targetDoc && onOpenPaperInChat)}
                    className="bg-[#F8FAFC]/60 dark:bg-[#0F172A] space-y-2"
                  >
                    <p className="text-xs font-semibold text-[#6366F1] dark:text-[#818CF8]">
                      Hypothesis {idx + 1} · AI Suggestion
                    </p>
                    <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                      {hyp.title}
                    </h3>
                    <p className="text-xs text-[#0F172A] dark:text-[#F8FAFC] leading-relaxed">
                      {hyp.hypothesis}
                    </p>
                    <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                      <span className="font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                        Rationale:
                      </span>{' '}
                      {hyp.rationale}
                    </p>
                    <p className="text-xs text-[#4F46E5] dark:text-[#818CF8]">
                      <span className="font-medium">Direction:</span> {hyp.potentialDirection}
                    </p>
                    {targetDoc && onOpenPaperInChat && (
                      <div className="pt-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => onOpenPaperInChat(targetDoc.id)}
                          className="text-xs font-medium text-[#6366F1] dark:text-[#818CF8] hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1] dark:focus-visible:ring-[#818CF8]"
                        >
                          Explore in Research Chat
                        </button>
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <Card>
              <h3 className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8] mb-3">
                Common Research Themes
              </h3>
              <div className="space-y-3">
                {cachedGap.commonThemes.map((t, idx) => (
                  <div
                    key={idx}
                    className="pb-3 border-b border-[#E2E8F0] dark:border-[#263244] last:border-b-0 last:pb-0"
                  >
                    <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                      {t.theme}
                    </p>
                    <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
                      {t.description}
                    </p>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <h3 className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8] mb-3">
                Underexplored Topics
              </h3>
              <ul className="space-y-2 text-xs text-[#0F172A] dark:text-[#F8FAFC] list-disc list-inside">
                {cachedGap.underexploredTopics.map((topic, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {topic}
                  </li>
                ))}
              </ul>
            </Card>

            <Card>
              <h3 className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8] mb-3">
                Missing Methodologies
              </h3>
              <ul className="space-y-2 text-xs text-[#0F172A] dark:text-[#F8FAFC] list-disc list-inside">
                {cachedGap.missingMethodologies.map((method, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {method}
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
