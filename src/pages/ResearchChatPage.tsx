import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  FilePlus2,
  FileText,
  Loader2,
  MessageSquare,
  Plus,
  Search,
  Send,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import type {
  ChatMessage,
  CitationReference,
  Conversation,
  ResearchDocument,
  UserPreferences,
} from '../types/research';
import { retrieveRelevantPassages, sanitizeCitations } from '../utils/chunking';
import { askResearchQuestion } from '../services/aiClient';
import { formatShortDate, validatePdfFile } from '../utils/validation';

interface ResearchChatPageProps {
  documents: ResearchDocument[];
  conversations: Conversation[];
  activeDocumentId: string | null;
  activeConversationId: string | null;
  preferences: UserPreferences;
  onSelectDocument: (docId: string) => void;
  onSelectConversation: (convId: string | null) => void;
  onSaveConversation: (conv: Conversation) => Promise<void>;
  onUploadFile: (file: File, category: string) => Promise<ResearchDocument>;
}

const DEFAULT_SUGGESTED_QUESTIONS = [
  'What is the main research objective and problem statement of this paper?',
  'Which datasets, baselines, and algorithms were used in the evaluation?',
  'What quantitative performance results and limitations are reported?',
];

export function ResearchChatPage({
  documents,
  conversations,
  activeDocumentId,
  activeConversationId,
  preferences,
  onSelectDocument,
  onSelectConversation,
  onSaveConversation,
  onUploadFile,
}: ResearchChatPageProps) {
  const completedDocs = useMemo(
    () => documents.filter((d) => d.status === 'completed'),
    [documents]
  );

  const activeDoc =
    completedDocs.find((d) => d.id === activeDocumentId) ?? completedDocs[0] ?? null;

  const activeConversation = useMemo(
    () =>
      conversations.find((c) => c.id === activeConversationId) ??
      (activeDoc
        ? conversations.find((c) => c.documentId === activeDoc.id) ?? null
        : null),
    [conversations, activeConversationId, activeDoc]
  );

  const [docSearch, setDocSearch] = useState('');
  const [questionInput, setQuestionInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedPageToInspect, setSelectedPageToInspect] = useState<number | null>(null);
  const [rightTab, setRightTab] = useState<'citations' | 'pages'>('citations');
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const quickUploadRef = useRef<HTMLInputElement>(null);

  const filteredDocs = useMemo(() => {
    const q = docSearch.trim().toLowerCase();
    if (!q) return completedDocs;
    return completedDocs.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.fileName.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q)
    );
  }, [completedDocs, docSearch]);

  const messages = activeConversation?.messages ?? [];

  const latestCitedMessage = useMemo(() => {
    if (selectedMessageId) {
      const explicit = messages.find((m) => m.id === selectedMessageId && m.role === 'assistant');
      if (explicit) return explicit;
    }
    return [...messages].reverse().find((m) => m.role === 'assistant') ?? null;
  }, [messages, selectedMessageId]);

  const handleQuickUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setErrorMsg(null);
    const file = files[0];
    const check = validatePdfFile({ name: file.name, type: file.type, size: file.size });
    if (!check.valid) {
      setErrorMsg(check.error ?? 'Invalid PDF file.');
      return;
    }
    try {
      const created = await onUploadFile(file, 'Uploaded Research');
      onSelectDocument(created.id);
      onSelectConversation(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to parse PDF.');
    } finally {
      if (quickUploadRef.current) quickUploadRef.current.value = '';
    }
  };

  const handleSendQuestion = async (rawQuestion?: string) => {
    const text = (rawQuestion ?? questionInput).trim();
    if (!text || !activeDoc || isSending) return;

    setErrorMsg(null);
    setQuestionInput('');
    setIsSending(true);

    const now = new Date().toISOString();
    const userMessage: ChatMessage = {
      id: `msg-u-${Date.now()}`,
      role: 'user',
      content: text,
      createdAt: now,
    };

    const existingMessages = activeConversation?.messages ?? [];
    const baseConv: Conversation = activeConversation
      ? {
          ...activeConversation,
          updatedAt: now,
          messages: [...existingMessages, userMessage],
        }
      : {
          id: `conv-${Date.now()}`,
          title: text.length > 56 ? `${text.slice(0, 56)}…` : text,
          documentId: activeDoc.id,
          documentTitle: activeDoc.title,
          createdAt: now,
          updatedAt: now,
          messages: [userMessage],
        };

    await onSaveConversation(baseConv);
    onSelectConversation(baseConv.id);

    try {
      const passages = retrieveRelevantPassages(text, activeDoc.pages, 5, 9000);
      const validPages = passages.map((p) => p.pageNumber);

      const response = await askResearchQuestion({
        documentId: activeDoc.id,
        documentTitle: activeDoc.title,
        question: text,
        passages: passages.map((p) => ({ pageNumber: p.pageNumber, text: p.text })),
        history: existingMessages.slice(-4).map((m) => ({ role: m.role, content: m.content })),
        responseLength: preferences.responseLength,
      });

      const verifiedCitations: CitationReference[] = sanitizeCitations(
        response.citations,
        validPages
      );

      const assistantMessage: ChatMessage = {
        id: `msg-a-${Date.now()}`,
        role: 'assistant',
        content: response.answer,
        createdAt: new Date().toISOString(),
        citations: verifiedCitations,
        notFoundInPaper: response.notFoundInPaper,
        suggestedFollowUps: response.suggestedFollowUps,
        modelUsed: response.modelUsed,
      };

      const completedConv: Conversation = {
        ...baseConv,
        updatedAt: new Date().toISOString(),
        messages: [...baseConv.messages, assistantMessage],
      };
      await onSaveConversation(completedConv);
      setSelectedMessageId(assistantMessage.id);
      setRightTab('citations');
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to receive a response from Gemini.';
      setErrorMsg(message);
      const errorAssistantMessage: ChatMessage = {
        id: `msg-e-${Date.now()}`,
        role: 'assistant',
        content: `Unable to complete this request: ${message}`,
        createdAt: new Date().toISOString(),
        error: message,
      };
      await onSaveConversation({
        ...baseConv,
        updatedAt: new Date().toISOString(),
        messages: [...baseConv.messages, errorAssistantMessage],
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleStartNewChat = () => {
    if (!activeDoc) return;
    onSelectConversation(null);
    setSelectedMessageId(null);
    setErrorMsg(null);
  };

  const inspectedPageObj = activeDoc
    ? activeDoc.pages.find(
        (p) => p.pageNumber === (selectedPageToInspect ?? activeDoc.pages[0]?.pageNumber ?? 1)
      ) ?? activeDoc.pages[0]
    : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            AI Research Chat
          </h1>
          <p className="text-sm text-slate-600">
            Ask grounded questions answered strictly from extracted PDF passages with page
            citations.
          </p>
        </div>
        {activeDoc && (
          <Button
            variant="secondary"
            size="sm"
            icon={<Plus className="w-4 h-4" aria-hidden="true" />}
            onClick={handleStartNewChat}
          >
            New Thread
          </Button>
        )}
      </div>

      {/* Three-Panel Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch min-h-[620px]">
        {/* LEFT PANEL: Document Selector */}
        <section
          aria-label="Research Papers List"
          className="lg:col-span-3 bg-white border border-slate-200 rounded-xl flex flex-col overflow-hidden"
        >
          <div className="p-3.5 border-b border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold text-slate-900">
                Papers ({completedDocs.length})
              </h2>
              <input
                ref={quickUploadRef}
                type="file"
                accept="application/pdf,.pdf"
                className="sr-only"
                aria-label="Add PDF document to chat"
                onChange={(e) => void handleQuickUpload(e.target.files)}
              />
              <button
                type="button"
                onClick={() => quickUploadRef.current?.click()}
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700 hover:text-indigo-800 cursor-pointer"
              >
                <FilePlus2 className="w-3.5 h-3.5" aria-hidden="true" />
                Add PDF
              </button>
            </div>

            <div className="relative">
              <Search
                className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={docSearch}
                onChange={(e) => setDocSearch(e.target.value)}
                placeholder="Search papers…"
                aria-label="Search uploaded documents in chat"
                className="w-full h-8 pl-8 pr-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 max-h-[540px]">
            {filteredDocs.length === 0 ? (
              <div className="p-6 text-center">
                <p className="text-xs text-slate-500">
                  No completed papers found. Upload a PDF to begin.
                </p>
              </div>
            ) : (
              filteredDocs.map((doc) => {
                const isSelected = activeDoc?.id === doc.id;
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => {
                      onSelectDocument(doc.id);
                      const latestConv = conversations.find((c) => c.documentId === doc.id);
                      onSelectConversation(latestConv ? latestConv.id : null);
                      setSelectedPageToInspect(1);
                      setSelectedMessageId(null);
                    }}
                    className={`w-full text-left px-3.5 py-3 transition-colors cursor-pointer ${
                      isSelected ? 'bg-indigo-50/80' : 'hover:bg-slate-50'
                    }`}
                  >
                    <p
                      className={`text-xs font-semibold line-clamp-2 ${
                        isSelected ? 'text-indigo-900' : 'text-slate-900'
                      }`}
                    >
                      {doc.title}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500 truncate">
                      {doc.pageCount} pages · {doc.category}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* MAIN PANEL: Conversation Stream */}
        <section
          aria-label="Research Conversation"
          className="lg:col-span-5 bg-white border border-slate-200 rounded-xl flex flex-col overflow-hidden"
        >
          {!activeDoc ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <MessageSquare className="w-8 h-8 text-slate-300 mb-3" aria-hidden="true" />
              <p className="text-sm font-semibold text-slate-900">No paper selected</p>
              <p className="mt-1 text-xs text-slate-500 max-w-xs">
                Select a paper on the left or upload a PDF to ask grounded research questions.
              </p>
            </div>
          ) : (
            <>
              <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2 bg-slate-50/50">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {activeDoc.title}
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    {activeConversation
                      ? `${activeConversation.messages.length} messages · Saved ${formatShortDate(activeConversation.updatedAt)}`
                      : `New thread · ${activeDoc.pageCount} pages indexed`}
                  </p>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[460px]">
                {messages.length === 0 ? (
                  <div className="py-6 space-y-4">
                    <div className="text-center max-w-sm mx-auto">
                      <BookOpen
                        className="w-6 h-6 text-indigo-700 mx-auto mb-2"
                        aria-hidden="true"
                      />
                      <p className="text-sm font-semibold text-slate-900">
                        Ask a question about this paper
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Only the top relevant page passages are sent to Gemini, preserving page
                        numbers and saving API credits.
                      </p>
                    </div>

                    {preferences.autoSuggestQuestions && (
                      <div className="space-y-2 pt-2">
                        <p className="text-xs font-semibold text-slate-500">
                          Suggested Questions
                        </p>
                        {DEFAULT_SUGGESTED_QUESTIONS.map((q) => (
                          <button
                            key={q}
                            type="button"
                            onClick={() => void handleSendQuestion(q)}
                            className="w-full text-left px-3.5 py-2.5 text-xs text-slate-700 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-900 border border-slate-200 rounded-lg transition-colors cursor-pointer"
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${
                        msg.role === 'user' ? 'items-end' : 'items-start'
                      }`}
                    >
                      <div
                        className={`max-w-[92%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                          msg.role === 'user'
                            ? 'bg-indigo-700 text-white'
                            : msg.error
                              ? 'bg-rose-50 border border-rose-200 text-rose-900'
                              : 'bg-slate-50 border border-slate-200 text-slate-800'
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{msg.content}</p>

                        {msg.notFoundInPaper && (
                          <p className="mt-2 pt-2 border-t border-amber-200 text-xs font-medium text-amber-800">
                            Note: Specific evidence for part of this query was not found in the
                            extracted pages.
                          </p>
                        )}

                        {msg.role === 'assistant' &&
                          msg.citations &&
                          msg.citations.length > 0 && (
                            <div className="mt-2.5 pt-2 border-t border-slate-200 flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-medium text-slate-500">Sources:</span>
                              {msg.citations.map((cit, idx) => (
                                <button
                                  key={`${msg.id}-cit-${idx}`}
                                  type="button"
                                  onClick={() => {
                                    setSelectedMessageId(msg.id);
                                    setSelectedPageToInspect(cit.pageNumber);
                                    setRightTab('citations');
                                  }}
                                  className="font-mono text-indigo-700 hover:underline cursor-pointer"
                                >
                                  Page {cit.pageNumber}
                                </button>
                              ))}
                            </div>
                          )}
                      </div>

                      {msg.role === 'assistant' &&
                        msg.suggestedFollowUps &&
                        msg.suggestedFollowUps.length > 0 &&
                        msg.id === messages[messages.length - 1]?.id && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {msg.suggestedFollowUps.map((follow) => (
                              <button
                                key={follow}
                                type="button"
                                onClick={() => void handleSendQuestion(follow)}
                                className="text-left text-[11px] px-2.5 py-1.5 bg-white border border-slate-200 hover:border-indigo-300 rounded-lg text-slate-600 hover:text-indigo-800 transition-colors cursor-pointer"
                              >
                                {follow}
                              </button>
                            ))}
                          </div>
                        )}
                    </div>
                  ))
                )}

                {isSending && (
                  <div className="flex items-center gap-2 text-xs text-slate-500 py-2">
                    <Loader2 className="w-3.5 h-3.5 text-indigo-700 animate-spin" aria-hidden="true" />
                    Retrieving relevant passages and generating grounded answer…
                  </div>
                )}
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="mx-4 mb-2 px-3 py-2 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleSendQuestion();
                }}
                className="p-3 border-t border-slate-200 bg-white flex items-center gap-2"
              >
                <input
                  type="text"
                  value={questionInput}
                  onChange={(e) => setQuestionInput(e.target.value)}
                  disabled={isSending}
                  placeholder="Ask a question grounded in this paper…"
                  aria-label="Ask a question about the selected research paper"
                  className="flex-1 h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-indigo-600"
                />
                <Button
                  type="submit"
                  loading={isSending}
                  disabled={!questionInput.trim()}
                  icon={<Send className="w-4 h-4" aria-hidden="true" />}
                  aria-label="Send research question"
                >
                  Send
                </Button>
              </form>
            </>
          )}
        </section>

        {/* RIGHT PANEL: Source References & Page Inspector */}
        <section
          aria-label="Source References"
          className="lg:col-span-4 bg-white border border-slate-200 rounded-xl flex flex-col overflow-hidden"
        >
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2">
            <h2 className="text-xs font-semibold text-slate-900">
              Source References
            </h2>
            <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setRightTab('citations')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  rightTab === 'citations'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                Citations
              </button>
              <button
                type="button"
                onClick={() => setRightTab('pages')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  rightTab === 'pages'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                Full Pages
              </button>
            </div>
          </div>

          {!activeDoc ? (
            <div className="p-6 text-xs text-slate-500 text-center">
              Select a document to inspect extracted passages and page references.
            </div>
          ) : rightTab === 'citations' ? (
            <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[540px]">
              <div className="pb-3 border-b border-slate-100">
                <p className="text-xs font-semibold text-slate-900">{activeDoc.title}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {activeDoc.pageCount} pages · {activeDoc.authors ?? activeDoc.fileName}
                </p>
              </div>

              {!latestCitedMessage ||
              !latestCitedMessage.citations ||
              latestCitedMessage.citations.length === 0 ? (
                <div className="py-8 text-center">
                  <FileText className="w-6 h-6 text-slate-300 mx-auto mb-2" aria-hidden="true" />
                  <p className="text-xs font-medium text-slate-700">No citations selected yet</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Ask a question to view verbatim page passages and exact page numbers here.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {latestCitedMessage.citations.map((cit, idx) => (
                    <div
                      key={`ref-${idx}`}
                      className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono font-semibold text-indigo-700">
                          Page {cit.pageNumber}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedPageToInspect(cit.pageNumber);
                            setRightTab('pages');
                          }}
                          className="text-[11px] font-medium text-slate-600 hover:text-indigo-700 cursor-pointer"
                        >
                          View Page {cit.pageNumber}
                        </button>
                      </div>
                      <blockquote className="text-xs text-slate-700 italic leading-relaxed">
                        "{cit.quote}"
                      </blockquote>
                      <p className="text-[11px] text-slate-500">{cit.relevance}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 flex flex-col overflow-hidden max-h-[540px]">
              <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between gap-2 bg-slate-50/50">
                <label htmlFor="page-select" className="text-xs font-medium text-slate-700">
                  Inspect Page:
                </label>
                <select
                  id="page-select"
                  value={inspectedPageObj?.pageNumber ?? 1}
                  onChange={(e) => setSelectedPageToInspect(Number(e.target.value))}
                  className="text-xs bg-white border border-slate-200 rounded-md px-2 py-1 text-slate-800"
                >
                  {activeDoc.pages.map((p) => (
                    <option key={p.pageNumber} value={p.pageNumber}>
                      Page {p.pageNumber} ({p.wordCount} words)
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex-1 overflow-y-auto p-4 text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
                {inspectedPageObj?.text ?? 'No extracted text available.'}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
