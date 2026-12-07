import {
  ArrowUpRight,
  Compass,
  FileText,
  GitCompare,
  MessageSquare,
  UploadCloud,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { StatusLabel } from '../components/ui/StatusLabel';
import type {
  Conversation,
  ResearchDocument,
  ResearchGapResult,
  ScreenRoute,
  StructuredSummary,
  UserProfile,
} from '../types/research';
import { formatFileSize, formatShortDate } from '../utils/validation';

interface DashboardPageProps {
  user: UserProfile;
  documents: ResearchDocument[];
  conversations: Conversation[];
  summaries: StructuredSummary[];
  gapAnalyses: ResearchGapResult[];
  onNavigate: (route: ScreenRoute) => void;
  onOpenDocumentInChat: (docId: string) => void;
  onOpenDocumentInSummarizer: (docId: string) => void;
  onOpenConversation: (convId: string) => void;
}

export function DashboardPage({
  user,
  documents,
  conversations,
  summaries,
  gapAnalyses,
  onNavigate,
  onOpenDocumentInChat,
  onOpenDocumentInSummarizer,
  onOpenConversation,
}: DashboardPageProps) {
  const totalGapsDiscovered = gapAnalyses.reduce(
    (sum, g) => sum + g.evidenceFound.length + g.aiHypotheses.length,
    0
  );
  const totalPagesIndexed = documents.reduce((sum, d) => sum + d.pageCount, 0);

  const categoryBreakdown = documents.reduce<Record<string, number>>((acc, doc) => {
    const key = doc.category || 'General Research';
    acc[key] = (acc[key] ?? 0) + 1;
    return acc;
  }, {});

  const categoryEntries = Object.entries(categoryBreakdown).sort((a, b) => b[1] - a[1]);

  const recentActivity = [
    ...conversations.map((c) => ({
      id: `conv-${c.id}`,
      kind: 'Conversation' as const,
      title: c.title,
      detail: `${c.messages.length} messages · ${c.documentTitle}`,
      date: c.updatedAt,
      onClick: () => onOpenConversation(c.id),
    })),
    ...gapAnalyses.map((g) => ({
      id: `gap-${g.id}`,
      kind: 'Gap Analysis' as const,
      title: `Gap synthesis across ${g.paperIds.length} paper(s)`,
      detail: `${g.evidenceFound.length} cited findings · ${g.aiHypotheses.length} hypotheses`,
      date: g.generatedAt,
      onClick: () => onNavigate('gaps'),
    })),
    ...documents.map((d) => ({
      id: `doc-${d.id}`,
      kind: d.isSample ? ('Sample Paper' as const) : ('Uploaded PDF' as const),
      title: d.title,
      detail: `${d.pageCount} pages · ${d.category}`,
      date: d.uploadedAt,
      onClick: () => onOpenDocumentInChat(d.id),
    })),
  ]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 6);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
            Welcome back, {user.name}
          </h1>
          <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
            {user.institution} · Manage PDF manuscripts, grounded Q&A threads, and literature
            gap synthesis.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <Button
            variant="secondary"
            icon={<MessageSquare className="w-4 h-4" aria-hidden="true" />}
            onClick={() => onNavigate('chat')}
          >
            Open Research Chat
          </Button>
          <Button
            icon={<UploadCloud className="w-4 h-4" aria-hidden="true" />}
            onClick={() => onNavigate('documents')}
          >
            Upload Paper
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('documents')}
          className="text-left bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#263244] rounded-xl p-5 rm-interactive-card cursor-pointer group"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
              Total Uploaded Papers
            </p>
            <ArrowUpRight
              className="w-3.5 h-3.5 text-[#64748B] dark:text-[#94A3B8] opacity-70 group-hover:opacity-100 group-hover:text-[#6366F1] dark:group-hover:text-[#818CF8] transition-all duration-200"
              aria-hidden="true"
            />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-[#0F172A] dark:text-[#F8FAFC] tabular-nums">
            {documents.length}
          </p>
          <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8] tabular-nums">
            {totalPagesIndexed} pages indexed
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('history')}
          className="text-left bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#263244] rounded-xl p-5 rm-interactive-card cursor-pointer group"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
              Total Conversations
            </p>
            <ArrowUpRight
              className="w-3.5 h-3.5 text-[#64748B] dark:text-[#94A3B8] opacity-70 group-hover:opacity-100 group-hover:text-[#6366F1] dark:group-hover:text-[#818CF8] transition-all duration-200"
              aria-hidden="true"
            />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-[#0F172A] dark:text-[#F8FAFC] tabular-nums">
            {conversations.length}
          </p>
          <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
            Saved locally across sessions
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('gaps')}
          className="text-left bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#263244] rounded-xl p-5 rm-interactive-card cursor-pointer group"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
              Research Gaps Discovered
            </p>
            <ArrowUpRight
              className="w-3.5 h-3.5 text-[#64748B] dark:text-[#94A3B8] opacity-70 group-hover:opacity-100 group-hover:text-[#6366F1] dark:group-hover:text-[#818CF8] transition-all duration-200"
              aria-hidden="true"
            />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-[#0F172A] dark:text-[#F8FAFC] tabular-nums">
            {totalGapsDiscovered}
          </p>
          <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8] tabular-nums">
            Across {gapAnalyses.length} analysis run(s)
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('summarizer')}
          className="text-left bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#263244] rounded-xl p-5 rm-interactive-card cursor-pointer group"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
              Cached Summaries
            </p>
            <ArrowUpRight
              className="w-3.5 h-3.5 text-[#64748B] dark:text-[#94A3B8] opacity-70 group-hover:opacity-100 group-hover:text-[#6366F1] dark:group-hover:text-[#818CF8] transition-all duration-200"
              aria-hidden="true"
            />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-[#0F172A] dark:text-[#F8FAFC] tabular-nums">
            {summaries.length}
          </p>
          <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
            Reused without extra API calls
          </p>
        </button>
      </div>

      <section aria-labelledby="quick-actions-heading">
        <h2
          id="quick-actions-heading"
          className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC] mb-3"
        >
          Quick Research Workflows
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('documents')}
            className="text-left bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#263244] rounded-xl p-4 rm-interactive-card cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <UploadCloud
                className="w-5 h-5 text-[#6366F1] dark:text-[#818CF8]"
                aria-hidden="true"
              />
              <ArrowUpRight
                className="w-4 h-4 text-[#64748B] dark:text-[#94A3B8] group-hover:text-[#6366F1] dark:group-hover:text-[#818CF8] transition-colors duration-200"
                aria-hidden="true"
              />
            </div>
            <p className="mt-3 text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              Upload PDF Paper
            </p>
            <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
              Extract page-by-page text for citation-verified analysis.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('summarizer')}
            className="text-left bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#263244] rounded-xl p-4 rm-interactive-card cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <FileText
                className="w-5 h-5 text-[#6366F1] dark:text-[#818CF8]"
                aria-hidden="true"
              />
              <ArrowUpRight
                className="w-4 h-4 text-[#64748B] dark:text-[#94A3B8] group-hover:text-[#6366F1] dark:group-hover:text-[#818CF8] transition-colors duration-200"
                aria-hidden="true"
              />
            </div>
            <p className="mt-3 text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              Summarize Paper
            </p>
            <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
              Generate an 8-section structured brief and export PDF.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('compare')}
            className="text-left bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#263244] rounded-xl p-4 rm-interactive-card cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <GitCompare
                className="w-5 h-5 text-[#6366F1] dark:text-[#818CF8]"
                aria-hidden="true"
              />
              <ArrowUpRight
                className="w-4 h-4 text-[#64748B] dark:text-[#94A3B8] group-hover:text-[#6366F1] dark:group-hover:text-[#818CF8] transition-colors duration-200"
                aria-hidden="true"
              />
            </div>
            <p className="mt-3 text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              Compare Papers
            </p>
            <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
              Contrast algorithms, datasets, and benchmarks in a table.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('gaps')}
            className="text-left bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#263244] rounded-xl p-4 rm-interactive-card cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <Compass
                className="w-5 h-5 text-[#6366F1] dark:text-[#818CF8]"
                aria-hidden="true"
              />
              <ArrowUpRight
                className="w-4 h-4 text-[#64748B] dark:text-[#94A3B8] group-hover:text-[#6366F1] dark:group-hover:text-[#818CF8] transition-colors duration-200"
                aria-hidden="true"
              />
            </div>
            <p className="mt-3 text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              Analyze Research Gaps
            </p>
            <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
              Separate cited evidence from AI-generated hypotheses.
            </p>
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 space-y-3" aria-labelledby="recent-docs-heading">
          <div className="flex items-center justify-between px-0.5">
            <h2
              id="recent-docs-heading"
              className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
            >
              Recently Uploaded Documents
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('documents')}
              className="text-xs font-medium text-[#6366F1] dark:text-[#818CF8] hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1] dark:focus-visible:ring-[#818CF8]"
            >
              View All
            </button>
          </div>

          {documents.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                No papers in your library yet
              </p>
              <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
                Upload a research PDF to start extracting citations and summaries.
              </p>
              <Button
                className="mt-4"
                size="sm"
                onClick={() => onNavigate('documents')}
              >
                Upload First Paper
              </Button>
            </Card>
          ) : (
            <div className="space-y-2.5">
              {documents.slice(0, 5).map((doc) => (
                <div
                  key={doc.id}
                  className="bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#263244] rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rm-interactive-card"
                >
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onOpenDocumentInChat(doc.id)}
                      className="text-left text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC] hover:text-[#6366F1] dark:hover:text-[#818CF8] transition-colors duration-200 truncate block max-w-full cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1] dark:focus-visible:ring-[#818CF8]"
                    >
                      {doc.title}
                    </button>
                    <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8] truncate">
                      {doc.category} · <span className="tabular-nums">{doc.pageCount} pages</span>{' '}
                      · <span className="tabular-nums">{formatFileSize(doc.fileSizeBytes)}</span>{' '}
                      · {formatShortDate(doc.uploadedAt)}
                      {doc.isSample ? ' · Sample' : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <StatusLabel status={doc.status} />
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => onOpenDocumentInChat(doc.id)}
                    >
                      Ask AI
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onOpenDocumentInSummarizer(doc.id)}
                    >
                      Summarize
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="lg:col-span-5 space-y-6">
          <section className="space-y-3" aria-labelledby="recent-activity-heading">
            <div className="flex items-center justify-between px-0.5">
              <h2
                id="recent-activity-heading"
                className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
              >
                Recent Research Activity
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('history')}
                className="text-xs font-medium text-[#6366F1] dark:text-[#818CF8] hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1] dark:focus-visible:ring-[#818CF8]"
              >
                Chat History
              </button>
            </div>
            {recentActivity.length === 0 ? (
              <Card>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8] text-center py-2">
                  Activity appears here as you upload papers, chat, and analyze gaps.
                </p>
              </Card>
            ) : (
              <div className="space-y-2.5">
                {recentActivity.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.onClick}
                    className="w-full bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#263244] rounded-xl px-4 py-3 text-left rm-interactive-card cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-[#6366F1] dark:text-[#818CF8]">
                        {item.kind}
                      </span>
                      <span className="text-[11px] text-[#64748B] dark:text-[#94A3B8] tabular-nums">
                        {formatShortDate(item.date)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC] truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-[#64748B] dark:text-[#94A3B8] truncate">
                      {item.detail}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </section>

          <button
            type="button"
            onClick={() => onNavigate('documents')}
            className="w-full text-left bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#263244] rounded-xl p-5 rm-interactive-card cursor-pointer group"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  Library Coverage Analytics
                </h2>
                <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
                  Document distribution by research topic
                </p>
              </div>
              <ArrowUpRight
                className="w-4 h-4 text-[#64748B] dark:text-[#94A3B8] group-hover:text-[#6366F1] dark:group-hover:text-[#818CF8] transition-colors duration-200 shrink-0"
                aria-hidden="true"
              />
            </div>
            {categoryEntries.length === 0 ? (
              <p className="mt-4 text-xs text-[#64748B] dark:text-[#94A3B8]">
                No documents to analyze yet.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {categoryEntries.map(([category, count]) => {
                  const pct = Math.round((count / Math.max(documents.length, 1)) * 100);
                  return (
                    <div key={category}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-medium text-[#0F172A] dark:text-[#F8FAFC] truncate pr-2">
                          {category}
                        </span>
                        <span className="font-mono text-[#64748B] dark:text-[#94A3B8] tabular-nums">
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 bg-slate-100 dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#263244] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#6366F1] dark:bg-[#818CF8] rounded-full transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
