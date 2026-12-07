import { useMemo, useState } from 'react';
import { ArrowLeft, History, MessageSquare, Search, Trash2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import type { Conversation } from '../types/research';
import { formatShortDate } from '../utils/validation';

interface HistoryPageProps {
  conversations: Conversation[];
  onOpenConversation: (convId: string) => void;
  onDeleteConversation: (convId: string) => Promise<void>;
  onStartNewChat: () => void;
  onBack: () => void;
}

export function HistoryPage({
  conversations,
  onOpenConversation,
  onDeleteConversation,
  onStartNewChat,
  onBack,
}: HistoryPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Conversation | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.documentTitle.toLowerCase().includes(q) ||
        c.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  }, [conversations, searchQuery]);

  return (
    <div className="space-y-6">
      <div>
        <button
          type="button"
          onClick={onBack}
          title="Go Back"
          aria-label="Go Back"
          className="rm-interactive-btn mb-3 inline-flex items-center gap-1.5 h-9 px-3 text-sm font-medium rounded-lg border border-[#E2E8F0] dark:border-[#263244] bg-white dark:bg-[#111827] text-[#0F172A] dark:text-[#F8FAFC] hover:text-[#4F46E5] dark:hover:text-[#818CF8] hover:border-[#6366F1]/55 dark:hover:border-[#818CF8]/55 hover:bg-indigo-50/40 dark:hover:bg-[#1E293B] shadow-xs cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1] dark:focus-visible:ring-[#818CF8] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0B1120]"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Back</span>
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
              Chat History
            </h1>
            <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
              Revisit saved research conversations, grounded answers, and source citations.
            </p>
          </div>

          <Button
            icon={<MessageSquare className="w-4 h-4" aria-hidden="true" />}
            onClick={onStartNewChat}
          >
            New Research Chat
          </Button>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search
          className="w-4 h-4 text-[#64748B] dark:text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search conversations, papers, or answers…"
          aria-label="Search chat history"
          className="w-full h-10 pl-9 pr-3 text-sm bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#263244] rounded-lg text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#64748B] dark:placeholder:text-[#94A3B8] focus:outline-none focus:border-[#6366F1] dark:focus:border-[#818CF8]"
        />
      </div>

      {filtered.length === 0 ? (
        <Card className="text-center py-12">
          <History
            className="w-8 h-8 text-[#64748B]/40 dark:text-[#94A3B8]/40 mx-auto mb-3"
            aria-hidden="true"
          />
          <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            {conversations.length === 0
              ? 'No saved conversations yet'
              : 'No conversations match your search'}
          </p>
          <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8] max-w-sm mx-auto">
            {conversations.length === 0
              ? 'Start asking questions in AI Research Chat and your threads will be persisted here.'
              : 'Try searching with a different keyword or paper title.'}
          </p>
          {conversations.length === 0 && (
            <Button className="mt-5" size="sm" onClick={onStartNewChat}>
              Start First Conversation
            </Button>
          )}
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((conv) => {
            const lastMsg = conv.messages[conv.messages.length - 1];
            return (
              <div
                key={conv.id}
                className="bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#263244] rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rm-interactive-card"
              >
                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => onOpenConversation(conv.id)}
                    className="text-left text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC] hover:text-[#6366F1] dark:hover:text-[#818CF8] transition-colors duration-200 truncate block max-w-full cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1] dark:focus-visible:ring-[#818CF8]"
                  >
                    {conv.title}
                  </button>
                  <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8] truncate">
                    {conv.documentTitle} ·{' '}
                    <span className="tabular-nums">{conv.messages.length} messages</span> ·{' '}
                    {formatShortDate(conv.updatedAt)}
                  </p>
                  {lastMsg && (
                    <p className="mt-1.5 text-xs text-[#64748B] dark:text-[#94A3B8] line-clamp-1">
                      {lastMsg.role === 'user' ? 'You: ' : 'ResearchMind: '}
                      {lastMsg.content}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => onOpenConversation(conv.id)}
                  >
                    Open Conversation
                  </Button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(conv)}
                    aria-label={`Delete conversation '${conv.title}'`}
                    className="rm-interactive-btn p-2 text-[#64748B] dark:text-[#94A3B8] hover:text-rose-700 dark:hover:text-rose-400 rounded-lg border border-transparent hover:border-rose-200 dark:hover:border-rose-900/60 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Conversation"
        description="This removes the conversation transcript from local browser storage."
      >
        {deleteTarget && (
          <div>
            <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">
              Delete conversation{' '}
              <span className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                {deleteTarget.title}
              </span>
              ?
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={async () => {
                  const id = deleteTarget.id;
                  setDeleteTarget(null);
                  await onDeleteConversation(id);
                }}
              >
                Delete
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
