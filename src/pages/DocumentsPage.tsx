import React, { useMemo, useRef, useState } from 'react';
import {
  Download,
  FileText,
  MessageSquare,
  Search,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import { StatusLabel } from '../components/ui/StatusLabel';
import type { ProcessingStatus, ResearchDocument } from '../types/research';
import { formatFileSize, formatShortDate, validatePdfFile } from '../utils/validation';

interface DocumentsPageProps {
  documents: ResearchDocument[];
  onUploadFile: (file: File, category: string) => Promise<void>;
  onDeleteDocument: (id: string) => Promise<void>;
  onOpenInChat: (id: string) => void;
  onOpenInSummarizer: (id: string) => void;
  onDownloadPdf: (doc: ResearchDocument) => Promise<void>;
}

export function DocumentsPage({
  documents,
  onUploadFile,
  onDeleteDocument,
  onOpenInChat,
  onOpenInSummarizer,
  onDownloadPdf,
}: DocumentsPageProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [categoryInput, setCategoryInput] = useState('Machine Learning & AI');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ProcessingStatus | 'sample'>('all');
  const [deleteTarget, setDeleteTarget] = useState<ResearchDocument | null>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadError(null);

    const file = files[0];
    const check = validatePdfFile({ name: file.name, type: file.type, size: file.size });
    if (!check.valid) {
      setUploadError(check.error ?? 'Invalid PDF file.');
      return;
    }

    setIsUploading(true);
    try {
      await onUploadFile(file, categoryInput.trim() || 'Uploaded Research');
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'PDF upload failed.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const filteredDocuments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return documents.filter((doc) => {
      const matchesQuery =
        !q ||
        doc.title.toLowerCase().includes(q) ||
        doc.fileName.toLowerCase().includes(q) ||
        doc.category.toLowerCase().includes(q) ||
        (doc.authors?.toLowerCase().includes(q) ?? false);

      const matchesFilter =
        statusFilter === 'all'
          ? true
          : statusFilter === 'sample'
            ? Boolean(doc.isSample)
            : doc.status === statusFilter;

      return matchesQuery && matchesFilter;
    });
  }, [documents, searchQuery, statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
            Document Library
          </h1>
          <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
            Upload research PDFs for page-level text extraction and persistent local storage.
          </p>
        </div>

        <Button
          icon={<UploadCloud className="w-4 h-4" aria-hidden="true" />}
          loading={isUploading}
          onClick={() => fileInputRef.current?.click()}
        >
          Select PDF File
        </Button>
      </div>

      {/* Drag and Drop Upload Panel */}
      <Card>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-4 space-y-2">
            <label
              htmlFor="doc-category-input"
              className="block text-xs font-medium text-[#0F172A] dark:text-[#F8FAFC]"
            >
              Research Topic / Collection
            </label>
            <input
              id="doc-category-input"
              type="text"
              value={categoryInput}
              onChange={(e) => setCategoryInput(e.target.value)}
              placeholder="e.g., Clinical NLP, Systems, Robotics"
              className="w-full h-10 px-3 text-sm bg-white dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#263244] rounded-lg text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#64748B] dark:placeholder:text-[#94A3B8] focus:outline-none focus:border-[#6366F1] dark:focus:border-[#818CF8]"
            />
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
              PDFs are parsed client-side with PDF.js up to 25 MB per file.
            </p>
          </div>

          <div className="lg:col-span-8">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                void handleFiles(e.dataTransfer.files);
              }}
              className={`border-2 border-dashed rounded-xl p-6 text-center transition-all duration-200 ${
                dragActive
                  ? 'border-[#6366F1] dark:border-[#818CF8] bg-indigo-50/50 dark:bg-indigo-950/30 shadow-sm'
                  : 'border-[#E2E8F0] dark:border-[#263244] bg-[#F8FAFC] dark:bg-[#0B1120] hover:border-[#6366F1]/55 dark:hover:border-[#818CF8]/55'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                className="sr-only"
                aria-label="Upload research paper PDF"
                onChange={(e) => void handleFiles(e.target.files)}
              />
              <UploadCloud
                className="w-7 h-7 text-[#6366F1] dark:text-[#818CF8] mx-auto mb-2"
                aria-hidden="true"
              />
              <p className="text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                Drag and drop a PDF research paper here
              </p>
              <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
                Or{' '}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-[#6366F1] dark:text-[#818CF8] font-semibold hover:underline cursor-pointer"
                >
                  browse your device
                </button>{' '}
                to upload (.pdf only)
              </p>
            </div>
          </div>
        </div>

        {uploadError && (
          <div
            role="alert"
            className="mt-4 p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-xs text-rose-800 dark:text-rose-200"
          >
            {uploadError}
          </div>
        )}
      </Card>

      {/* Search and Filter Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search
            className="w-4 h-4 text-[#64748B] dark:text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by title, filename, or topic…"
            aria-label="Filter documents"
            className="w-full h-9 pl-9 pr-3 text-sm bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#263244] rounded-lg text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#64748B] dark:placeholder:text-[#94A3B8] focus:outline-none focus:border-[#6366F1] dark:focus:border-[#818CF8]"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#263244] rounded-lg overflow-x-auto">
          {(
            [
              ['all', 'All'],
              ['completed', 'Completed'],
              ['processing', 'Processing'],
              ['failed', 'Failed'],
              ['sample', 'Samples'],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setStatusFilter(val)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                statusFilter === val
                  ? 'bg-white dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC] shadow-xs'
                  : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Document Table */}
      <Card padding="none">
        {filteredDocuments.length === 0 ? (
          <div className="p-10 text-center">
            <FileText
              className="w-8 h-8 text-[#64748B]/50 dark:text-[#94A3B8]/50 mx-auto mb-2"
              aria-hidden="true"
            />
            <p className="text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC]">
              {documents.length === 0
                ? 'Your Document Library is empty'
                : 'No documents match your search or filter'}
            </p>
            <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
              {documents.length === 0
                ? 'Upload your first research paper PDF above to begin.'
                : 'Try clearing your search filter.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] dark:border-[#263244] text-xs font-semibold text-[#64748B] dark:text-[#94A3B8] bg-[#F8FAFC] dark:bg-[#0F172A]">
                  <th className="py-3 px-5">Paper & Filename</th>
                  <th className="py-3 px-4">Uploaded</th>
                  <th className="py-3 px-4 text-right">Pages</th>
                  <th className="py-3 px-4 text-right">Size</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#263244] text-sm">
                {filteredDocuments.map((doc) => (
                  <tr
                    key={doc.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-[#1E293B]/45 transition-colors duration-200"
                  >
                    <td className="py-3.5 px-5 max-w-md">
                      <p className="font-medium text-[#0F172A] dark:text-[#F8FAFC] truncate">
                        {doc.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8] truncate">
                        {doc.fileName} · {doc.category}
                        {doc.isSample ? ' · Sample' : ''}
                      </p>
                      {doc.errorMessage && (
                        <p className="mt-1 text-xs text-rose-700 dark:text-rose-400">
                          {doc.errorMessage}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#64748B] dark:text-[#94A3B8] whitespace-nowrap tabular-nums">
                      {formatShortDate(doc.uploadedAt)}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#0F172A] dark:text-[#F8FAFC] text-right font-mono tabular-nums">
                      {doc.pageCount}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#64748B] dark:text-[#94A3B8] text-right font-mono tabular-nums whitespace-nowrap">
                      {formatFileSize(doc.fileSizeBytes)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusLabel status={doc.status} />
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={doc.status !== 'completed'}
                          icon={<MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />}
                          onClick={() => onOpenInChat(doc.id)}
                        >
                          Open Chat
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={doc.status !== 'completed'}
                          onClick={() => onOpenInSummarizer(doc.id)}
                        >
                          Summarize
                        </Button>
                        {doc.hasPdfBlob && (
                          <button
                            type="button"
                            onClick={() => void onDownloadPdf(doc)}
                            aria-label={`Download PDF '${doc.title}'`}
                            className="rm-interactive-btn p-1.5 text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] rounded-lg border border-transparent hover:border-[#E2E8F0] dark:hover:border-[#263244] hover:bg-slate-100 dark:hover:bg-[#1E293B] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1] dark:focus-visible:ring-[#818CF8]"
                          >
                            <Download className="w-4 h-4" aria-hidden="true" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(doc)}
                          aria-label={`Delete '${doc.title}'`}
                          className="rm-interactive-btn p-1.5 text-[#64748B] dark:text-[#94A3B8] hover:text-rose-700 dark:hover:text-rose-400 rounded-lg border border-transparent hover:border-rose-200 dark:hover:border-rose-900/60 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Research Paper"
        description="This removes the extracted pages, stored PDF, and cached summary from browser storage."
      >
        {deleteTarget && (
          <div>
            <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">
              Are you sure you want to delete{' '}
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
                  await onDeleteDocument(id);
                }}
              >
                Delete Paper
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
