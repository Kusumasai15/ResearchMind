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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Welcome back, {user.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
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

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <p className="text-xs font-medium text-slate-500">Total Uploaded Papers</p>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {documents.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {totalPagesIndexed} pages indexed
          </p>
        </Card>

        <Card>
          <p className="text-xs font-medium text-slate-500">Total Conversations</p>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {conversations.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Saved locally across sessions</p>
        </Card>

        <Card>
          <p className="text-xs font-medium text-slate-500">Research Gaps Discovered</p>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {totalGapsDiscovered}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            Across {gapAnalyses.length} analysis run(s)
          </p>
        </Card>

        <Card>
          <p className="text-xs font-medium text-slate-500">Cached Summaries</p>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {summaries.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Reused without extra API calls</p>
        </Card>
      </div>

      {/* Quick Action Cards */}
      <section aria-labelledby="quick-actions-heading">
        <h2 id="quick-actions-heading" className="text-sm font-semibold text-slate-900 mb-3">
          Quick Research Workflows
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('documents')}
            className="text-left bg-white border border-slate-200 hover:border-indigo-300 rounded-xl p-4 transition-colors cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <UploadCloud className="w-5 h-5 text-indigo-700" aria-hidden="true" />
              <ArrowUpRight
                className="w-4 h-4 text-slate-400 group-hover:text-indigo-700 transition-colors"
                aria-hidden="true"
              />
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-900">Upload PDF Paper</p>
            <p className="mt-1 text-xs text-slate-500">
              Extract page-by-page text for citation-verified analysis.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('summarizer')}
            className="text-left bg-white border border-slate-200 hover:border-indigo-300 rounded-xl p-4 transition-colors cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <FileText className="w-5 h-5 text-indigo-700" aria-hidden="true" />
              <ArrowUpRight
                className="w-4 h-4 text-slate-400 group-hover:text-indigo-700 transition-colors"
                aria-hidden="true"
              />
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-900">Summarize Paper</p>
            <p className="mt-1 text-xs text-slate-500">
              Generate an 8-section structured brief and export PDF.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('compare')}
            className="text-left bg-white border border-slate-200 hover:border-indigo-300 rounded-xl p-4 transition-colors cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <GitCompare className="w-5 h-5 text-violet-700" aria-hidden="true" />
              <ArrowUpRight
                className="w-4 h-4 text-slate-400 group-hover:text-violet-700 transition-colors"
                aria-hidden="true"
              />
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-900">Compare Papers</p>
            <p className="mt-1 text-xs text-slate-500">
              Contrast algorithms, datasets, and benchmarks in a table.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('gaps')}
            className="text-left bg-white border border-slate-200 hover:border-indigo-300 rounded-xl p-4 transition-colors cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <Compass className="w-5 h-5 text-violet-700" aria-hidden="true" />
              <ArrowUpRight
                className="w-4 h-4 text-slate-400 group-hover:text-violet-700 transition-colors"
                aria-hidden="true"
              />
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-900">Analyze Research Gaps</p>
            <p className="mt-1 text-xs text-slate-500">
              Separate cited evidence from AI-generated hypotheses.
            </p>
          </button>
        </div>
      </section>

      {/* Main Split: Recently Uploaded Documents + Activity & Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7" padding="none">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">
              Recently Uploaded Documents
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('documents')}
              className="text-xs font-medium text-indigo-700 hover:text-indigo-800 cursor-pointer"
            >
              View All
            </button>
          </div>

          {documents.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-medium text-slate-900">No papers in your library yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Upload a research PDF to start extracting citations and summaries.
              </p>
              <Button
                className="mt-4"
                size="sm"
                onClick={() => onNavigate('documents')}
              >
                Upload First Paper
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {documents.slice(0, 5).map((doc) => (
                <div
                  key={doc.id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{doc.title}</p>
                    <p className="mt-0.5 text-xs text-slate-500 truncate">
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
        </Card>

        <div className="lg:col-span-5 space-y-6">
          {/* Recent Activity */}
          <Card padding="none">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">Recent Research Activity</h2>
              <button
                type="button"
                onClick={() => onNavigate('history')}
                className="text-xs font-medium text-indigo-700 hover:text-indigo-800 cursor-pointer"
              >
                Chat History
              </button>
            </div>
            {recentActivity.length === 0 ? (
              <p className="p-6 text-xs text-slate-500 text-center">
                Activity appears here as you upload papers, chat, and analyze gaps.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentActivity.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.onClick}
                    className="w-full px-5 py-3 text-left hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-indigo-700">
                        {item.kind}
                      </span>
                      <span className="text-[11px] text-slate-400 tabular-nums">
                        {formatShortDate(item.date)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm font-medium text-slate-900 truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-500 truncate">{item.detail}</p>
                  </button>
                ))}
              </div>
            )}
          </Card>

          {/* Research Analytics */}
          <Card>
            <h2 className="text-sm font-semibold text-slate-900">Library Coverage Analytics</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Document distribution by research topic
            </p>
            {categoryEntries.length === 0 ? (
              <p className="mt-4 text-xs text-slate-500">No documents to analyze yet.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {categoryEntries.map(([category, count]) => {
                  const pct = Math.round((count / Math.max(documents.length, 1)) * 100);
                  return (
                    <div key={category}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-medium text-slate-700 truncate pr-2">
                          {category}
                        </span>
                        <span className="font-mono text-slate-500 tabular-nums">
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-indigo-600 rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
