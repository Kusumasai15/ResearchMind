import { useMemo, useState } from 'react';
import { History, MessageSquare, Search, Trash2 } from 'lucide-react';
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
}

export function HistoryPage({
  conversations,
  onOpenConversation,
  onDeleteConversation,
  onStartNewChat,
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Chat History
          </h1>
          <p className="mt-1 text-sm text-slate-600">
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

      <div className="relative max-w-md">
        <Search
          className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search conversations, papers, or answers…"
          aria-label="Search chat history"
          className="w-full h-10 pl-9 pr-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
        />
      </div>

      {filtered.length === 0 ? (
        <Card className="text-center py-12">
          <History className="w-8 h-8 text-slate-300 mx-auto mb-3" aria-hidden="true" />
          <p className="text-sm font-semibold text-slate-900">
            {conversations.length === 0
              ? 'No saved conversations yet'
              : 'No conversations match your search'}
          </p>
          <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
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
        <Card padding="none">
          <div className="divide-y divide-slate-100">
            {filtered.map((conv) => {
              const lastMsg = conv.messages[conv.messages.length - 1];
              return (
                <div
                  key={conv.id}
                  className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {conv.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 truncate">
                      {conv.documentTitle} ·{' '}
                      <span className="tabular-nums">{conv.messages.length} messages</span> ·{' '}
                      {formatShortDate(conv.updatedAt)}
                    </p>
                    {lastMsg && (
                      <p className="mt-1.5 text-xs text-slate-600 line-clamp-1">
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
                      className="p-2 text-slate-400 hover:text-rose-700 rounded-lg hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Conversation"
        description="This removes the conversation transcript from local browser storage."
      >
        {deleteTarget && (
          <div>
            <p className="text-sm text-slate-700">
              Delete conversation{' '}
              <span className="font-semibold text-slate-900">{deleteTarget.title}</span>?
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
